import { readText } from '../files.mjs';

const AGENT_CONFIG_RE = /(^|\/)(AGENTS|CLAUDE|GEMINI)\.md$|^\.cursorrules$|^\.windsurfrules$|^\.github\/copilot-instructions\.md$/i;
const LOCAL_AI_CONFIG_RE =
  /(^|\/)\.claude\/(?:.*\.local\.(?:md|json)|settings\.local\.json)$|(^|\/)skills-lock\.json$|(^|\/)mcp_config\.json$|(^|\/)claude_desktop_config\.json$|(^|\/)\.cursor\/mcp\.json$|^\.mcp\.json$/;

const MAX_LINES = 300;

export function checkAgent(root, files, ctx) {
  const findings = [];

  const agentFiles = files.filter((f) => AGENT_CONFIG_RE.test(f));
  for (const file of agentFiles) {
    const text = readText(root, file) || '';
    const lines = text.split(/\r?\n/).length;
    if (lines > MAX_LINES) {
      findings.push({
        id: 'agent.config-bloat',
        check: 'agent',
        severity: 'warning',
        title: `Agent config is ${lines} lines: ${file}`,
        message: `${file} has ${lines} lines — context files over ${MAX_LINES} lines add cost to every agent turn (ETH Zurich, arXiv:2602.11988).`,
        path: file,
        remediation: 'Move detailed rules into subdirectory docs or references and keep the root file under 300 lines.',
      });
    }
  }

  for (const file of files) {
    if (LOCAL_AI_CONFIG_RE.test(file)) {
      findings.push({
        id: 'agent.local-config-committed',
        check: 'agent',
        severity: 'warning',
        title: `Local AI config committed: ${file}`,
        message: `${file} is machine-local AI tool state and is usually filled with tokens or personal paths.`,
        path: file,
        remediation: 'Add it to .gitignore (and rotate any token it contains).',
      });
    }
  }

  if (ctx.skillRoot || ctx.skillDirs.length > 0 || ctx.mcp) {
    const hasAgentsMd = files.some((f) => /(^|\/)AGENTS\.md$/i.test(f));
    if (!hasAgentsMd) {
      findings.push({
        id: 'agent.missing-agents-md',
        check: 'agent',
        severity: 'info',
        title: 'AI-era repo without AGENTS.md',
        message: 'This repository ships agent-facing files (skill/MCP) but has no AGENTS.md for other agents.',
        remediation: 'Add an AGENTS.md describing the repo conventions (keep it under 300 lines).',
      });
    }
  }

  return findings;
}
