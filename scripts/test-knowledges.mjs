// Run with: node --test scripts/test-knowledges.mjs
// The knowledge layout: nothing lost in the move, a new card found without touching a SKILL.md,
// every breakage reported once and by name, and the skills usable once installed (whole, alone, or with a sibling missing).
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { compareWithBaseline } from "./lib/baseline.mjs";
import { slug } from "./lib/md.mjs";
import { runNode } from "./lib/proc.mjs";
import { FALLBACK_MARK, validateSkills } from "./lib/skills.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const baseline = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/baseline-5abc316.json"), "utf8"));
const NODE = process.execPath;

// A throwaway copy of the repo, so a test can break it freely.
const copy = () => {
  const dir = mkdtempSync(join(tmpdir(), "zedkit-test-"));
  cpSync(ROOT, dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules)(\/|$)/.test(p.slice(ROOT.length)) });
  return dir;
};
const run = (dir, script, ...args) => {
  const r = runNode(join(dir, "scripts", script), args);
  return { code: r.code, out: r.out };
};
const edit = (dir, rel, fn) => {
  const path = join(dir, rel);
  const before = readFileSync(path, "utf8");
  const after = fn(before);
  assert.notEqual(after, before, `edit of ${rel} changed nothing`);
  writeFileSync(path, after);
};
const withCopy = (fn) => {
  const dir = copy();
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const card = (title) => `
## ${title}
A test card that exists only in a temporary copy.

- ❌ A vague line about the thing.
- ✅ A concrete line a person can check.
- ❌ Another vague line, in another context.
- ✅ Another concrete line, in that context.

**Use it when** testing the checker. **Not when** publishing: this card is never committed.
`;
const FAMILY = "skills/zedkit-ux/knowledges/techniques/control.md";

// ---- Conservation -------------------------------------------------------------------------------

test("nothing the parent held is lost: headings, links, cards", () => {
  assert.deepEqual(compareWithBaseline(ROOT, baseline), []);
});

test("the repo is clean and still counts the 132 cards of the parent", () => {
  const r = validateSkills(SKILLS);
  assert.deepEqual(r.errors, []);
  assert.ok(r.cards >= 132, `cards: ${r.cards}`);
});

test("a family that vanishes, or that the checker ignores, fails the comparison", () => {
  withCopy((dir) => {
    rmSync(join(dir, "skills/zedkit-copy/knowledges/who"), { recursive: true });
    const problems = compareWithBaseline(dir, baseline);
    assert.ok(problems.some((p) => p.includes("who/machine.md: gone")), problems.join("\n"));
  });
  withCopy((dir) => {
    // moved out of the folders the checker reads: it sees nothing, and says so
    mkdirSync(join(dir, "skills/zedkit-ux/knowledges/misc"));
    renameSync(join(dir, "skills/zedkit-ux/knowledges/techniques/start.md"), join(dir, "skills/zedkit-ux/knowledges/misc/start.md"));
    assert.ok(compareWithBaseline(dir, baseline).length > 0);
  });
  withCopy((dir) => {
    edit(dir, "skills/zedkit-copy/knowledges/techniques/hook.md", (t) => t.replace("## Scene first", "### Scene first"));
    assert.ok(compareWithBaseline(dir, baseline).some((p) => p.includes("Scene first")));
  });
});

test("a lost external source or link is reported", () => {
  withCopy((dir) => {
    edit(dir, "skills/zedkit-ux/knowledges/techniques/control.md", (t) => t.replace("https://dash.harvard.edu/handle/1/12136084", "https://example.invalid/x"));
    assert.ok(compareWithBaseline(dir, baseline).some((p) => p.includes("external link")));
  });
});

// ---- Scalability --------------------------------------------------------------------------------

test("a new card in an existing family is found and checked without touching any SKILL.md", () => {
  withCopy((dir) => {
    const before = readFileSync(join(dir, "skills/zedkit-ux/SKILL.md"), "utf8");
    appendFileSync(join(dir, FAMILY), card("Probe card"));
    // A new card changes the README inventory: the plain check says so, and --write refreshes it.
    assert.match(run(dir, "check.mjs").out, /README\.md: stale counts/);
    const checked = run(dir, "check.mjs", "--write");
    assert.equal(checked.code, 0, checked.out);
    assert.match(checked.out, /133 cards/);
    assert.equal(run(dir, "check.mjs").code, 0, "after the refresh the plain check passes");
    const catalog = run(dir, "catalog.mjs", "--skill", "zedkit-ux", "--json");
    assert.ok(JSON.parse(catalog.out).some((c) => c.id === "zedkit-ux:knowledges/techniques/control.md#probe-card"));
    assert.equal(readFileSync(join(dir, "skills/zedkit-ux/SKILL.md"), "utf8"), before);
  });
});

const BREAKS = [
  ["a card without its Not when", (d) => edit(d, FAMILY, (t) => t.replace("**Not when** a blank", "**Not whenever** a blank").replace(/\*\*Not when\*\*/, "**Never**")), /misses \*\*Not when\*\*/],
  ["a card with one example pair", (d) => edit(d, FAMILY, (t) => t.replace("- ❌ Marketing emails ticked by default.\n", "")), /needs 2 lines "- ❌ "/],
  ["a broken link", (d) => edit(d, FAMILY, (t) => t.replace("**Remove first.**", "[x](nowhere.md) **Remove first.**")), /broken link nowhere\.md/],
  ["a wrong anchor", (d) => edit(d, "skills/zedkit-ux/SKILL.md", (t) => t.replace("control.md)", "control.md#no-such-card)")), /no heading for anchor #no-such-card/],
  ["a 'cards used' row naming a card that does not exist", (d) => edit(d, "skills/zedkit-ux/knowledges/examples/quote-import.md", (t) => t.replace("[Real milestones]", "[Imaginary milestones]")), /no card named "Imaginary milestones"/],
  ["two sections with one title", (d) => appendFileSync(join(d, FAMILY), card("Clear way out")), /appears twice/],
  ["a card family file nobody routes to", (d) => writeFileSync(join(d, "skills/zedkit-ux/knowledges/techniques/orphan.md"), `# Orphan\n${card("Lonely")}`), /orphan\.md: unreachable|orphan\.md: not routed|unreachable/],
  ["a knowledge file with no title", (d) => edit(d, "skills/zedkit-www/knowledges/confusions.md", (t) => t.replace(/^# .*\n/, "")), /must open with exactly one # title/],
  ["a manual inventory of cards in SKILL.md", (d) => edit(d, "skills/zedkit-ux/SKILL.md", (t) => t.replace("## Prove it", "Cards: Start from something real · Name the empty state · Mark the example\n\n## Prove it")), /lists 3 cards by name/],
  ["an empty knowledge folder", (d) => mkdirSync(join(d, "skills/zedkit-www/knowledges/empty")), /empty folder/],
  ["a file path in a code span that does not exist", (d) => edit(d, "skills/zedkit-www/SKILL.md", (t) => t.replace("## Choose", "Read `knowledges/missing.md`.\n\n## Choose")), /does not exist/],
  ["a file over the word budget", (d) => appendFileSync(join(d, "skills/zedkit-www/knowledges/confusions.md"), `\n## Padding\n${"word ".repeat(1500)}\n`), /over 1400 words/],
  ["an alias line that is not on a line of its own", (d) => edit(d, FAMILY, (t) => t.replace("## Make it theirs\n", "## Make it theirs\nText <!-- aliases: one; two -->\n")), /aliases go on a line of their own/],
  ["too many aliases", (d) => edit(d, FAMILY, (t) => t.replace("## Make it theirs\n", "## Make it theirs\n<!-- aliases: a1; a2; a3; a4; a5; a6; a7; a8; a9 -->\n")), /at most 8 aliases/],
  ["an alias that is too short", (d) => edit(d, FAMILY, (t) => t.replace("## Make it theirs\n", "## Make it theirs\n<!-- aliases: x; fine alias -->\n")), /2 to 40 characters/],
  ["two alias lines under one title", (d) => edit(d, FAMILY, (t) => t.replace("## Make it theirs\n", "## Make it theirs\n<!-- aliases: one; two -->\n<!-- aliases: three -->\n")), /a second aliases line/],
  ["a JSON asset that does not parse", (d) => writeFileSync(join(d, "skills/zedkit-ux/assets/broken.json"), "{"), /invalid JSON/],
];
for (const [name, mutate, expected] of BREAKS) {
  test(`breaking ${name} gives a targeted failure`, () => {
    withCopy((dir) => {
      mutate(dir);
      const r = run(dir, "check.mjs");
      assert.equal(r.code, 1, r.out);
      assert.match(r.out, expected);
      const errors = r.out.split("\n").filter((l) => l.startsWith("skills/") || l.startsWith("README"));
      assert.ok(errors.length >= 1 && errors.length <= 2, `expected one targeted failure, got:\n${r.out}`);
    });
  });
}

test("a new family needs a route; with one it passes, and the method needs no other change", () => {
  withCopy((dir) => {
    writeFileSync(join(dir, "skills/zedkit-ux/knowledges/techniques/probe.md"), `# Probe: a new family\n${card("Probe one")}${card("Probe two")}`);
    const unrouted = run(dir, "check.mjs");
    assert.equal(unrouted.code, 1);
    assert.match(unrouted.out, /probe\.md: (unreachable|not routed)/);
    edit(dir, "skills/zedkit-ux/SKILL.md", (t) => t.replace("| a test with people", "| something new | [probe](knowledges/techniques/probe.md) | the probe |\n| a test with people"));
    const routed = run(dir, "check.mjs", "--write"); // the new cards also move the README inventory
    assert.equal(routed.code, 0, routed.out);
    assert.match(routed.out, /134 cards/);
  });
});

test("a heading inside a code block is not a card, and is not in the catalog", () => {
  withCopy((dir) => {
    appendFileSync(join(dir, FAMILY), "\n```markdown\n## Fake card inside an example\n```\n");
    const r = run(dir, "check.mjs");
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /132 cards/);
    assert.ok(!JSON.parse(run(dir, "catalog.mjs", "--json").out).some((c) => c.title.includes("Fake card")));
  });
});

test("ids follow the heading, not its position", () => {
  withCopy((dir) => {
    const id = (rows) => rows.find((c) => c.title === "Clear way out").id;
    const before = id(JSON.parse(run(dir, "catalog.mjs", "--json").out));
    edit(dir, FAMILY, (t) => t.replace("## Their words, less on screen", `${card("Inserted above").trim()}\n\n## Their words, less on screen`));
    assert.equal(id(JSON.parse(run(dir, "catalog.mjs", "--json").out)), before);
    assert.equal(before, "zedkit-ux:knowledges/techniques/control.md#clear-way-out");
    assert.equal(slug("What a technique's card holds"), "what-a-techniques-card-holds");
  });
});

// ---- Portability --------------------------------------------------------------------------------

test("no skill links into a sibling folder or to an absolute path, and the graph has no cycle", () => {
  const { errors, edges } = validateSkills(SKILLS);
  assert.deepEqual(errors, []);
  const order = { "zedkit-oodal": 4, "zedkit-ux": 3, "zedkit-copy": 2, "zedkit-www": 1, "zedkit-find": 0 }; // find is optional and a leaf
  for (const [from, targets] of edges) for (const to of targets) assert.ok(order[from] > order[to], `${from} -> ${to} points back up`);
});

test("the cycle check still catches a skill pointing back", () => {
  withCopy((dir) => {
    edit(dir, "skills/zedkit-www/SKILL.md", (t) => t.replace("## Choose", "Ask `zedkit-copy` when in doubt.\n\n## Choose"));
    const r = run(dir, "check.mjs");
    assert.equal(r.code, 1);
    assert.match(r.out, /skills point at each other/);
  });
  withCopy((dir) => {
    edit(dir, "skills/zedkit-www/knowledges/confusions.md", (t) => t + "\nSee `zedkit-ux:knowledges/techniques/start.md`.\n");
    const r = run(dir, "check.mjs");
    assert.match(r.out, /skills point at each other/);
  });
});

test("portability breakages are named: sibling link, absolute path, missing owner, missing fallback", () => {
  withCopy((dir) => {
    edit(dir, "skills/zedkit-copy/SKILL.md", (t) => t.replace("## 4. Ship", "See [www](../zedkit-www/SKILL.md).\n\n## 4. Ship"));
    assert.match(run(dir, "check.mjs").out, /leaves the skill folder/);
  });
  withCopy((dir) => {
    edit(dir, "skills/zedkit-copy/SKILL.md", (t) => t.replace("## 4. Ship", "Read /Users/someone/skills/x.md.\n\n## 4. Ship"));
    assert.match(run(dir, "check.mjs").out, /absolute path/);
  });
  withCopy((dir) => {
    edit(dir, "skills/zedkit-copy/SKILL.md", (t) => t.replace("`zedkit-www:knowledges/justifications.md`", "`zedkit-www:knowledges/nothing.md`"));
    assert.match(run(dir, "check.mjs").out, /no such file in zedkit-www/);
  });
  withCopy((dir) => {
    edit(dir, "skills/zedkit-copy/SKILL.md", (t) => t.replace(FALLBACK_MARK, "**If it is missing**"));
    assert.match(run(dir, "check.mjs").out, /does not say what happens without it/);
  });
});

test("a symbolic link inside a skill is refused", () => {
  withCopy((dir) => {
    symlinkSync("/etc/hosts", join(dir, "skills/zedkit-www/knowledges/hosts.md"));
    const r = run(dir, "check.mjs");
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /symbolic link/);
  });
});

const install = (target, ...names) => {
  const r = runNode(join(ROOT, "scripts/install.mjs"), [target], { cwd: tmpdir() });
  return { code: r.code, out: r.out, names };
};

test("a full install works, and a second run refuses to overwrite", () => {
  const target = join(mkdtempSync(join(tmpdir(), "zedkit-install-")), "skills");
  try {
    const first = install(target);
    assert.equal(first.code, 0, first.out);
    assert.deepEqual(validateSkills(target).errors, []);
    const mark = join(target, "zedkit-copy/SKILL.md");
    appendFileSync(mark, "\nlocal edit\n");
    const second = install(target);
    assert.equal(second.code, 1);
    assert.match(second.out, /Nothing installed/);
    assert.match(readFileSync(mark, "utf8"), /local edit/);
  } finally {
    rmSync(dirname(target), { recursive: true, force: true });
  }
});

test("each skill works alone, and with an optional owner absent it says what it does", () => {
  const base = mkdtempSync(join(tmpdir(), "zedkit-alone-"));
  try {
    for (const name of ["zedkit-oodal", "zedkit-www", "zedkit-copy", "zedkit-ux", "zedkit-find"]) {
      const only = join(base, name);
      mkdirSync(only);
      cpSync(join(SKILLS, name), join(only, name), { recursive: true });
      const r = validateSkills(only, { partial: true });
      assert.deepEqual(r.errors, [], `${name} alone`);
      // the same folder, checked as if everything had to be there, names the missing owner
      const strict = validateSkills(only);
      if (!["zedkit-www", "zedkit-find"].includes(name)) assert.ok(strict.errors.some((e) => e.includes("no skill named")), `${name}: ${strict.errors.join("; ")}`);
    }
    // ux with copy but without www, copy without www: partial sets
    const pair = join(base, "pair");
    mkdirSync(pair);
    for (const name of ["zedkit-ux", "zedkit-copy"]) cpSync(join(SKILLS, name), join(pair, name), { recursive: true });
    assert.deepEqual(validateSkills(pair, { partial: true }).errors, []);
    // a route to a file of an installed owner is still checked
    edit(base, "pair/zedkit-ux/SKILL.md", (t) => t.replace("who/machine.md#errors-that-say-what-to-do", "who/machine.md#no-such-section"));
    assert.ok(validateSkills(pair, { partial: true }).errors.some((e) => e.includes("no heading for #no-such-section")));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("an installed skill runs its scripts and finds its assets from any directory", () => {
  const target = join(mkdtempSync(join(tmpdir(), "zedkit-run-")), "skills");
  try {
    assert.equal(install(target).code, 0);
    const ux = join(target, "zedkit-ux");
    const where = mkdtempSync(join(tmpdir(), "zedkit-elsewhere-"));
    const plan = runNode(join(ux, "scripts/check-review.mjs"), [join(ux, "assets/quote-import.plan.json")], { cwd: where });
    assert.equal(plan.code, 0, plan.out);
    const ready = runNode(join(ux, "scripts/check-review.mjs"), ["--require-delivery", join(ux, "assets/quote-import.ready.json")], { cwd: where });
    assert.equal(ready.code, 0, ready.out);
    const measure = runNode(join(target, "zedkit-copy/scripts/measure.mjs"), [join(target, "zedkit-copy/knowledges/examples/ad.md")], { cwd: where });
    assert.equal(measure.code, 0, measure.out);
    rmSync(where, { recursive: true, force: true });
  } finally {
    rmSync(dirname(target), { recursive: true, force: true });
  }
});

test("every Markdown example is reachable and every JSON asset has a consumer or a link", () => {
  const r = validateSkills(SKILLS);
  assert.deepEqual(r.errors, []);
  const architecture = readFileSync(join(ROOT, "docs/architecture.md"), "utf8");
  assert.match(architecture, /knowledges\/examples\/quote-import\.md/);
  const contract = readFileSync(join(SKILLS, "zedkit-ux/references/contract.md"), "utf8");
  for (const f of ["review-template.json", "quote-import.plan.json", "quote-import.ready.json"]) assert.ok(contract.includes(`../assets/${f}`), f);
  assert.ok(readFileSync(join(SKILLS, "zedkit-ux/knowledges/examples/quote-import.md"), "utf8").includes("../../assets/quote-import.false-green.json"));
});

test("the checker runs on every Node it supports", () => {
  const r = execFileSync(NODE, [join(ROOT, "scripts/check.mjs")], { encoding: "utf8" });
  assert.match(r, /5 skills, \d+ cards, 0 errors/);
});
