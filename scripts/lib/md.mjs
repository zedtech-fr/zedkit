// Small Markdown reader shared by the checks. No dependency.
// It knows three things the rest of the repo relies on: where a code fence starts and ends,
// what a heading's anchor is, and which links are real links.

/** GitHub-style anchor for a heading: lower case, punctuation and emoji dropped, spaces to hyphens. */
export const slug = (title) =>
  title
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

/** Each line with its number (from 1) and whether it sits inside a fenced code block. */
export function lines(text) {
  const out = [];
  let fence = null;
  text.split("\n").forEach((raw, i) => {
    const open = raw.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (!fence && open) {
      fence = open[1][0].repeat(open[1].length);
      out.push({ n: i + 1, raw, code: true });
    } else if (fence) {
      out.push({ n: i + 1, raw, code: true });
      const close = raw.match(/^\s{0,3}(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = null;
    } else {
      out.push({ n: i + 1, raw, code: false });
    }
  });
  return out;
}

/** Real headings only: titles inside a code block are not headings. */
export function headings(text) {
  const seen = new Map();
  const out = [];
  for (const l of lines(text)) {
    if (l.code) continue;
    const m = l.raw.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const base = slug(m[2]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    out.push({ level: m[1].length, title: m[2], line: l.n, anchor: count ? `${base}-${count}` : base });
  }
  return out;
}

/** The sections of one level (default "##"): title, first and last line, body without the title line. */
export function sections(text, level = 2) {
  const all = lines(text);
  const marks = headings(text);
  const out = [];
  for (let i = 0; i < marks.length; i += 1) {
    if (marks[i].level !== level) continue;
    const end = marks.slice(i + 1).find((h) => h.level <= level)?.line - 1 || all.length;
    out.push({
      ...marks[i],
      end,
      body: all.slice(marks[i].line, end).map((l) => l.raw).join("\n"),
    });
  }
  return out;
}

/** Inline links outside code blocks and code spans: { target, path, hash, line }. */
export function links(text) {
  const out = [];
  for (const l of lines(text)) {
    if (l.code) continue;
    const plain = l.raw.replace(/`[^`]*`/g, "");
    for (const m of plain.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1];
      const i = target.indexOf("#");
      out.push({ target, path: i < 0 ? target : target.slice(0, i), hash: i < 0 ? "" : target.slice(i + 1), line: l.n });
    }
  }
  return out;
}

/** Text outside code blocks, for rules about prose. */
export const prose = (text) => lines(text).filter((l) => !l.code).map((l) => l.raw).join("\n");

/** Backtick tokens that point into another skill: `zedkit-copy:knowledges/who/machine.md#anchor`. */
export function skillRefs(text) {
  const out = [];
  for (const l of lines(text)) {
    for (const m of l.raw.matchAll(/`(zedkit-[a-z]+):([^`\s#]+)(?:#([^`\s]+))?`/g))
      out.push({ owner: m[1], path: m[2], hash: m[3] ?? "", line: l.n, token: m[0].slice(1, -1) });
  }
  return out;
}
