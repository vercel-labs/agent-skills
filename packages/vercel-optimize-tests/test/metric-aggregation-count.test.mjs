// CLI 65 rejects `-a sum` for *.count metrics ("does not support aggregation
// \"sum\"; supported: count, unique"). The registry keeps `sum` as the logical
// aggregation, the CLI boundary translates it to `count`, and the response can
// carry either `<metric>_sum` (CLI <=64) or `<metric>_count` (CLI 65).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  cliAggregation,
  cliAggregations,
  isUnsupportedAggregation,
  summaryFieldCandidates,
  normalizeSummary,
} from '../../../skills/vercel-optimize/lib/vercel.mjs';
import { QUERIES } from '../../../skills/vercel-optimize/lib/queries.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FX = join(HERE, 'fixtures', 'real-cli-output');
const VERCEL_LIB = join(HERE, '..', '..', '..', 'skills', 'vercel-optimize', 'lib', 'vercel.mjs');
const exec = promisify(execFile);

test('cliAggregation: sum on *.count metrics becomes count (CLI 65)', () => {
  for (const id of [
    'vercel.request.count',
    'vercel.function_invocation.count',
    'vercel.middleware_invocation.count',
    'vercel.image_transformation.count',
    'vercel.speed_insights_metric.count',
    'vercel.firewall_action.count',
    'vercel.bot_id_check.count',
    'vercel.external_api_request.count',
  ]) {
    assert.equal(cliAggregation(id, 'sum'), 'count', id);
  }
});

test('cliAggregation: leaves non-count metrics and non-sum aggregations alone', () => {
  assert.equal(cliAggregation('vercel.request.fdt_total_bytes', 'sum'), 'sum');
  assert.equal(cliAggregation('vercel.function_invocation.function_duration_ms', 'p95'), 'p95');
  assert.equal(cliAggregation('vercel.function_invocation.peak_memory_mb', 'max'), 'max');
  assert.equal(cliAggregation('vercel.request.count', 'p95'), 'p95');
  assert.equal(cliAggregation('vercel.request.count', 'unique'), 'unique');
});

test('QUERIES: every *.count entry keeps logical sum and maps to CLI count', () => {
  const countEntries = QUERIES.filter((q) => q.metricId.endsWith('.count'));
  assert.ok(countEntries.length > 0, 'registry has *.count entries');
  for (const q of countEntries) {
    assert.equal(q.aggregation, 'sum', `${q.id} logical aggregation`);
    assert.equal(cliAggregation(q.metricId, q.aggregation), 'count', `${q.id} CLI aggregation`);
  }
});

test('summaryFieldCandidates: count+sum accepts _sum then _count; other metrics only _sum', () => {
  assert.deepEqual(
    summaryFieldCandidates('vercel.request.count', 'sum'),
    ['vercel_request_count_sum', 'vercel_request_count_count'],
  );
  assert.deepEqual(
    summaryFieldCandidates('vercel.request.fdt_total_bytes', 'sum'),
    ['vercel_request_fdt_total_bytes_sum'],
  );
  assert.deepEqual(
    summaryFieldCandidates('vercel.function_invocation.function_duration_ms', 'p95'),
    ['vercel_function_invocation_function_duration_ms_p95'],
  );
});

test('normalizeSummary: reads <metric>_count from CLI 65 responses', () => {
  const resp = {
    summary: [
      { route: '/api/orders', vercel_request_count_count: 42 },
      { route: '/', vercel_request_count_count: 7 },
    ],
  };
  const rows = normalizeSummary(resp, 'vercel.request.count', 'sum', ['route']);
  assert.deepEqual(rows, [
    { value: 42, route: '/api/orders' },
    { value: 7, route: '/' },
  ]);
});

test('normalizeSummary: still reads <metric>_sum from the existing CLI v53 fixture', async () => {
  const fx = JSON.parse(
    await readFile(join(FX, 'metrics-request-count-group-by-route-cache.json'), 'utf-8')
  );
  // Fixture rows are keyed `vercel_request_count_sum` (captured on CLI v53.4.0).
  assert.ok('vercel_request_count_sum' in fx.summary[0]);
  const rows = normalizeSummary(fx, 'vercel.request.count', 'sum', ['route', 'cache_result']);
  assert.ok(rows.length > 0);
  for (const r of rows) {
    assert.equal(typeof r.value, 'number');
    assert.ok('route' in r && 'cache_result' in r);
  }
  const miss = rows.find((r) => r.route === '/dashboard/[sessionId]' && r.cache_result === 'MISS');
  assert.equal(miss.value, 4923);
});

