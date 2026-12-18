import { readText } from '../files.mjs';
import { parseFrontmatter } from '../frontmatter.mjs';

const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function checkSkills(root, files) {
  const findings = [];
  const skills = [];
  if (files.includes('SKILL.md')) skills.push({ dir: '', file: 'SKILL.md' });
  for (const f of files) {
    const m = /^(skills\/[^/]+)\/SKILL\.md$/.exec(f);
    if (m) skills.push({ dir: m[1], file: f });
  }

  // Every directory inside skills/ must be a self-contained skill
  const dirs = [...new Set(files.filter((f) => /^skills\/[^/]+\//.test(f)).map((f) => f.split('/')[1]))];
  for (const d of dirs) {
    if (!files.includes(`skills/${d}/SKILL.md`)) {
      findings.push({
        id: 'skills.missing-skill-md',
        check: 'skills',
        severity: 'warning',
        title: `Skill directory without SKILL.md: skills/${d}`,
        message: `skills/${d}/ has files but no SKILL.md — it cannot be discovered by agentskills.io clients.`,
        path: `skills/${d}`,
        remediation: 'Add a SKILL.md with YAML frontmatter (name + description).',
      });
    }
  }

  if (skills.length === 0) return findings;

  for (const { dir, file } of skills) {
    const text = readText(root, file) || '';
    const lines = text.split(/\r?\n/).length;
    const fm = parseFrontmatter(text);
    if (!fm.ok) {
      findings.push({
        id: 'skills.frontmatter',
        check: 'skills',
        severity: 'error',
        title: `Invalid SKILL.md frontmatter: ${file}`,
        message: `${file}: ${fm.error}`,
        path: file,
        remediation: 'Start the file with a --- YAML block containing `name` and `description`.',
      });
    } else {
      const name = (fm.data.name || '').trim();
      const desc = (fm.data.description || '').trim();
      if (!name) {
        findings.push({
          id: 'skills.missing-name',
          check: 'skills',
          severity: 'error',
          title: `SKILL.md has no name: ${file}`,
          message: `${file} frontmatter is missing the \`name\` key.`,
          path: file,
          remediation: 'Set name to a kebab-case skill id (e.g. my-skill).',
        });
      } else if (name.length > 64 || !NAME_RE.test(name)) {
        findings.push({
          id: 'skills.invalid-name',
          check: 'skills',
          severity: 'error',
          title: `Invalid skill name "${name.slice(0, 40)}"`,
          message: `${file}: name must be kebab-case, lowercase, and at most 64 characters.`,
          path: file,
          remediation: 'Rename to lowercase words joined by dashes.',
        });
      }
      if (!desc) {
        findings.push({
          id: 'skills.missing-description',
          check: 'skills',
          severity: 'error',
          title: `SKILL.md has no description: ${file}`,
          message: `${file} frontmatter is missing the \`description\` key.`,
          path: file,
          remediation: 'Add a description saying when the skill should be used (<= 1024 chars).',
        });
      } else if (desc.length > 1024) {
        findings.push({
          id: 'skills.description-too-long',
          check: 'skills',
          severity: 'error',
          title: `Skill description is ${desc.length} characters (max 1024)`,
          message: `${file}: the description is what the agent loads at startup — it must be <= 1024 chars.`,
          path: file,
          remediation: 'Shorten the description; move details into the SKILL.md body.',
        });
      }
    }

    if (lines > 500) {
      findings.push({
        id: 'skills.skill-md-bloat',
        check: 'skills',
        severity: 'warning',
        title: `${file} is ${lines} lines (>500)`,
        message: `SKILL.md is loaded into context when the skill activates — keep it under 500 lines.`,
        path: file,
        remediation: 'Move detail into references/ and link to it (progressive disclosure).',
      });
    }

    // referenced files should exist next to the skill
    const refs = new Set();
    for (const m of text.matchAll(/`((?:references|scripts)\/[^`\s]+)`/g)) refs.add(m[1]);
    for (const m of text.matchAll(/\]\(((?:references|scripts)\/[^)\s]+)\)/g)) refs.add(m[1]);
    for (const rawRef of refs) {
      const ref = rawRef.split('#')[0].trim();
      if (!ref) continue;
      const resolved = dir ? `${dir}/${ref}` : ref;
      let exists;
      if (ref.includes('*')) {
        exists = files.some((f) => f.startsWith(resolved.split('*')[0]));
      } else if (ref.endsWith('/')) {
        exists = files.some((f) => f.startsWith(resolved));
      } else {
        exists = files.includes(resolved);
      }
      if (!exists) {
        findings.push({
          id: 'skills.missing-reference',
          check: 'skills',
          severity: 'warning',
          title: `SKILL.md references a missing file: ${ref}`,
          message: `${file} mentions ${ref} but ${resolved} does not exist in the repository.`,
          path: file,
          remediation: 'Add the missing file or fix the path in SKILL.md.',
        });
      }
    }
  }
  return findings;
}
