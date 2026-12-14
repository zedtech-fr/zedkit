// Run with: node --test scripts/test-docs.mjs
// The two READMEs, docs/ and the public wording: they hold the same story, their numbers are counted, their commands run,
// and each kind of drift is refused by name. Breakages are made on throwaway copies, never on the real corpus.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { READMES, SECTIONS, docErrors, docFiles, linkErrors, withInventory } from "./lib/docs.mjs";
import { facts, inventoryBlock } from "./lib/facts.mjs";
import { headings, lines, links, slug } from "./lib/md.mjs";
import { KEYWORDS, LONG, PROMPTS, SHORT, SUMMARY, TAGLINE } from "./lib/positioning.mjs";
import { runNode } from "./lib/proc.mjs";
import { validateSkills } from "./lib/skills.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel, root = ROOT) => readFileSync(join(root, rel), "utf8");

const copy = () => {
  const dir = mkdtempSync(join(tmpdir(), "zedkit-docs-"));
  cpSync(ROOT, dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(p.slice(ROOT.length)) });
  return dir;
};
const withCopy = (fn) => {
  const dir = copy();
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const edit = (dir, rel, fn) => {
  const before = read(rel, dir);
  const after = fn(before);
  assert.notEqual(after, before, `the edit of ${rel} changed nothing`);
  writeFileSync(join(dir, rel), after);
};
const check = (dir, ...args) => runNode(join(dir, "scripts/check.mjs"), args);

// ---- The real repository -------------------------------------------------------------------------------------------

test("both READMEs and the public wording pass, with the sections in order", () => {
  assert.ok(existsSync(join(ROOT, "README.md")) && existsSync(join(ROOT, "README.fr.md")));
  const skills = [...validateSkills(join(ROOT, "skills")).skills];
  assert.deepEqual(docErrors(ROOT, skills), []);
  assert.deepEqual(linkErrors(ROOT), []);
  for (const [lang, name] of Object.entries(READMES)) assert.deepEqual(headings(read(name)).filter((h) => h.level === 2).map((h) => h.anchor), SECTIONS[lang]);
});

test("the opening keeps its shape in both languages", () => {
  for (const [lang, name] of Object.entries(READMES)) {
    const top = read(name).split("\n").slice(0, 16).join("\n");
    assert.match(top, /^# ZedKit$/m);
    assert.ok(top.includes("[English](README.md) · [Français](README.fr.md)"), name);
    assert.ok(top.includes(`**${TAGLINE[lang]}**`), name);
    assert.ok(top.includes(SUMMARY[lang]), name);
  }
  assert.match(read("README.md"), /what you had for lunch\.\*/);
  assert.match(read("README.fr.md"), /votre dernier déjeuner\.\*/);
  assert.match(read("README.md"), /But does it know what's happening on the other side of the screen\?/);
  assert.match(read("README.fr.md"), /Mais sait-elle ce qui se passe de l'autre côté de l'écran \?/);
});

test("the shipping example keeps the difference between sending and arriving, and says it is invented", () => {
  assert.match(read("README.md"), /Ships within 48 hours[\s\S]*Will I have it by Saturday[\s\S]*when the parcel leaves[\s\S]*when it arrives[\s\S]*invented/);
  assert.match(read("README.fr.md"), /Expédition sous 48 h[\s\S]*avant samedi[\s\S]*quand le colis part[\s\S]*quand il arrive[\s\S]*inventée/);
});

test("the three modest knowledge sections and the three levels of verification are in both READMEs", () => {
  assert.match(read("README.md"), /### 🧠 A few fundamentals of user psychology[\s\S]*### 🧭 A few fundamentals of user experience[\s\S]*### ✍️ A few fundamentals of copywriting/);
  assert.match(read("README.fr.md"), /### 🧠 Quelques bases en psychologie utilisateur[\s\S]*### 🧭 Quelques bases en expérience utilisateur[\s\S]*### ✍️ Quelques bases en copywriting/);
  assert.match(read("README.md"), /\| Compliance \|[\s\S]*\| Quality \|[\s\S]*\| Real effect \|/);
  assert.match(read("README.fr.md"), /\| Conformité \|[\s\S]*\| Qualité \|[\s\S]*\| Effet réel \|/);
});

test("the usage section answers the five questions in both languages", () => {
  for (const name of Object.values(READMES)) {
    const usage = headings(read(name)).filter((h) => h.level === 3);
    assert.ok(usage.length >= 7, `${name}: ${usage.map((h) => h.title).join(" | ")}`);
  }
  for (const client of ["Claude Code", "Claude", "ChatGPT", "Codex"]) for (const name of Object.values(READMES)) assert.match(read(name), new RegExp(`\\| ${client} \\|`), `${name}: ${client}`);
});

test("the CycleCare demonstration moved with its marker and says it is invented", () => {
  const text = read("docs/examples/cyclecare.md");
  assert.match(text, /<!-- demo -->[\s\S]*egometer[\s\S]*<!-- \/demo -->/);
  assert.match(text, /\*\*invented\*\*/);
});

// ---- Numbers are counted, not typed --------------------------------------------------------------------------------

test("the inventory is counted from the source tree, by an independent walk too", () => {
  const f = facts(ROOT);
  const result = validateSkills(join(ROOT, "skills"));
  assert.equal(f.skills, result.skills.length);
  assert.equal(f.cards, result.cards, "the same cards as the checker's own count");
  const catalogCards = result.catalog.filter((c) => /\/(techniques|who)\//.test(c.path) || c.path.endsWith("psychology/emotions.md")).length;
  assert.ok(catalogCards <= f.cards, "cards are sections of card files only");
  const allMd = spawnSync("sh", ["-c", `find skills -path '*/knowledges/*' -name '*.md' | wc -l`], { cwd: ROOT, encoding: "utf8" });
  assert.equal(f.knowledgeFiles, Number(allMd.stdout.trim()));
  const mjs = spawnSync("sh", ["-c", `find skills -path '*/scripts/*' -name '*.mjs' | wc -l`], { cwd: ROOT, encoding: "utf8" });
  assert.equal(f.scripts, Number(mjs.stdout.trim()));
  assert.ok(f.examples >= 4 * f.cards, "every card carries at least two examples and two counterexamples");
  for (const [lang, name] of Object.entries(READMES)) assert.ok(read(name).includes(inventoryBlock(lang, f)), name);
});

test("a heading, a code fence or an example title is not counted as a card", () => {
  withCopy((dir) => {
    const before = facts(dir);
    const probe = join(dir, "skills/zedkit-ux/knowledges/techniques/control.md");
    writeFileSync(probe, `${read("skills/zedkit-ux/knowledges/techniques/control.md", dir)}\n\`\`\`markdown\n## Not a card\n- ❌ one\n- ✅ two\n\`\`\`\n`);
    assert.deepEqual(facts(dir), before);
  });
});

test("refreshing is idempotent, and the plain check never rewrites a file", () => {
  withCopy((dir) => {
    const files = ["README.md", "README.fr.md", "docs/examples/cyclecare.md"];
    const snapshot = () => files.map((f) => read(f, dir));
    const before = snapshot();
    assert.equal(check(dir).code, 0);
    assert.deepEqual(snapshot(), before);
    assert.equal(check(dir, "--write").code, 0);
    assert.deepEqual(snapshot(), before, "already current: nothing changes");
    edit(dir, "README.md", (t) => t.replace(/\d+ knowledge files/, "1 knowledge files"));
    const stale = snapshot();
    const r = check(dir);
    assert.equal(r.code, 1);
    assert.match(r.out, /README\.md: stale counts, run node scripts\/check\.mjs --write/);
    assert.deepEqual(snapshot(), stale, "CI mode reports and does not rewrite");
    assert.equal(check(dir, "--write").code, 0);
    assert.deepEqual(snapshot(), before);
    assert.equal(check(dir, "--write").code, 0);
    assert.deepEqual(snapshot(), before, "a second refresh changes nothing");
  });
});

test("withInventory keeps what is written outside the markers", () => {
  const f = facts(ROOT);
  const text = `intro\n<!-- zedkit:inventory:start -->\nold\n<!-- zedkit:inventory:end -->\noutro\n`;
  const next = withInventory(text, "en", f);
  assert.ok(next.startsWith("intro\n") && next.endsWith("\noutro\n"));
  assert.ok(next.includes(inventoryBlock("en", f)));
  assert.equal(withInventory(next, "en", f), next);
  assert.equal(withInventory("no markers", "en", f), null);
});

// ---- Each kind of drift is refused, by name ------------------------------------------------------------------------

const DRIFT = [
  ["a new card, so the inventory is stale", (d) => appendCard(d), /README\.md: stale counts/],
  ["a knowledge file removed from the tree", (d) => rmSync(join(d, "skills/zedkit-www/knowledges/justifications.md")), /justifications\.md|stale counts/],
  ["a language link that no longer points at the other README", (d) => edit(d, "README.md", (t) => t.replace("[Français](README.fr.md)", "[Français](README.xx.md)")), /broken link README\.xx\.md|language navigation/],
  ["a French README that forgets the link back", (d) => edit(d, "README.fr.md", (t) => t.replace("[English](README.md) · ", "")), /README\.fr\.md: the language navigation near the top must link README\.md/],
  ["an install command that was renamed", (d) => edit(d, "README.md", (t) => t.replaceAll("--target codex", "--to codex")), /the install command "--target codex" is missing/],
  ["a skill link that disappeared", (d) => edit(d, "README.fr.md", (t) => t.replace("(skills/zedkit-find/SKILL.md)", "(skills/zedkit-gone/SKILL.md)")), /zedkit-find is not listed|broken link skills\/zedkit-gone/],
  ["a broken anchor with a French accent", (d) => edit(d, "README.fr.md", (t) => t.replace("](#ce-que-zedkit-ne-sait-pas)", "](#ce-que-zedkit-ne-sait-pas-vraiment)")), /no heading for anchor #ce-que-zedkit-ne-sait-pas-vraiment/],
  ["a section added by mistake", (d) => edit(d, "README.md", (t) => t.replace("## Contributing", "## Philosophy\n\nWords.\n\n## Contributing")), /the sections must be, in order|philosophy/],
  ["a duplicated section", (d) => edit(d, "README.md", (t) => t + "\n### Getting started\n\nAgain.\n"), /appears twice/],
  ["a doc nobody links", (d) => writeFileSync(join(d, "docs/orphan.md"), "# Orphan\n"), /docs\/orphan\.md is not linked/],
  ["a signature at the bottom", (d) => edit(d, "README.md", (t) => t + "\nBuilt by Romain Piveteau.\n"), /no signature/],
  ["a team that does not exist", (d) => edit(d, "README.md", (t) => t.replace("I have no idea.", "We have no idea.")), /never "we" or "nous"/],
  ["a README that no longer links what the other links", (d) => edit(d, "README.fr.md", (t) => t.replaceAll("(docs/evaluation.md)", "(docs/tools.md)")), /does not link docs\/evaluation\.md|does not link/],
  ["a tagline that was reworded in one README only", (d) => edit(d, "README.md", (t) => t.replace(TAGLINE.en, "Make your AI persuasive.")), /the tagline differs/],
  ["a Claude description that was reworded alone", (d) => edit(d, ".claude-plugin/plugin.json", (t) => t.replace("Open source.", "Open source and free.")), /plugin\.json: description differs from scripts\/lib\/positioning\.mjs/],
  ["a Cursor plugin description that was reworded alone", (d) => edit(d, ".cursor-plugin/plugin.json", (t) => t.replace("Open source.", "Open source and free.")), /\.cursor-plugin\/plugin\.json: description differs from scripts\/lib\/positioning\.mjs/],
  ["Cursor dropped from a README install table", (d) => edit(d, "README.fr.md", (t) => t.replaceAll("--target cursor", "--target cur")), /the install command "--target cursor" is missing/],
  ["a marketplace description that was reworded alone", (d) => edit(d, ".claude-plugin/marketplace.json", (t) => t.replaceAll(SHORT.en, "A toolkit.")), /marketplace\.json: .*description differs/],
  ["ChatGPT starter prompts that went technical again", (d) => edit(d, "distribution/chatgpt/plugin.json", (t) => t.replace(PROMPTS.en[0], "Run the OODA loop.")), /defaultPrompt differs/],
  ["ChatGPT keywords that drifted", (d) => edit(d, "distribution/chatgpt/plugin.json", (t) => t.replace('"ai-skills"', '"seo"')), /keywords differs/],
  ["a version that moved in one manifest only", (d) => edit(d, "distribution/chatgpt/plugin.json", (t) => t.replace(/"version": "[^"]+"/, '"version": "9.9.9"')), /version 9\.9\.9 is not VERSION/],
];
function appendCard(dir) {
  const path = join(dir, "skills/zedkit-ux/knowledges/techniques/control.md");
  writeFileSync(path, `${read("skills/zedkit-ux/knowledges/techniques/control.md", dir)}\n## Probe card\nOne sentence.\n\n- ❌ a\n- ✅ b\n- ❌ c\n- ✅ d\n\n**Use it when** x. **Not when** y.\n`);
}
for (const [name, mutate, expected] of DRIFT) {
  test(`the check refuses ${name}`, () => {
    withCopy((dir) => {
      mutate(dir);
      const r = check(dir);
      assert.equal(r.code, 1, r.out);
      assert.match(r.out, expected);
    });
  });
}

test("the install page is refused when its wording drifts from the READMEs", () => {
  withCopy((dir) => {
    edit(dir, "scripts/lib/positioning.mjs", (t) => t.replace(`en: "${TAGLINE.en}"`, 'en: "Another line."'));
    const r = check(dir);
    assert.equal(r.code, 1);
    assert.match(r.out, /README\.md: the tagline differs/);
  });
});

test("anchors keep their accents, as GitHub does", () => {
  const text = "# T\n\n## Ce que ZedKit ne sait pas\n\n## Épilogue : été\n\n## Pourquoi ZedKit ?\n\n[a](#ce-que-zedkit-ne-sait-pas) [b](#épilogue--été) [c](#pourquoi-zedkit-)\n";
  const anchors = new Set(headings(text).map((h) => h.anchor));
  for (const l of links(text)) assert.ok(anchors.has(l.hash), l.target);
  assert.equal(slug("Pourquoi ZedKit ?"), "pourquoi-zedkit-");
});

// ---- The commands the documents tell people to run -----------------------------------------------------------------

test("every command in the READMEs and in docs/tools.md runs", () => {
  const home = mkdtempSync(join(tmpdir(), "zedkit-home-"));
  const draft = join(home, "draft.md");
  writeFileSync(draft, "# Your brakes, quiet by tonight\n\nYou know that squeal at every red light. Drop your bike at 8.\n");
  try {
    const seen = [];
    for (const rel of ["README.md", "README.fr.md", "docs/tools.md"]) {
      for (const l of lines(read(rel))) {
        if (!l.code || !/^node (zedkit\/)?(scripts|skills)\//.test(l.raw)) continue;
        let line = l.raw.replace(/\s+#.*$/, "").replace(/^node zedkit\//, "node ");
        if (line.includes("<")) continue; // a placeholder for something only the reader has
        if (/scripts\/install\.mjs/.test(line) && !line.includes("--dry-run")) line += " --dry-run";
        line = line.replace("draft.md", draft).replace(/^node /, `${JSON.stringify(process.execPath)} `);
        const r = spawnSync("sh", ["-c", line], { cwd: ROOT, encoding: "utf8", env: { ...process.env, HOME: home } });
        assert.equal(r.status, 0, `${rel}: ${l.raw}\n${r.stdout}${r.stderr}`);
        seen.push(l.raw);
      }
    }
    for (const needle of ["install.mjs --target codex", "find.mjs search", "measure.mjs", "ab-verdict.mjs", "check-review.mjs", "install.mjs --only"]) assert.ok(seen.some((s) => s.includes(needle)), `no tested command for ${needle}`);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
  assert.ok(!existsSync(join(home, ".agents")), "the dry runs wrote nothing");
});

test("the packaged tools are the ones the READMEs name, and the docs are all linked", () => {
  for (const name of Object.values(READMES)) {
    const text = read(name);
    for (const tool of ["measure.mjs", "analyse.mjs", "find.mjs", "ab-verdict.mjs", "check-review.mjs"]) assert.ok(text.includes(tool), `${name}: ${tool}`);
  }
  assert.ok(docFiles(ROOT).length >= 5);
});

test("the public descriptions stay inside what the formats allow", () => {
  assert.ok(SHORT.en.length <= 80 && SHORT.fr.length <= 80);
  assert.ok(KEYWORDS.length <= 8 && KEYWORDS.every((k) => /^[a-z0-9-]+$/.test(k)));
  assert.equal(PROMPTS.en.length, 3);
  assert.equal(PROMPTS.fr.length, 3);
  assert.ok(LONG.en.length < 400 && LONG.fr.length < 400);
});