test('queryMetric: sends -a count for *.count metrics and reads the CLI 65 field', async () => {
  const scratch = await mkdtemp(join(tmpdir(), 'vo-metric-agg-'));
  const bin = join(scratch, 'bin');
  const argsLog = join(scratch, 'args.jsonl');
  try {
    await mkdir(bin, { recursive: true });
    const fakeVercel = join(bin, 'vercel');
    await writeFile(fakeVercel, `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
if (process.env.FAKE_VERCEL_ARGS_LOG) {
  fs.appendFileSync(process.env.FAKE_VERCEL_ARGS_LOG, JSON.stringify(args) + '\\n');
}
if (args[0] === 'metrics') {
  const metric = args[1];
  const aggIndex = args.indexOf('-a');
  const aggregation = aggIndex === -1 ? 'sum' : args[aggIndex + 1];
  const field = metric.replace(/\\./g, '_') + '_' + aggregation;
  process.stdout.write(JSON.stringify({ summary: [{ route: '/api/orders', [field]: 42 }] }) + '\\n');
  process.exit(0);
}
process.stderr.write('unexpected vercel call: ' + args.join(' ') + '\\n');
process.exit(66);
`, 'utf-8');
    await chmod(fakeVercel, 0o755);

    const driver = join(scratch, 'driver.mjs');
    await writeFile(driver, `import { queryMetric, normalizeSummary } from ${JSON.stringify(VERCEL_LIB)};
const count = await queryMetric('vercel.request.count', {
  aggregation: 'sum',
  groupBy: ['route'],
  since: '14d',
  limit: 5,
});
const bytes = await queryMetric('vercel.request.fdt_total_bytes', {
  aggregation: 'sum',
  groupBy: ['route'],
  since: '14d',
  limit: 5,
});
const countRows = count.ok
  ? normalizeSummary(count.data, 'vercel.request.count', 'sum', ['route'])
  : [];
process.stdout.write(JSON.stringify({ count, bytes, countRows }) + '\\n');
`, 'utf-8');

    const { stdout } = await exec('node', [driver], {
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        FAKE_VERCEL_ARGS_LOG: argsLog,
      },
      maxBuffer: 8 * 1024 * 1024,
    });
    const out = JSON.parse(stdout);
    assert.equal(out.count.ok, true, 'count-metric query succeeds');
    assert.equal(out.bytes.ok, true, 'non-count query succeeds');
    assert.deepEqual(out.countRows, [{ value: 42, route: '/api/orders' }]);

    const calls = (await readFile(argsLog, 'utf-8'))
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
    const countCall = calls.find((a) => a[1] === 'vercel.request.count');
    const bytesCall = calls.find((a) => a[1] === 'vercel.request.fdt_total_bytes');
    assert.ok(countCall, 'count metric queried');
    assert.equal(countCall[countCall.indexOf('-a') + 1], 'count', '*.count queried with -a count');
    assert.ok(bytesCall, 'bytes metric queried');
    assert.equal(bytesCall[bytesCall.indexOf('-a') + 1], 'sum', 'non-count still -a sum');
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});

test('cliAggregations: count first then logical sum fallback; otherwise single', () => {
  assert.deepEqual(cliAggregations('vercel.request.count', 'sum'), ['count', 'sum']);
  assert.deepEqual(cliAggregations('vercel.request.fdt_total_bytes', 'sum'), ['sum']);
  assert.deepEqual(cliAggregations('vercel.function_invocation.function_duration_ms', 'p95'), ['p95']);
});

test('isUnsupportedAggregation: only invalid_request with an aggregation issue', () => {
  assert.equal(isUnsupportedAggregation({
    ok: false,
    code: 'invalid_request',
    issues: [{
      path: 'metrics.value.aggregation',
      message: 'Metric "vercel.request.count" does not support aggregation "sum"; supported: count, unique',
    }],
  }), true);
  assert.equal(isUnsupportedAggregation({
    ok: false,
    code: 'invalid_request',
    message: 'Metric "vercel.request.count" does not support aggregation "sum"',
  }), true);
  assert.equal(isUnsupportedAggregation({
    ok: false,
    code: 'invalid_request',
    issues: [{ path: 'metrics.value.groupBy', message: 'unsupported group by dimension' }],
  }), false);
  assert.equal(isUnsupportedAggregation({ ok: false, code: 'payment_required', message: 'x' }), false);
  assert.equal(isUnsupportedAggregation({ ok: true }), false);
});

