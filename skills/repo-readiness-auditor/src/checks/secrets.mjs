import { readText } from '../files.mjs';
import { PLACEHOLDER_RE, SECRET_PATTERNS, TEST_PATH_RE } from '../rules/secret-patterns.mjs';

const SCANNABLE_EXT =
  /\.(?:js|mjs|cjs|ts|tsx|jsx|py|rb|php|go|rs|java|cs|kt|swift|scala|sh|bash|zsh|ps1|yml|yaml|json|toml|ini|cfg|conf|properties|xml|html|txt|env)$/i;

const SKIP_FILE =
  /(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|composer\.lock|poetry\.lock|\.min\.js|\.min\.css|\.bundle\.js|\.map)$/;

export function checkSecrets(root, files) {
  const findings = [];
  for (const file of files) {
    if (!SCANNABLE_EXT.test(file)) continue;
    if (SKIP_FILE.test(file)) continue;
    const text = readText(root, file, 1024 * 1024);
    if (text == null) continue;
    const lines = text.split(/\r?\n/);
    if (lines.slice(0, 5).join('\n').includes('rra-ignore-file')) continue;
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.length === 0 || line.length > 4000) continue;
      if (line.includes('rra-ignore') || (i > 0 && lines[i - 1].includes('rra-ignore'))) continue;
      for (const pattern of SECRET_PATTERNS) {
        const m = pattern.re.exec(line);
        if (!m) continue;
        let severity = pattern.severity;
        if (PLACEHOLDER_RE.test(line)) severity = 'info';
        if (TEST_PATH_RE.test(file)) severity = severity === 'error' ? 'warning' : 'info';
        const masked = line.trim().slice(0, 160).replace(m[0], `${m[0].slice(0, 4)}…[masked]`);
        findings.push({
          id: pattern.id,
          check: 'secrets',
          severity,
          title: `${pattern.label} found`,
          message: `Possible ${pattern.label.toLowerCase()} at ${file}:${i + 1}`,
          path: file,
          line: i + 1,
          evidence: masked,
          remediation: pattern.remediation,
        });
      }
    }
  }
  return findings;
}
