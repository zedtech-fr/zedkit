// Run with: node --test scripts/test-metadata.mjs
// One skill identity, read the same way everywhere: the structural check, the strict YAML check, the packages, an
// extracted install and the runtime lookup of zedkit-find. Everything runs on temporary copies; no tracked file is touched.
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { declaredName, discover } from "../skills/zedkit-find/scripts/find.mjs";
import { parseFrontMatter } from "./lib/frontmatter.mjs";
import { runNode } from "./lib/proc.mjs";
import { loadYaml, strictFront, validateStrict } from "./lib/strict-skills.mjs";
import { validateSkills } from "./lib/skills.mjs";
import { readZip } from "./lib/zip.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const V = readFileSync(join(ROOT, "VERSION"), "utf8").trim(); // the packages are named after it
const YAML = await loadYaml();
const NAMES = ["zedkit-copy", "zedkit-find", "zedkit-oodal", "zedkit-ux", "zedkit-www"];
const temp = (label) => mkdtempSync(join(tmpdir(), `zedkit-${label}-`));
const nameLine = /^name: .*$/m;

/** A repository copy, with the strict check's dependency linked in, to build and validate from. */
function copyRepo() {
  const dir = temp("meta");
  cpSync(ROOT, dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(p.slice(ROOT.length)) });
  symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
  return dir;
}

/** Rewrite the name line of every skill in `skillsDir` with `form(name)`. */
function declareNames(skillsDir, form, eol = "\n") {
  for (const name of NAMES) {
    const path = join(skillsDir, name, "SKILL.md");
    let text = readFileSync(path, "utf8").replace(nameLine, `name: ${form(name)}`);
    if (eol !== "\n") text = text.replace(/\n/g, eol);
    writeFileSync(path, text);
  }
}

const FORMS = [
  ["plain", (n) => n, "\n"],
  ["double-quoted", (n) => `"${n}"`, "\n"],
  ["single-quoted", (n) => `'${n}'`, "\n"],
  ["double-quoted with a trailing comment", (n) => `"${n}"  # the folder name`, "\n"],
  ["plain, CRLF", (n) => n, "\r\n"],
  ["double-quoted, CRLF", (n) => `"${n}"`, "\r\n"],
  ["single-quoted, CRLF", (n) => `'${n}'`, "\r\n"],
];

const run = (find, args, cwd) => {
  const r = runNode(find, args, { cwd });
  assert.equal(r.code, 0, r.out);
  return { ...JSON.parse(r.stdout), stderr: r.diagnostics };
};
const QUERIES = [
  ["empty state", "zedkit-ux"],
  ["first line of a text", "zedkit-copy"],
  ["choose a technique with a reason", "zedkit-www"],
  ["tests pass but the goal is not met", "zedkit-oodal"],
  ["search relevance French and English", "zedkit-find"],
];
/** What a lookup shows, without anything that depends on a path. */
const shape = (out) => ({ owners: out.scope.owners, hits: out.results.map((r) => r.id) });

// ---- The defect that was found: valid on every check, invisible at runtime --------------------------------------