test('queryMetric: falls back to -a sum when an older CLI rejects -a count', async () => {
  const scratch = await mkdtemp(join(tmpdir(), 'vo-metric-agg-fallback-'));
  const bin = join(scratch, 'bin');
  const argsLog = join(scratch, 'args.jsonl');
  try {
    await mkdir(bin, { recursive: true });
    const fakeVercel = join(bin, 'vercel');
    await writeFile(fakeVercel, `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
if (process.env.FAKE_VERCEL_ARGS_LOG) {
  fs.appendFileSync(process.env.FAKE_VERCEL_ARGS_LOG, JSON.stringify(args) + '\\n');
}
if (args[0] === 'metrics') {
  const metric = args[1];
  const aggIndex = args.indexOf('-a');
  const aggregation = aggIndex === -1 ? 'sum' : args[aggIndex + 1];
  if (aggregation === 'count') {
    process.stdout.write(JSON.stringify({ error: {
      code: 'invalid_request',
      message: 'Invalid metrics request',
      issues: [{
        path: 'metrics.value.aggregation',
        message: 'Metric "' + metric + '" does not support aggregation "count"; supported: sum',
      }],
    } }) + '\\n');
    process.exit(1);
  }
  const field = metric.replace(/\\./g, '_') + '_' + aggregation;
  process.stdout.write(JSON.stringify({ summary: [{ route: '/api/orders', [field]: 42 }] }) + '\\n');
  process.exit(0);
}
process.stderr.write('unexpected vercel call: ' + args.join(' ') + '\\n');
process.exit(66);
`, 'utf-8');
    await chmod(fakeVercel, 0o755);

    const driver = join(scratch, 'driver.mjs');
    await writeFile(driver, `import { queryMetric, normalizeSummary } from ${JSON.stringify(VERCEL_LIB)};
const r = await queryMetric('vercel.request.count', {
  aggregation: 'sum',
  groupBy: ['route'],
  since: '14d',
  limit: 5,
});
const rows = r.ok ? normalizeSummary(r.data, 'vercel.request.count', 'sum', ['route']) : [];
process.stdout.write(JSON.stringify({ r, rows }) + '\\n');
`, 'utf-8');

    const { stdout } = await exec('node', [driver], {
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        FAKE_VERCEL_ARGS_LOG: argsLog,
      },
      maxBuffer: 8 * 1024 * 1024,
    });
    const out = JSON.parse(stdout);
    assert.equal(out.r.ok, true, 'fallback query succeeds');
    assert.deepEqual(out.rows, [{ value: 42, route: '/api/orders' }]);

    const calls = (await readFile(argsLog, 'utf-8'))
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
    assert.equal(calls.length, 2, 'one retry only');
    assert.equal(calls[0][calls[0].indexOf('-a') + 1], 'count', 'first try: -a count');
    assert.equal(calls[1][calls[1].indexOf('-a') + 1], 'sum', 'fallback: -a sum');
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});

test('queryMetric: does not retry on non-aggregation failures', async () => {
  const scratch = await mkdtemp(join(tmpdir(), 'vo-metric-agg-noretry-'));
  const bin = join(scratch, 'bin');
  const argsLog = join(scratch, 'args.jsonl');
  try {
    await mkdir(bin, { recursive: true });
    const fakeVercel = join(bin, 'vercel');
    await writeFile(fakeVercel, `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
if (process.env.FAKE_VERCEL_ARGS_LOG) {
  fs.appendFileSync(process.env.FAKE_VERCEL_ARGS_LOG, JSON.stringify(args) + '\\n');
}
if (args[0] === 'metrics') {
  process.stdout.write(JSON.stringify({ error: {
    code: 'payment_required',
    message: 'A subscription to Observability Plus is required',
  } }) + '\\n');
  process.exit(1);
}
process.exit(66);
`, 'utf-8');
    await chmod(fakeVercel, 0o755);

    const driver = join(scratch, 'driver.mjs');
    await writeFile(driver, `import { queryMetric } from ${JSON.stringify(VERCEL_LIB)};
const r = await queryMetric('vercel.request.count', { aggregation: 'sum', since: '14d', limit: 1 });
process.stdout.write(JSON.stringify(r) + '\\n');
`, 'utf-8');

    const { stdout } = await exec('node', [driver], {
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        FAKE_VERCEL_ARGS_LOG: argsLog,
      },
      maxBuffer: 8 * 1024 * 1024,
    });
    const out = JSON.parse(stdout);
    assert.equal(out.ok, false);
    assert.equal(out.code, 'payment_required');

    const calls = (await readFile(argsLog, 'utf-8')).trim().split('\n');
    assert.equal(calls.length, 1, 'payment_required must not trigger the aggregation fallback');
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
});
