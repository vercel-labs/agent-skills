---
name: repo-readiness-auditor
description: >-
  Deterministic readiness audit for repositories — leaked secrets, missing
  README/LICENSE/.gitignore, unsafe GitHub Actions, bloated AGENTS.md,
  MCP-server and skill-repo compliance. Runs the repo-readiness-auditor CLI
  (npx repo-readiness-auditor) and returns JSON, Markdown and an exit code.
  Use when the user says "audit my repo", "prepare repo for GitHub", "check
  gitignore", "review before commit", "is my repo clean", "check my skill
  repo", "scan for leaked secrets", "audit my GitHub repos".
---

# Repo Readiness Auditor

Deterministic audit for **AI-era repositories**: plain repos, MCP servers and AI-skill repos.
Do not eyeball the repo — **run the tool**. It returns a grade, findings, and an exit code.

## Run it

```bash
npx repo-readiness-auditor . --format markdown
```

| Flag | What it does |
|---|---|
| `--format pretty\|json\|markdown` | output format (default `pretty`) |
| `--output <file>` | write the report to a file |
| `--json-output <file>` | always write the JSON report here |
| `--fail-on error\|warning\|never` | exit-code threshold (default `error`) |
| `--only docs,secrets,...` | run only these checks |
| `--ignore secrets.generic-assignment` | ignore a finding id or check |

Exit codes: `0` clean · `1` findings at/above threshold · `2` usage error.
Without npx: `node <skill-dir>/bin/rra.mjs . [flags]` — same behaviour.

## What it checks

| Check | Finds |
|---|---|
| `secrets` | 14 high-signal patterns (AWS, GitHub, Google, Stripe, OpenAI, Anthropic, Slack, DB DSN, private keys). Values are masked in the report. |
| `docs` | README / LICENSE / .gitignore, plus optional community files |
| `hygiene` | committed `.env`, keys, `credentials.json`, `node_modules/`, `.pyc` |
| `gitignore` | stack-aware coverage (node, python, next, rust, java, dotnet, php, dart) |
| `workflows` | missing `permissions:`, `write-all`, `pull_request_target` + checkout, unpinned actions |
| `agent` | `AGENTS.md`/`CLAUDE.md` over 300 lines, committed local AI configs (`.mcp.json`, `.claude/*.local.md`, `skills-lock.json`) |
| `skills` | SKILL.md frontmatter (name, description ≤1024 chars), >500 lines, missing referenced files, skill dirs without SKILL.md |
| `mcp` | MCP servers without `.env.example`, committed MCP client configs |

## Agent workflow

1. Run `npx repo-readiness-auditor <dir> --format json` and reason over `findings[]`.
2. Show the Markdown report (`--format markdown`) as-is — the severity icons matter:
   `✖ error` · `⚠ warning` · `ℹ info`.
3. Fix only what the user asks; the report already masks secret values — never paste raw secrets.
4. Re-run after fixes and report the grade change.

## Fixing (remediation)

- Secrets → revoke, rotate, purge from history: `references/remediation-guide.md`
- `.gitignore` / missing files: `references/gitignore-patterns.md` + `references/templates/`
- MCP server rules: `references/mcp-standards.md`
- Skill-repo rules: `references/skill-standards.md`
- Framework layouts: `references/project-structures.md`
- False positive? add `rra-ignore` to the line (or `rra-ignore-file` at the top of the file), or use `--ignore <id>`.

## Remote GitHub repos

No clone? Use the GitHub MCP server (`search_code`, `get_file_contents`) or raw REST with the same checks.
Always ask before pushing fixes to a remote repo. Report in the same Markdown structure as `src/report.mjs`.

## Output contract

`--format json` returns:

```json
{
  "schemaVersion": 1,
  "tool": "repo-readiness-auditor",
  "version": "2.0.1",
  "summary": { "score": 82, "grade": "B", "counts": { "error": 0, "warning": 3, "info": 2 } },
  "findings": [{ "id": "docs.readme", "severity": "warning", "title": "Missing README.md", "path": "...", "line": 12 }]
}
```

Grade scale: **A** ≥90 · **B** ≥80 · **C** ≥70 · **D** ≥60 · **F** <60 (error −25, warning −5).
Full reference: `references/skill-standards.md` and `references/secret-patterns.md`.
