import { resolve, basename } from 'node:path';
import { listFiles } from './files.mjs';
import { detect } from './detect.mjs';
import { checkDocs } from './checks/docs.mjs';
import { checkHygiene } from './checks/hygiene.mjs';
import { checkSecrets } from './checks/secrets.mjs';
import { checkGitignore } from './checks/gitignore.mjs';
import { checkWorkflows } from './checks/workflows.mjs';
import { checkAgent } from './checks/agent.mjs';
import { checkSkills } from './checks/skills.mjs';
import { checkMcp } from './checks/mcp.mjs';
import { summarize, sortFindings, exitCodeFor } from './scoring.mjs';

export const VERSION = '2.0.1';
export const CHECK_NAMES = ['docs', 'hygiene', 'secrets', 'gitignore', 'workflows', 'agent', 'skills', 'mcp'];

/**
 * Run the deterministic repository readiness audit.
 *
 * @param {string} root directory to audit
 * @param {{ only?: string[], ignore?: string[] }} [opts]
 */
export function runAudit(root, opts = {}) {
  const files = listFiles(root);
  const ctx = detect(root, files);

  const only = opts.only && opts.only.length ? new Set(opts.only) : null;
  const active = (check) => !only || only.has(check);

  let findings = [];
  if (active('docs')) findings.push(...checkDocs(files));
  if (active('hygiene')) findings.push(...checkHygiene(root, files));
  if (active('secrets')) findings.push(...checkSecrets(root, files));
  if (active('gitignore')) findings.push(...checkGitignore(root, files, ctx.stacks));
  if (active('workflows')) findings.push(...checkWorkflows(root, files));
  if (active('agent')) findings.push(...checkAgent(root, files, ctx));
  if (active('skills')) findings.push(...checkSkills(root, files));
  if (active('mcp')) findings.push(...checkMcp(files, ctx));

  if (opts.ignore && opts.ignore.length) {
    const ignore = opts.ignore;
    findings = findings.filter(
      (f) => !ignore.some((ig) => f.id === ig || f.id.startsWith(`${ig}.`) || f.check === ig),
    );
  }

  return {
    schemaVersion: 1,
    tool: 'repo-readiness-auditor',
    version: VERSION,
    target: basename(resolve(root)),
    path: resolve(root),
    generatedAt: new Date().toISOString(),
    stacks: ctx.stacks,
    mcp: ctx.mcp,
    skill: ctx.skillRoot || ctx.skillDirs.length > 0,
    summary: summarize(findings),
    findings: sortFindings(findings),
  };
}

export { exitCodeFor, CHECK_NAMES as checks };
