const readmeVariants = ['README.md', 'readme.md', 'Readme.md', 'README.rst', 'README.txt', 'README'];

export function checkDocs(files) {
  const findings = [];
  const hasAny = (pred) => files.some(pred);

  // --- Base documentation (these affect the score) ---
  if (!hasAny((f) => readmeVariants.includes(f))) {
    findings.push({
      id: 'docs.readme',
      check: 'docs',
      severity: 'warning',
      title: 'Missing README.md',
      message: 'The repository has no README at the root.',
      remediation: 'Add a README.md with a short description, install, and usage sections.',
    });
  }

  if (!hasAny((f) => /^(LICEN[CS]E(?:[-_.].*)?|COPYING.*|UNLICEN[CS]E)$/i.test(f))) {
    findings.push({
      id: 'docs.license',
      check: 'docs',
      severity: 'warning',
      title: 'Missing LICENSE',
      message: 'No LICENSE file found at the repository root.',
      remediation: 'Add a LICENSE file (MIT, Apache-2.0, ...) — GitHub cannot detect the license without it.',
    });
  }

  if (!hasAny((f) => f === '.gitignore')) {
    findings.push({
      id: 'docs.gitignore',
      check: 'docs',
      severity: 'warning',
      title: 'Missing .gitignore',
      message: 'No .gitignore found — build artifacts and secrets are likely to be committed.',
      remediation: 'Create a .gitignore covering the detected stack, see references/gitignore-patterns.md.',
    });
  }

  // --- Community / governance files (advisory, informational) ---
  const community = [
    ['SECURITY.md', (f) => /^(\.github\/)?SECURITY\.md$/i.test(f)],
    ['CONTRIBUTING.md', (f) => /^(\.github\/)?CONTRIBUTING\.md$/i.test(f)],
    ['CODE_OF_CONDUCT.md', (f) => /^(\.github\/)?CODE_OF_CONDUCT\.md$/i.test(f)],
    ['CODEOWNERS', (f) => /^(\.github\/|docs\/)?CODEOWNERS$/.test(f)],
    ['.github/PULL_REQUEST_TEMPLATE.md', (f) => /^\.github\/pull_request_template\.md$/i.test(f)],
    ['.github/ISSUE_TEMPLATE/', (f) => f.startsWith('.github/ISSUE_TEMPLATE/')],
    ['.github/dependabot.yml', (f) => /^(\.github\/dependabot\.ya?ml|renovate\.json)$/i.test(f)],
  ];
  const missing = [];
  for (const [label, pred] of community) {
    if (!hasAny(pred)) missing.push(label);
  }
  if (missing.length > 0) {
    findings.push({
      id: 'docs.community',
      check: 'docs',
      severity: 'info',
      title: `Optional community files missing: ${missing.join(', ')}`,
      message: `${missing.length} optional community file(s) not found.`,
      remediation: 'Add what you need — templates for SECURITY.md, CODE_OF_CONDUCT.md and dependabot.yml are in references/templates/.',
    });
  }
  return findings;
}
