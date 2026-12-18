import { readText } from '../files.mjs';

/**
 * What a .gitignore should at least contain for each detected stack.
 * Each entry is a list of alternatives — any one of them counts as covered.
 */
const STACK_IGNORES = {
  node: [['node_modules'], ['.env']],
  python: [['__pycache__'], ['.env'], ['.venv', 'venv']],
  next: [['.next']],
  rust: [['target']],
  java: [['target', 'build']],
  dotnet: [['bin', 'obj']],
  php: [['vendor']],
  dart: [['.dart_tool', 'build']],
};

export function checkGitignore(root, files, stacks) {
  const findings = [];
  if (!files.includes('.gitignore')) return findings; // covered by docs check
  const text = readText(root, '.gitignore') || '';
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const covered = (alternatives) => alternatives.some((al) => lines.some((line) => line.includes(al)));

  for (const stack of stacks) {
    const required = STACK_IGNORES[stack];
    if (!required) continue;
    for (const alternatives of required) {
      if (!covered(alternatives)) {
        findings.push({
          id: 'gitignore.stack-pattern',
          check: 'gitignore',
          severity: 'warning',
          title: `.gitignore missing pattern for ${stack}: ${alternatives.join(' / ')}`,
          message: `Detected stack "${stack}" but .gitignore does not ignore ${alternatives.join(' or ')}.`,
          path: '.gitignore',
          remediation: `Add "${alternatives[0]}" to .gitignore. Full list: references/gitignore-patterns.md`,
        });
      }
    }
  }
  return findings;
}
