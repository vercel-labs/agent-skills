export const SEVERITY_ORDER = ['error', 'warning', 'info'];

const WEIGHT = { error: 25, warning: 5, info: 0 };

export function summarize(findings) {
  const counts = { error: 0, warning: 0, info: 0 };
  for (const f of findings) {
    if (counts[f.severity] === undefined) counts[f.severity] = 0;
    counts[f.severity] += 1;
  }
  const score = Math.max(0, 100 - counts.error * WEIGHT.error - counts.warning * WEIGHT.warning);
  let grade = 'F';
  if (score >= 90) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 70) grade = 'C';
  else if (score >= 60) grade = 'D';
  return { score, grade, counts };
}

export function sortFindings(findings) {
  const rank = { error: 0, warning: 1, info: 2 };
  return [...findings].sort((a, b) => {
    const d = (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9);
    if (d !== 0) return d;
    return String(a.path || '').localeCompare(String(b.path || '')) || String(a.id).localeCompare(String(b.id));
  });
}

/** Exit code from a report and a fail-on threshold. */
export function exitCodeFor(report, failOn = 'error') {
  if (failOn === 'never') return 0;
  const { error, warning } = report.summary.counts;
  if (failOn === 'warning') return error + warning > 0 ? 1 : 0;
  return error > 0 ? 1 : 0;
}
