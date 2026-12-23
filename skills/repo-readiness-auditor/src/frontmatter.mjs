/**
 * Minimal YAML frontmatter parser for SKILL.md / SKILL.md-like files.
 * Supports the subset agentskills.io skills use: top-level scalar keys and
 * folded/literal block scalars (`>`, `>-`, `|`, `|-`). No external deps.
 */
export function parseFrontmatter(text) {
  if (typeof text !== 'string') return { ok: false, error: 'file is empty' };
  const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!m) {
    return { ok: false, error: 'missing YAML frontmatter block at the top of the file' };
  }
  const raw = m[1];
  const lines = raw.split(/\r?\n/);
  const data = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }
    const kv = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(line);
    if (!kv) {
      return { ok: false, error: `invalid frontmatter line: ${line.trim().slice(0, 60)}` };
    }
    const key = kv[1];
    let val = kv[2].trim();
    if (val === '' || /^[>|][+-]?$/.test(val)) {
      // block scalar: collect indented continuation lines
      const parts = [];
      i += 1;
      while (i < lines.length && (lines[i].startsWith(' ') || lines[i].startsWith('\t') || lines[i].trim() === '')) {
        parts.push(lines[i].trim());
        i += 1;
      }
      val = parts.join(' ').replace(/\s+/g, ' ').trim();
    } else {
      if ((val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
          (val.startsWith("'") && val.endsWith("'") && val.length >= 2)) {
        val = val.slice(1, -1);
      }
      i += 1;
    }
    data[key] = val;
  }
  return { ok: true, data, body: text.slice(m[0].length) };
}
