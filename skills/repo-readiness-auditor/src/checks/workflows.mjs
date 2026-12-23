import { readText } from '../files.mjs';

export function checkWorkflows(root, files) {
  const findings = [];
  const workflows = files.filter((f) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(f));
  for (const file of workflows) {
    const text = readText(root, file) || '';
    const lines = text.split(/\r?\n/);

    const perm = /^\s*permissions:/m.test(text);
    if (!perm) {
      findings.push({
        id: 'workflows.missing-permissions',
        check: 'workflows',
        severity: 'warning',
        title: `Workflow has no explicit permissions: ${file}`,
        message: 'Without a top-level permissions block the GITHUB_TOKEN defaults to read/write for all scopes.',
        path: file,
        remediation: 'Add a top-level `permissions: contents: read` and grant extra scopes per job only.',
      });
    } else if (/permissions:\s*write-all/m.test(text)) {
      findings.push({
        id: 'workflows.write-all',
        check: 'workflows',
        severity: 'warning',
        title: `Workflow uses write-all permissions: ${file}`,
        message: 'permissions: write-all gives every token scope write access.',
        path: file,
        remediation: 'Replace write-all with the smallest set of scopes the job needs.',
      });
    }

    const hasPrTarget = lines.some((l) => !l.trim().startsWith('#') && /pull_request_target/.test(l));
    if (hasPrTarget && /actions\/checkout/.test(text)) {
      findings.push({
        id: 'workflows.pull-request-target',
        check: 'workflows',
        severity: 'warning',
        title: `pull_request_target with actions/checkout: ${file}`,
        message: 'pull_request_target runs with a write token; checking out PR code from it is a known pwn-request vector.',
        path: file,
        remediation: 'Avoid checkout of the PR head under pull_request_target, or drop the write permissions and secrets.',
      });
    }

    for (let i = 0; i < lines.length; i += 1) {
      const m = /^\s*(?:-\s*)?uses:\s*['"]?([^\s'"]+)['"]?/.exec(lines[i]);
      if (!m) continue;
      const spec = m[1];
      if (spec.startsWith('./') || spec.startsWith('docker://') || spec.includes('${{')) continue;
      const at = spec.lastIndexOf('@');
      if (at === -1) continue;
      const ref = spec.slice(at + 1);
      const pinned = /^(v?\d+(?:\.\d+)*|[0-9a-f]{40})$/.test(ref);
      if (!pinned) {
        findings.push({
          id: 'workflows.unpinned-action',
          check: 'workflows',
          severity: 'warning',
          title: `Action pinned to a moving ref: ${spec}`,
          message: `In ${file}:${i + 1}, "${spec}" uses the ref "${ref}" — it can change under you.`,
          path: file,
          line: i + 1,
          remediation: 'Pin actions to a version tag (e.g. @v7) or a full commit SHA.',
        });
      }
    }
  }
  return findings;
}
