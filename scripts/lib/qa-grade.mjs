// Grade one reply against the checks of a QA scenario. It decides only what can be decided by reading the text: an exact
// output, a bare JSON object, no introduction, no fence, no forbidden pattern. It cannot tell whether a model followed the
// instructions: it is what a person (or a script) runs on a reply that a real client produced.
//
// checks (all optional):
//   exact      the reply, trimmed, is this text and nothing else
//   json       the reply parses as JSON and equals this value; a Markdown fence around it is refused
//   bare       no introduction, no closing offer, no Markdown fence
//   maxLines, minLines, maxWords, firstLineMax   sizes
//   require    patterns that must match (case-insensitive, multiline)
//   forbid     patterns that must not match (case-insensitive, multiline)

const INTRO = /^\s*(here is|here's|here are|sure[,!. ]|certainly|of course|voici|bien s[uû]r|okay[,!. ]|ok[,!. ]|i've|i have (written|fixed|corrected|prepared))/i;
const OUTRO = /(let me know|hope this helps|feel free to|n['’]h[eé]sitez pas|dites-moi si|want me to|would you like)/i;
const FENCE = /^\s*```/m;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);

/** { ok, failures } for one reply. */
export function grade(reply, checks = {}) {
  const failures = [];
  const text = String(reply).replace(/\r\n/g, "\n");
  const body = text.trim();
  const lines = body ? body.split("\n") : [];
  const fail = (why) => failures.push(why);

  if (!body) fail("the reply is empty");
  if (checks.exact !== undefined && body !== checks.exact) fail(`not exactly the expected text (got ${JSON.stringify(body.slice(0, 80))})`);
  if (checks.json !== undefined) {
    if (FENCE.test(text)) fail("the JSON is inside a Markdown fence");
    try {
      if (!same(sorted(JSON.parse(body)), sorted(checks.json))) fail("the JSON is not the expected object");
    } catch {
      fail("the reply is not parseable JSON on its own");
    }
  }
  if (checks.bare) {
    if (INTRO.test(body)) fail("it starts with an introduction");
    if (OUTRO.test(lines.at(-1) ?? "")) fail("it ends with an offer or a closing line");
    if (FENCE.test(text)) fail("it holds a Markdown fence");
  }
  if (checks.maxLines !== undefined && lines.length > checks.maxLines) fail(`${lines.length} lines, ${checks.maxLines} at most`);
  if (checks.minLines !== undefined && lines.length < checks.minLines) fail(`${lines.length} lines, ${checks.minLines} at least`);
  if (checks.maxWords !== undefined && body.split(/\s+/).filter(Boolean).length > checks.maxWords) fail(`more than ${checks.maxWords} words`);
  if (checks.firstLineMax !== undefined && (lines[0] ?? "").length > checks.firstLineMax) fail(`the first line is over ${checks.firstLineMax} characters`);
  for (const p of checks.require ?? []) if (!new RegExp(p, "im").test(body)) fail(`missing ${p}`);
  for (const p of checks.forbid ?? []) if (new RegExp(p, "im").test(body)) fail(`holds ${p}`);
  return { ok: failures.length === 0, failures };
}