test("a valid quoted name passes every check and the lookup still finds the skill", () => {
  const root = copyRepo();
  try {
    declareNames(join(root, "skills"), (n) => `"${n}"`);
    assert.deepEqual(validateSkills(join(root, "skills")).errors, [], "the structural check");
    assert.deepEqual(validateStrict(YAML, { root }).errors, [], "the strict YAML check");
    const out = run(join(root, "skills/zedkit-find/scripts/find.mjs"), ["search", "--query", "empty state", "--owner", "zedkit-ux", "--json"], root);
    assert.deepEqual(out.scope.owners, NAMES, "every skill is discovered");
    assert.equal(out.stderr.trim(), "", "no warning");
    assert.ok(out.results.length, "and the knowledge of zedkit-ux is found");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ---- One contract, three readers --------------------------------------------------------------------------------

const head = (nameLines, extra = "") => `---\n${nameLines}\ndescription: A short description.\n${extra}---\n\n# Body\n`;
const CASES = [
  // [label, text, the name every reader must see, or null when every reader must refuse]
  ["plain", head("name: zedkit-ux"), "zedkit-ux"],
  ["double-quoted", head('name: "zedkit-ux"'), "zedkit-ux"],
  ["single-quoted", head("name: 'zedkit-ux'"), "zedkit-ux"],
  ["quoted with a trailing comment", head('name: "zedkit-ux"   # note'), "zedkit-ux"],
  ["extra spaces after the colon", head("name:   zedkit-ux   "), "zedkit-ux"],
  ["CRLF", head("name: zedkit-ux").replace(/\n/g, "\r\n"), "zedkit-ux"],
  ["CRLF, double-quoted", head('name: "zedkit-ux"').replace(/\n/g, "\r\n"), "zedkit-ux"],
  ["a comment glued to the closing quote", head('name: "zedkit-ux"# note'), null],
  ["escaped quote kept in a quoted name", head('name: "zedkit-\\"ux"'), 'zedkit-"ux'],
  ["a doubled single quote in a single-quoted name", head("name: 'zedkit-''ux'"), "zedkit-'ux"],
  ["a different valid name", head("name: zedkit-www"), "zedkit-www"],
  ["no name at all", "---\ndescription: A short description.\n---\n", null],
  ["an empty name", head("name:"), null],
  ["an empty quoted name", head('name: ""'), null],
  ["a name declared twice", head("name: zedkit-ux\nname: zedkit-ux"), null],
  ["a name declared twice, in two forms", head('name: zedkit-ux\nname: "zedkit-ux"'), null],
  ["an unclosed double quote", head('name: "zedkit-ux'), null],
  ["an unclosed single quote", head("name: 'zedkit-ux"), null],
  ["text after the closing quote", head('name: "zedkit-ux" more'), null],
  ["a quote that does not match the other end", head("name: \"zedkit-ux'"), null],
  ["no opening delimiter", "name: zedkit-ux\ndescription: A short description.\n---\n", null],
  ["no closing delimiter", "---\nname: zedkit-ux\ndescription: A short description.\n\n# Body\n", null],
  ["a delimiter that is not a whole line", "--- \nname: zedkit-ux\ndescription: A short description.\n---\n", null],
  ["a name that is not text", head("name: 123"), null],
  ["a name with a colon and a space", head("name: zedkit-ux: x"), null],
  ["an indented name", head("  name: zedkit-ux"), null],
  ["a name hidden in a block", head("metadata:\n  name: zedkit-ux"), null],
];

test("the structural check, the strict check and the runtime lookup read a name the same way", () => {
  for (const [label, text, expected] of CASES) {
    const light = parseFrontMatter(text);
    const lightName = light.errors.length ? null : (light.meta.name ?? null);
    assert.equal(lightName, expected, `${label}: the structural reader`);

    // The strict parser is the authority and may accept more than the contract; it must never disagree on a name the contract accepts.
    if (expected !== null) {
      const headText = text.split(/\r?\n/).slice(1, text.split(/\r?\n/).indexOf("---", 1)).join("\n");
      assert.equal(YAML.parse(headText, { uniqueKeys: true }).name, expected, `${label}: the strict parser`);
    }
  }
});

test("generated spellings of a name: the two lightweight readers agree exactly, and the strict parser agrees with whatever they accept", () => {
  const gaps = [" ", "  ", "\t", ""];
  const values = ["zedkit-ux", '"zedkit-ux"', "'zedkit-ux'", '"zedkit-\\"ux"', "'zedkit-''ux'", '"zedkit-ux', "'zedkit-ux", '"zedkit-ux\\q"', '""', "''", "zedkit-ux: x", "zedkit-ux #c", "[zedkit-ux]", "&zedkit-ux", "!!str zedkit-ux", "true", "007", "|", ">", "~", ""];
  const tails = ["", " ", "  # c", "# c", " x", ":", " '", ' "'];
  const eols = ["\n", "\r\n"];
  let n = 0;
  let accepted = 0;
  for (const gap of gaps) for (const value of values) for (const tail of tails) for (const eol of eols) {
    const text = `---${eol}name:${gap}${value}${tail}${eol}description: A short description.${eol}---${eol}`;
    const light = parseFrontMatter(text);
    const lightName = light.errors.length ? null : (light.meta.name ?? null);
    const found = declaredName(text).name ?? null;
    assert.equal(found, lightName, `the runtime and the structural reader disagree on ${JSON.stringify(text.split(/\r?\n/)[1])}`);
    n += 1;
    if (lightName === null) continue;
    accepted += 1;
    const headText = text.split(/\r?\n/).slice(1, 3).join("\n");
    let strictName = null;
    try {
      strictName = YAML.parse(headText, { uniqueKeys: true, strict: true, version: "1.2" })?.name ?? null;
    } catch {
      strictName = null;
    }
    assert.equal(strictName, lightName, `the strict parser reads ${JSON.stringify(text.split(/\r?\n/)[1])} differently`);
  }
  assert.ok(n > 1000 && accepted > 50, `${n} spellings, ${accepted} accepted: the table lost its coverage`);
});

test("the runtime lookup discovers a skill exactly when the contract accepts its name, and names why when it does not", () => {
  const dir = temp("lookup");
  try {
    for (const [label, text, expected] of CASES) {
      const root = join(dir, label.replace(/[^a-z0-9]+/gi, "-"));
      const name = expected && /^zedkit-[a-z]+$/.test(expected) ? expected : "zedkit-ux";
      mkdirSync(join(root, name), { recursive: true });
      writeFileSync(join(root, name, "SKILL.md"), text);
      const { owners, warnings } = discover(root);
      if (expected === name) assert.ok(owners.has(name), `${label}: not discovered (${warnings})`);
      else {
        assert.ok(!owners.has(name), `${label}: discovered although the identity is invalid or differs from the folder`);
        assert.equal(warnings.length, 1, `${label}: ${warnings}`);
        assert.match(warnings[0], new RegExp(`^${name}: `), label);
      }
    }
    // The folder and the declared identity must agree.
    const root = join(dir, "mismatch");
    mkdirSync(join(root, "zedkit-ux"), { recursive: true });
    writeFileSync(join(root, "zedkit-ux/SKILL.md"), head('name: "zedkit-www"'));
    const found = discover(root);
    assert.equal(found.owners.size, 0);
    assert.match(found.warnings[0], /declares "zedkit-www"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---- Source, packages, extracted install, runtime ----------------------------------------------------------------

for (const [label, form, eol] of FORMS) {
  test(`${label}: validated, built, extracted and looked up, with the same discovery as the original`, () => {
    const root = copyRepo();
    const out = temp("extract");
    try {
      const baseline = {};
      const originalFind = join(ROOT, "skills/zedkit-find/scripts/find.mjs");
      for (const [q, owner] of QUERIES) baseline[q] = shape(run(originalFind, ["search", "--query", q, "--owner", owner, "--json"], ROOT));

      declareNames(join(root, "skills"), form, eol);
      assert.deepEqual(validateSkills(join(root, "skills")).errors, [], "structural");
      assert.deepEqual(validateStrict(YAML, { root }).errors, [], "strict");
      const dist = join(root, "dist");
      const built = runNode(join(root, "scripts/build-plugins.mjs"), ["--out", dist]);
      assert.equal(built.code, 0, built.out);
      const checked = runNode(join(root, "scripts/validate-skills-yaml.mjs"), ["--dist", dist, "--require-dist"]);
      assert.equal(checked.code, 0, checked.out);

      for (const [pkg, prefix] of [[`ZedKit-Skills-${V}.zip`, ""], [`ZedKit-Claude-${V}.zip`, "skills/"], [`ZedKit-ChatGPT-${V}.zip`, "skills/"]]) {
        const target = join(out, pkg.replace(/\W/g, "-"));
        for (const e of readZip(readFileSync(join(dist, pkg)))) {
          if (!e.name.startsWith(prefix) || e.name === prefix) continue;
          const path = join(target, e.name.slice(prefix.length));
          mkdirSync(dirname(path), { recursive: true });
          writeFileSync(path, e.data);
        }
        assert.deepEqual(validateSkills(target).errors, [], `${pkg}: extracted, structural`);
        // The extracted skills run alone: no repository, no node_modules, another working folder.
        const lone = temp("cwd");
        try {
          const find = join(target, "zedkit-find/scripts/find.mjs");
          for (const [q, owner] of QUERIES) {
            const result = run(find, ["search", "--query", q, "--owner", owner, "--json"], lone);
            assert.equal(result.stderr.trim(), "", `${pkg}: warning for "${q}"`);
            assert.deepEqual(shape(result).owners, NAMES, `${pkg}: owners`);
            assert.deepEqual(shape(result), baseline[q], `${pkg}: "${q}" discovers something else than the original form`);
            const shown = run(find, ["show", "--id", result.results[0].id, "--json"], lone);
            assert.equal(shown.status, "ok", `${pkg}: the knowledge can be read`);
            assert.equal(shown.id, result.results[0].id);
            assert.ok(JSON.stringify(shown).length > 200);
          }
        } finally {
          rmSync(lone, { recursive: true, force: true });
        }
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
      rmSync(out, { recursive: true, force: true });
    }
  });
}

test("partial installs discover what is there; malformed identities are skipped by name, never repaired", () => {
  const dir = temp("partial");
  try {
    const keep = (names, to) => {
      for (const n of names) cpSync(join(ROOT, "skills", n), join(to, n), { recursive: true });
    };
    // Only two skills installed, one quoted.
    const two = join(dir, "two");
    keep(["zedkit-find", "zedkit-ux"], two);
    writeFileSync(join(two, "zedkit-ux/SKILL.md"), readFileSync(join(two, "zedkit-ux/SKILL.md"), "utf8").replace(nameLine, 'name: "zedkit-ux"'));
    const a = run(join(two, "zedkit-find/scripts/find.mjs"), ["search", "--query", "empty state", "--json"], dir);
    assert.deepEqual(a.scope.owners, ["zedkit-find", "zedkit-ux"]);
    assert.ok(a.results.length);

    for (const [label, replace] of [
      ["empty", "name:"],
      ["an unclosed quote", 'name: "zedkit-ux'],
      ["declared twice", "name: zedkit-ux\nname: zedkit-ux"],
      ["another skill's name", "name: zedkit-www"],
    ]) {
      const bad = join(dir, `bad-${label.replace(/\W/g, "")}`);
      keep(["zedkit-find", "zedkit-ux", "zedkit-www"], bad);
      writeFileSync(join(bad, "zedkit-ux/SKILL.md"), readFileSync(join(bad, "zedkit-ux/SKILL.md"), "utf8").replace(nameLine, replace));
      const r = runNode(join(bad, "zedkit-find/scripts/find.mjs"), ["search", "--query", "empty state", "--json"], { cwd: dir });
      assert.equal(r.code, 0, r.out);
      const out = JSON.parse(r.stdout);
      assert.deepEqual(out.scope.owners, ["zedkit-find", "zedkit-www"], `${label}: the broken skill is not listed`);
      assert.match(r.diagnostics, /zedkit-ux: SKILL\.md does not name this folder/, `${label}: the reason is shown`);
      // Nothing was repaired: the same folder still holds the invalid text.
      assert.ok(!existsSync(join(bad, "zedkit-ux/name")));
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the runtime lookup reads no development dependency and imports nothing from the repository", () => {
  const text = readFileSync(join(ROOT, "skills/zedkit-find/scripts/find.mjs"), "utf8");
  const imports = [...text.matchAll(/(?:from|import\()\s*["']([^"']+)["']/g)].map((m) => m[1]);
  for (const target of imports) assert.match(target, /^node:/, `${target}: the shipped script may only import Node's own modules`);
  assert.ok(!/yaml/i.test(imports.join(" ")));
  assert.ok(readdirSync(join(ROOT, "skills/zedkit-find/scripts")).every((f) => f === "find.mjs"));
});
