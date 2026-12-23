const ICON = { error: '✖', warning: '⚠', info: 'ℹ' };
const LABEL = { error: 'ERRORS', warning: 'WARNINGS', info: 'NOTES' };

export function formatPretty(report) {
  const { summary } = report;
  const out = [];
  out.push(`🛡  Repo Readiness Audit — ${report.target}`);
  out.push(
    `   Grade ${summary.grade} · ${summary.score}/100 · ✖ ${summary.counts.error} error(s) · ⚠ ${summary.counts.warning} warning(s) · ℹ ${summary.counts.info} note(s)`,
  );
  if (report.stacks.length) out.push(`   Stacks: ${report.stacks.join(', ')}${report.mcp ? ' · MCP server' : ''}`);
  out.push('');

  for (const sev of ['error', 'warning', 'info']) {
    const items = report.findings.filter((f) => f.severity === sev);
    if (!items.length) continue;
    out.push(`${LABEL[sev]} (${items.length})`);
    for (const f of items) {
      const loc = f.path ? ` — ${f.path}${f.line ? `:${f.line}` : ''}` : '';
      out.push(`  ${ICON[sev]} [${f.id}] ${f.title}${loc}`);
      if (f.evidence) out.push(`      → ${f.evidence}`);
      if (f.remediation) out.push(`      fix: ${f.remediation}`);
    }
    out.push('');
  }

  if (report.findings.length === 0) out.push('✔ No findings — this repository is clean.');
  return out.join('\n');
}

export function formatMarkdown(report) {
  const { summary } = report;
  const out = [];
  out.push('<!-- repo-readiness-auditor -->');
  out.push(`## 🛡 Repo Readiness Audit — ${report.target}`);
  out.push('');
  out.push(`**Grade ${summary.grade} — ${summary.score}/100** · ✖ ${summary.counts.error} error(s) · ⚠ ${summary.counts.warning} warning(s) · ℹ ${summary.counts.info} note(s)`);
  if (report.stacks.length) out.push('');
  if (report.stacks.length) out.push(`Stacks: \`${report.stacks.join('`, `')}\`${report.mcp ? ' · MCP server' : ''}`);
  out.push('');

  if (report.findings.length === 0) {
    out.push('✔ No findings — this repository is clean.');
    return out.join('\n');
  }

  out.push('| Severity | Finding | Location |');
  out.push('|---|---|---|');
  for (const f of report.findings.slice(0, 50)) {
    out.push(`| ${ICON[f.severity]} ${f.severity} | \`${f.id}\` ${escapePipes(f.title)} | ${f.path ? `\`${f.path}\`${f.line ? `:${f.line}` : ''}` : '—'} |`);
  }
  if (report.findings.length > 50) out.push(`| … | ${report.findings.length - 50} more findings — run \`npx repo-readiness-auditor --format json\` | |`);

  out.push('');
  out.push('<details>');
  out.push('<summary>Remediations</summary>');
  out.push('');
  for (const f of report.findings.slice(0, 30)) {
    if (!f.remediation) continue;
    out.push(`- **${f.id}** — ${escapePipes(f.remediation)}`);
  }
  out.push('');
  out.push('</details>');
  return out.join('\n');
}

function escapePipes(s) {
  return String(s).replaceAll('|', '\\|').replace(/\n/g, ' ');
}

export function formatReport(report, format = 'pretty') {
  if (format === 'json') return `${JSON.stringify(report, null, 2)}\n`;
  if (format === 'markdown' || format === 'md') return `${formatMarkdown(report)}\n`;
  return `${formatPretty(report)}\n`;
}
