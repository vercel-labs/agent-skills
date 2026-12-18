#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { statSync, writeFileSync } from 'node:fs';
import { runAudit, exitCodeFor, VERSION, CHECK_NAMES } from '../src/index.mjs';
import { formatReport } from '../src/report.mjs';

const HELP = `repo-readiness-auditor ${VERSION} — deterministic readiness audit for AI-era repositories

USAGE
  npx repo-readiness-auditor [target] [options]

OPTIONS
  -f, --format <pretty|json|markdown>   output format (default: pretty)
  -o, --output <file>                   write the formatted report to a file
      --json-output <file>              always write the machine-readable JSON report here
      --fail-on <error|warning|never>   exit 1 threshold (default: error)
      --only <checks>                   only run these checks (comma separated):
                                        ${CHECK_NAMES.join(', ')}
      --ignore <ids>                    ignore findings by id prefix or check name
  -q, --quiet                           do not print the report to stdout
  -h, --help                            show this help
  -v, --version                         print version

EXIT CODES
  0  no findings at or above the --fail-on threshold
  1  findings at or above the threshold
  2  usage error

EXAMPLES
  npx repo-readiness-auditor .
  npx repo-readiness-auditor . --format markdown --output rra-report.md
  npx repo-readiness-auditor . --format json | jq '.summary'
  npx repo-readiness-auditor . --fail-on warning
`;

function usageError(message) {
  console.error(`error: ${message}\n`);
  console.error('Run with --help for usage.');
  process.exit(2);
}

const options = {
  format: { type: 'string', short: 'f', default: 'pretty' },
  output: { type: 'string', short: 'o' },
  'json-output': { type: 'string' },
  'fail-on': { type: 'string', default: 'error' },
  only: { type: 'string' },
  ignore: { type: 'string' },
  quiet: { type: 'boolean', short: 'q', default: false },
  help: { type: 'boolean', short: 'h', default: false },
  version: { type: 'boolean', short: 'v', default: false },
};

let parsed;
try {
  parsed = parseArgs({ allowPositionals: true, options, args: process.argv.slice(2) });
} catch (err) {
  usageError(err.message);
}
const { values, positionals } = parsed;

if (values.help) {
  console.log(HELP);
  process.exit(0);
}
if (values.version) {
  console.log(VERSION);
  process.exit(0);
}

const target = positionals[0] || '.';
try {
  if (!statSync(target).isDirectory()) usageError(`target is not a directory: ${target}`);
} catch {
  usageError(`target not found: ${target}`);
}

const format = values.format;
if (!['pretty', 'json', 'markdown', 'md'].includes(format)) usageError(`invalid --format: ${format}`);
const failOn = values['fail-on'];
if (!['error', 'warning', 'never'].includes(failOn)) usageError(`invalid --fail-on: ${failOn}`);

const only = values.only ? values.only.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
if (only) {
  const unknown = only.filter((n) => !CHECK_NAMES.includes(n));
  if (unknown.length) usageError(`unknown check(s): ${unknown.join(', ')} (valid: ${CHECK_NAMES.join(', ')})`);
}
const ignore = values.ignore ? values.ignore.split(',').map((s) => s.trim()).filter(Boolean) : undefined;

const report = runAudit(target, { only, ignore });
const rendered = formatReport(report, format);

if (values.output) writeFileSync(values.output, rendered);
if (values['json-output']) writeFileSync(values['json-output'], `${JSON.stringify(report, null, 2)}\n`);
if (!values.quiet) process.stdout.write(rendered);

process.exit(exitCodeFor(report, failOn));
