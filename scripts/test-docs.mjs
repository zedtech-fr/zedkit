// Run with: node --test scripts/test-docs.mjs
// What is checked about the documents: local links and anchors resolve, and the generated counts are counted from the files.
// Wording, headings, order and examples are not tested: they belong to whoever edits the documents.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { linkErrors, withInventory } from "./lib/docs.mjs";
import { facts, inventoryBlock } from "./lib/facts.mjs";
import { runNode } from "./lib/proc.mjs";
import { repoCopy } from "./lib/repo-copy.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const temp = () => mkdtempSync(join(tmpdir(), "zedkit-docs-"));

test("every local link and anchor of the public documents resolves", () => {
  assert.deepEqual(linkErrors(ROOT), []);
});

test("a broken file link and a broken anchor are named, and an edited heading or an external link are not a problem", () => {
  const dir = temp();
  try {
    mkdirSync(join(dir, "docs"));
    writeFileSync(join(dir, "docs/a.md"), "# Title\n\n## A new name\n");
    writeFileSync(join(dir, "README.md"), "[ok](docs/a.md#a-new-name) [gone](docs/b.md) [old](docs/a.md#old-name) [web](https://example.com/x#y)\n");
    const errors = linkErrors(dir);
    assert.equal(errors.length, 2, errors.join("\n"));
    assert.match(errors[0], /README\.md:1: broken link docs\/b\.md/);
    assert.match(errors[1], /no heading for anchor #old-name/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// A small tree with known counts: 1 skill, 3 knowledge files, 2 cards (one in a family under techniques/, one in a marked file),
// a heading and an example inside a code fence that must not count, and one script.
function fixture(dir) {
  const skill = join(dir, "skills/zedkit-demo");
  for (const d of ["knowledges/techniques", "knowledges/references", "scripts"]) mkdirSync(join(skill, d), { recursive: true });
  writeFileSync(join(skill, "SKILL.md"), "---\nname: zedkit-demo\ndescription: Demo.\n---\n");
  const card = (title) => `## ${title}\n\nOne sentence.\n\n- ❌ a\n- ❌ b\n- ✅ c\n- ✅ d\n\n**Use it when** x. **Not when** y.\n`;
  writeFileSync(join(skill, "knowledges/techniques/one.md"), `# One\n\n${card("First")}\n\`\`\`md\n## Not a card\n- ❌ no\n\`\`\`\n`);
  writeFileSync(join(skill, "knowledges/references/two.md"), `# Two\n\n<!-- cards -->\n\n${card("Second")}`);
  writeFileSync(join(skill, "knowledges/references/plain.md"), "# Plain\n\n## A section\n\n- ❌ not counted, not a card file\n");
  writeFileSync(join(skill, "scripts/tool.mjs"), "");
}

test("the counts come from the files: cards, examples, knowledge files, scripts; fenced samples do not count", () => {
  const dir = temp();
  try {
    fixture(dir);
    assert.deepEqual(facts(dir), { skills: 1, knowledgeFiles: 3, cards: 2, examples: 8, scripts: 1 });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("withInventory replaces only what sits between the markers", () => {
  const f = { skills: 1, knowledgeFiles: 2, cards: 3, examples: 4, scripts: 5 };
  const text = "intro\n<!-- zedkit:inventory:start -->\nold\n<!-- zedkit:inventory:end -->\noutro\n";
  const next = withInventory(text, "en", f);
  assert.ok(next.startsWith("intro\n") && next.endsWith("\noutro\n") && next.includes(inventoryBlock("en", f)));
  assert.equal(withInventory("no markers", "en", f), null);
});

test("stale counts are a warning, the plain check rewrites nothing, and --write refreshes them", () => {
  const dir = repoCopy("docs");
  try {
    const readme = join(dir, "README.md");
    const current = readFileSync(readme, "utf8");
    const stale = current.replace(/\d+ knowledge files/, "1 knowledge files");
    assert.notEqual(stale, current);
    writeFileSync(readme, stale);
    const plain = runNode(join(dir, "scripts/check.mjs"));
    assert.equal(plain.code, 0, plain.out);
    assert.match(plain.out, /warning: README\.md: stale counts/);
    assert.equal(readFileSync(readme, "utf8"), stale);
    assert.equal(runNode(join(dir, "scripts/check.mjs"), ["--write"]).code, 0);
    assert.equal(readFileSync(readme, "utf8"), current);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
