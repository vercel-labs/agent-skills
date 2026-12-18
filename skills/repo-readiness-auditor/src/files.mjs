import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const WALK_IGNORE = new Set([
  '.git',
  'node_modules',
  '.venv',
  'venv',
  '__pycache__',
  '.mypy_cache',
  '.pytest_cache',
  '.next',
  '.nuxt',
  '.turbo',
  'coverage',
]);

/** Normalize a path to forward slashes (git paths are always posix). */
export function toPosix(p) {
  return p.split('\\').join('/');
}

/**
 * List files in the repository. Prefers `git ls-files` (tracked files only);
 * falls back to a directory walk when the target is not a git repository.
 */
export function listFiles(root) {
  let gitFiles = null;
  try {
    const out = execFileSync('git', ['ls-files', '-z'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 128 * 1024 * 1024,
    });
    gitFiles = out
      .split('\0')
      .filter(Boolean)
      .map(toPosix);
  } catch {
    // not a git repository (or git unavailable) - fall back to walking the tree
  }
  if (gitFiles && gitFiles.length > 0) {
    return [...new Set(gitFiles)].sort();
  }
  const acc = [];
  walk(root, '', acc);
  return acc.sort();
}

function walk(root, rel, acc) {
  let entries;
  try {
    entries = readdirSync(join(root, rel), { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (WALK_IGNORE.has(entry.name)) continue;
      walk(root, rel ? `${rel}/${entry.name}` : entry.name, acc);
    } else if (entry.isFile()) {
      acc.push(rel ? `${rel}/${entry.name}` : entry.name);
    }
  }
}

/**
 * Read a text file, returning null for missing files, files over `maxBytes`,
 * or files that look binary.
 */
export function readText(root, relPath, maxBytes = 512 * 1024) {
  try {
    const abs = join(root, relPath);
    const st = statSync(abs);
    if (!st.isFile() || st.size > maxBytes) return null;
    const buf = readFileSync(abs);
    const head = buf.subarray(0, Math.min(buf.length, 1024));
    if (head.includes(0)) return null; // binary
    return buf.toString('utf8');
  } catch {
    return null;
  }
}

export function hasFile(files, ...paths) {
  return paths.some((p) => files.includes(p));
}

export function hasPrefix(files, prefix) {
  return files.some((f) => f === prefix || f.startsWith(`${prefix}/`) || f.startsWith(prefix));
}
