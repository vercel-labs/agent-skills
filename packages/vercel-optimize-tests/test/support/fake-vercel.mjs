// Fake `vercel` CLI helpers shared by the collect-signals / deep-dive tests.
//
// POSIX: the fake is an executable `vercel` script on PATH.
// Windows: execFile cannot run a POSIX script or a `.cmd` shim, so the Vercel
// resolver (skills/vercel-optimize/lib/vercel.mjs) looks for
// `<PATH dir>/node_modules/vercel/dist/vc.js` and runs it with `node`. We write
// that entry as either a copy of a Node fake or a wrapper that runs the shell fake
// through `sh` (Git for Windows provides it).

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { delimiter, join } from 'node:path';

export function withBinOnPath(bin) {
  return `${bin}${delimiter}${process.env.PATH}`;
}

export async function mirrorFakeVercelForWindows(bin, fakeVercelPath) {
  if (process.platform !== 'win32') return;
  const body = await readFile(fakeVercelPath, 'utf-8');
  const dist = join(bin, 'node_modules', 'vercel', 'dist');
  await mkdir(dist, { recursive: true });
  const entry = join(dist, 'vc.js');
  if (body.startsWith('#!/usr/bin/env node')) {
    await writeFile(entry, body, 'utf-8');
    return;
  }
  const wrapper = `const { spawnSync } = require('node:child_process');
const r = spawnSync('sh', [${JSON.stringify(fakeVercelPath)}, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(r.status ?? 1);
`;
  await writeFile(entry, wrapper, 'utf-8');
}
