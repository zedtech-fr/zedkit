// Run with: node --test scripts/test-dist.mjs
// Installation and distribution: the packages, the marketplace, the installer, the install page and the release
// workflow, each tried in a clean temporary environment. Nothing here touches the real home folder.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildAll, consistency, sumFileFor, sumsFor, versionOf } from "./lib/dist.mjs";
import { commands, DOCS, render } from "./lib/site.mjs";
import { parseFrontMatter } from "./lib/frontmatter.mjs";
import { validateSkills } from "./lib/skills.mjs";
import { createZip, readZip, sha256 } from "./lib/zip.mjs";
import { walk } from "./lib/inventory.mjs";
import { validate } from "./lib/schema.mjs";
import { runNode } from "./lib/proc.mjs";
import { INSTALL_DOC_COMMANDS, README_COMMANDS } from "./lib/docs.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const NODE = process.execPath;
const V = versionOf(ROOT);
const SKILL_NAMES = ["zedkit-copy", "zedkit-find", "zedkit-oodal", "zedkit-ux", "zedkit-www"];
const built = buildAll(ROOT);
const pkg = (key) => built.find((b) => b.fileName.includes(key));
const sandbox = () => {
  const dir = mkdtempSync(join(tmpdir(), "zedkit-dist-"));
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
};
const run = (script, args, opts = {}) => {
  const r = runNode(script, args, opts);
  return { code: r.code, out: r.out };
};
const extract = (zip, to) => {
  for (const e of readZip(zip)) {
    const path = join(to, e.name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, e.data);
  }
};
const has = (cmd, args = ["--version"]) => spawnSync(cmd, args, { encoding: "utf8" }).status === 0;

// ---- Version and manifests ---------------------------------------------------------------------------------------

test("one VERSION drives the manifests, the marketplace and the package names", () => {
  assert.deepEqual(consistency(ROOT), []);
  assert.match(V, /^\d+\.\d+\.\d+$/);
  for (const b of built) assert.ok(b.fileName.includes(V), b.fileName);
});

test("a manifest that drifts from VERSION is caught", () => {
  const s = sandbox();
  try {
    cpSync(ROOT, s.dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(p.slice(ROOT.length)) });
    writeFileSync(join(s.dir, "VERSION"), "9.9.9\n");
    const errors = consistency(s.dir);
    assert.ok(errors.some((e) => e.includes(".claude-plugin/plugin.json: version")));
    assert.ok(errors.some((e) => e.includes("distribution/chatgpt/plugin.json: version")));
    assert.ok(errors.some((e) => e.includes("marketplace.json: metadata.version")));
    assert.equal(run(join(s.dir, "scripts/check.mjs"), []).code, 1);
  } finally {
    s.done();
  }
});

// ---- The packages ------------------------------------------------------------------------------------------------

test("the build is deterministic: same bytes twice, and the sums match the files", () => {
  const again = buildAll(ROOT);
  assert.equal(sumsFor(built), sumsFor(again));
  for (const [i, b] of built.entries()) assert.ok(b.zip.equals(again[i].zip));
  for (const line of sumsFor(built).trim().split("\n")) {
    const [sum, name] = line.split(/\s+/);
    assert.equal(sum, sha256(built.find((b) => b.fileName === name).zip), name);
  }
  const s = sandbox();
  try {
    const r = run(join(ROOT, "scripts/build-plugins.mjs"), ["--out", s.dir]);
    assert.equal(r.code, 0, r.out);
    assert.equal(readFileSync(join(s.dir, "SHA256SUMS"), "utf8"), sumsFor(built));
    for (const b of built) {
      assert.ok(readFileSync(join(s.dir, b.fileName)).equals(b.zip));
      assert.equal(readFileSync(join(s.dir, `${b.fileName}.sha256`), "utf8"), sumFileFor(b), "the per-package sum is the line of SHA256SUMS");
      assert.ok(sumsFor(built).includes(sumFileFor(b)));
    }
    assert.deepEqual(readdirSync(s.dir).sort(), [...built.map((b) => b.fileName), ...built.map((b) => `${b.fileName}.sha256`), "SHA256SUMS"].sort());
  } finally {
    s.done();
  }
});

test("each package holds what it should and nothing else", () => {
  const files = (b) => readZip(b.zip).map((e) => e.name);
  const claude = files(pkg("Claude"));
  const chatgpt = files(pkg("ChatGPT"));
  const skills = files(pkg("Skills"));
  const strip = (list, prefix) => list.filter((n) => !n.startsWith(prefix));
  assert.deepEqual(strip(claude, "skills/"), [".claude-plugin/plugin.json", "LICENSE"]);
  assert.deepEqual(strip(chatgpt, "skills/"), ["LICENSE", "assets/zedtech.svg", "plugin.json"]);
  assert.deepEqual([...new Set(skills.map((n) => n.split("/")[0]))].sort(), ["ZEDKIT-LICENSE", ...SKILL_NAMES]);
  for (const list of [claude, chatgpt]) for (const name of SKILL_NAMES) assert.ok(list.includes(`skills/${name}/SKILL.md`), name);
  for (const name of SKILL_NAMES) assert.ok(skills.includes(`${name}/SKILL.md`), name);
  assert.ok(skills.includes("zedkit-find/scripts/find.mjs"));
  for (const list of [claude, chatgpt, skills]) {
    assert.deepEqual(list, [...list].sort(), "entries are sorted");
    for (const n of list) assert.ok(!/(^|\/)(\.|\.\.)(\/|$)|\.DS_Store|__pycache__|^\/|\\/.test(n), n);
  }
});

test("a package carries the skills byte for byte, and no private or personal text", () => {
  const forbidden = [/\/Users\//, /\/home\/[a-z]/, /BEGIN [A-Z ]*PRIVATE KEY/, /gh[pous]_[A-Za-z0-9]{20}/, /chatgpt\.com\/plugins\/plugins_/, /notion\.so/i, /\.env\b/];
  for (const b of built) {
    for (const e of readZip(b.zip)) {
      const text = e.data.toString("utf8");
      for (const re of forbidden) assert.ok(!re.test(text), `${b.fileName}: ${e.name} matches ${re}`);
      const inSkills = e.name.match(/^(?:skills\/)?(zedkit-[a-z]+\/.*)$/)?.[1];
      if (inSkills) assert.ok(readFileSync(join(ROOT, "skills", inSkills)).equals(e.data), `${b.fileName}: ${e.name} differs from the repo`);
    }
  }
  const repoFiles = walk(join(ROOT, "skills")).filter((p) => !/\.DS_Store/.test(p)).length;
  assert.equal(readZip(pkg("Skills").zip).length, repoFiles + 1, "every file of skills/ plus the licence");
});

test("the packages are valid ZIP files for other tools too", () => {
  const s = sandbox();
  try {
    for (const b of built) {
      const path = join(s.dir, b.fileName);
      writeFileSync(path, b.zip);
      if (has("unzip", ["-v"])) assert.equal(spawnSync("unzip", ["-tq", path], { encoding: "utf8" }).status, 0, b.fileName);
      if (has("python3")) assert.equal(spawnSync("python3", ["-c", "import sys,zipfile;sys.exit(zipfile.ZipFile(sys.argv[1]).testzip() is not None)", path]).status, 0, b.fileName);
    }
  } finally {
    s.done();
  }
  const round = readZip(createZip([{ name: "a/é.txt", data: Buffer.from("ça"), mode: 0o755 }, { name: "empty", data: Buffer.alloc(0) }]));
  assert.deepEqual(round.map((e) => [e.name, e.data.toString(), e.mode]), [["a/é.txt", "ça", 0o755], ["empty", "", 0o644]]);
  for (const bad of ["../x", "/x", "a//b", "a\\b", ""]) assert.throws(() => createZip([{ name: bad, data: Buffer.from("x") }]), /bad entry name/);
  assert.throws(() => createZip([{ name: "a", data: Buffer.from("1") }, { name: "a", data: Buffer.from("2") }]), /duplicate/);
});

test("an unpacked package works: skills validate, find runs from elsewhere, and the manifest has the fields we check", () => {
  const s = sandbox();
  try {
    for (const key of ["ChatGPT", "Claude", "Skills"]) {
      const to = join(s.dir, key);
      extract(pkg(key).zip, to);
      const skillsDir = key === "Skills" ? to : join(to, "skills");
      assert.deepEqual(validateSkills(skillsDir).errors, [], key);
      const found = run(join(skillsDir, "zedkit-find/scripts/find.mjs"), ["search", "--query", "double click creates a duplicate", "--json"], { cwd: s.dir });
      assert.equal(found.code, 0, found.out);
      assert.equal(JSON.parse(found.out).results[0].owner, "zedkit-ux");
    }
    const manifest = JSON.parse(readFileSync(join(s.dir, "ChatGPT/plugin.json"), "utf8"));
    assert.equal(manifest.$schema, "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json");
    assert.match(manifest.name, /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/);
    assert.ok(manifest.name.length <= 64);
    for (const k of ["version", "description", "license"]) assert.equal(typeof manifest[k], "string");
    const ui = manifest.extensions["com.openai"].interface;
    assert.ok(existsSync(join(s.dir, "ChatGPT", ui.logo)) && existsSync(join(s.dir, "ChatGPT", ui.composerIcon)));
    assert.ok(ui.defaultPrompt.length >= 1 && ui.defaultPrompt.every((p) => typeof p === "string"));
    const claude = JSON.parse(readFileSync(join(s.dir, "Claude/.claude-plugin/plugin.json"), "utf8"));
    assert.equal(claude.name, "zedkit");
  } finally {
    s.done();
  }
});

// ---- Claude Code marketplace -------------------------------------------------------------------------------------

const CLAUDE = has("claude");
test("the marketplace is valid for Claude Code and installs from a clean config", { skip: CLAUDE ? false : "claude is not installed here" }, () => {
  const s = sandbox();
  try {
    const env = { ...process.env, HOME: s.dir, CLAUDE_CONFIG_DIR: join(s.dir, ".claude") };
    const sh = (...a) => spawnSync("claude", a, { encoding: "utf8", env, cwd: s.dir });
    const valid = sh("plugin", "validate", ROOT);
    assert.equal(valid.status, 0, valid.stdout + valid.stderr);
    assert.match(valid.stdout, /Validation passed/);
    assert.doesNotMatch(valid.stdout, /warning/i);
    const added = sh("plugin", "marketplace", "add", ROOT);
    assert.equal(added.status, 0, added.stdout + added.stderr);
    const installed = sh("plugin", "install", "zedkit@zedkit");
    assert.equal(installed.status, 0, installed.stdout + installed.stderr);
    const cache = join(s.dir, ".claude/plugins/cache/zedkit/zedkit", V);
    for (const name of SKILL_NAMES) assert.ok(existsSync(join(cache, "skills", name, "SKILL.md")), name);
    const found = run(join(cache, "skills/zedkit-find/scripts/find.mjs"), ["search", "--query", "commit message", "--json"], { cwd: s.dir });
    assert.equal(JSON.parse(found.out).results[0].id, "zedkit-copy:knowledges/who/machine.md#messages-that-say-why");
  } finally {
    s.done();
  }
});

// ---- The installer -----------------------------------------------------------------------------------------------

const INSTALL = join(ROOT, "scripts/install.mjs");
const install = (home, args, cwd = home) => run(INSTALL, args, { cwd, env: { ...process.env, HOME: home, USERPROFILE: home } });

test("the installer reaches each client's own folder, and a second run refuses to overwrite", () => {
  const s = sandbox();
  try {
    const first = install(s.dir, []);
    assert.equal(first.code, 0, first.out);
    for (const n of SKILL_NAMES) assert.ok(existsSync(join(s.dir, ".claude/skills", n, "SKILL.md")), n);
    assert.deepEqual(validateSkills(join(s.dir, ".claude/skills")).errors, []);
    const marker = join(s.dir, ".claude/skills/zedkit-copy/SKILL.md");
    writeFileSync(marker, `${readFileSync(marker, "utf8")}\nlocal edit\n`);
    const second = install(s.dir, []);
    assert.equal(second.code, 1);
    assert.match(second.out, /Nothing installed\. Already in .*zedkit-copy/);
    assert.match(readFileSync(marker, "utf8"), /local edit/);

    const codex = install(s.dir, ["--target", "codex"]);
    assert.equal(codex.code, 0, codex.out);
    assert.match(codex.out, /restart/i);
    assert.deepEqual(readdirSync(join(s.dir, ".agents/skills")).sort(), SKILL_NAMES);
    assert.equal(install(s.dir, ["--target", "agents"]).code, 1, "agents is codex's folder");

    const project = join(s.dir, "project");
    mkdirSync(project);
    assert.equal(install(s.dir, ["--target", "codex", "--project"], project).code, 0);
    assert.ok(existsSync(join(project, ".agents/skills/zedkit-find/scripts/find.mjs")));
    assert.equal(install(s.dir, ["--project"], project).code, 0);
    assert.ok(existsSync(join(project, ".claude/skills/zedkit-ux/SKILL.md")));

    assert.equal(install(s.dir, ["--dir", join(s.dir, "elsewhere", "skills")]).code, 0);
    assert.equal(install(s.dir, [join(s.dir, "positional")]).code, 0, "the old form, a folder as argument, still works");
    assert.ok(existsSync(join(s.dir, "positional/zedkit-oodal/SKILL.md")));
  } finally {
    s.done();
  }
});

test("the installer can take a subset, can say what it would do, and refuses bad input", () => {
  const s = sandbox();
  try {
    const dir = join(s.dir, "subset");
    assert.equal(install(s.dir, ["--dir", dir, "--only", "zedkit-copy,zedkit-find"]).code, 0);
    assert.deepEqual(readdirSync(dir).sort(), ["zedkit-copy", "zedkit-find"]);
    assert.deepEqual(validateSkills(dir, { partial: true }).errors, []);
    const found = run(join(dir, "zedkit-find/scripts/find.mjs"), ["search", "--query", "commit message", "--json"], { cwd: tmpdir() });
    assert.deepEqual(JSON.parse(found.out).scope.owners, ["zedkit-copy", "zedkit-find"]);

    const dry = join(s.dir, "dry");
    const planned = install(s.dir, ["--dir", dry, "--dry-run"]);
    assert.equal(planned.code, 0);
    assert.match(planned.out, /Would install/);
    assert.ok(!existsSync(dry), "a dry run writes nothing");
    assert.equal(install(s.dir, ["--dir", dir, "--dry-run"]).code, 1, "a dry run reports a conflict too");

    for (const args of [["--target", "nope"], ["--bogus"], ["--only", "zedkit-nope"], ["--only", ""], ["--dir"], ["--dir", dir, "--target", "codex"], ["a", "b"]]) assert.equal(install(s.dir, args).code, 2, args.join(" "));
    assert.equal(install(s.dir, ["--help"]).code, 0);
    assert.ok(!existsSync(join(s.dir, ".claude")), "nothing was written by the refused runs");
  } finally {
    s.done();
  }
});

test("a package unpacked into the Codex folder gives the same skills as the installer", () => {
  const s = sandbox();
  try {
    const viaZip = join(s.dir, "zip/.agents/skills");
    extract(pkg("Skills").zip, viaZip);
    const home = join(s.dir, "home");
    mkdirSync(home);
    assert.equal(install(home, ["--target", "codex"]).code, 0);
    const list = (d) => walk(d).map((p) => p.slice(d.length)).filter((p) => !/ZEDKIT-LICENSE/.test(p)).sort();
    assert.deepEqual(list(viaZip), list(join(home, ".agents/skills")));
  } finally {
    s.done();
  }
});

// ---- Cursor -----------------------------------------------------------------------------------------------------
// Cursor's documentation (https://cursor.com/docs/skills) lists ~/.cursor/skills and .cursor/skills, a SKILL.md per folder,
// a name that is lowercase letters, digits and hyphens and matches the folder, and a description. None of it is run in Cursor here.

test("the installer reaches Cursor's global and project folders, never overwrites, and says what it would do", () => {
  const s = sandbox();
  try {
    const first = install(s.dir, ["--target", "cursor"]);
    assert.equal(first.code, 0, first.out);
    assert.match(first.out, /Cursor lists skills under Customize, Skills/);
    assert.deepEqual(readdirSync(join(s.dir, ".cursor/skills")).sort(), SKILL_NAMES);
    assert.deepEqual(validateSkills(join(s.dir, ".cursor/skills")).errors, []);
    assert.ok(!existsSync(join(s.dir, ".claude")) && !existsSync(join(s.dir, ".agents")), "only Cursor's folder was written");
    const marker = join(s.dir, ".cursor/skills/zedkit-ux/SKILL.md");
    writeFileSync(marker, `${readFileSync(marker, "utf8")}\nlocal edit\n`);
    const again = install(s.dir, ["--target", "cursor"]);
    assert.equal(again.code, 1);
    assert.match(again.out, /Nothing installed\. Already in .*\.cursor\/skills.*zedkit-ux/);
    assert.match(readFileSync(marker, "utf8"), /local edit/);
    assert.equal(install(s.dir, ["--target", "cursor", "--dry-run"]).code, 1, "a dry run reports the conflict too");

    const project = join(s.dir, "project");
    mkdirSync(project);
    const dry = install(s.dir, ["--target", "cursor", "--project", "--dry-run"], project);
    assert.equal(dry.code, 0);
    assert.match(dry.out, /Would install in .*project\/\.cursor\/skills/);
    assert.ok(!existsSync(join(project, ".cursor")), "a dry run writes nothing");
    assert.equal(install(s.dir, ["--target", "cursor", "--project"], project).code, 0);
    assert.ok(existsSync(join(project, ".cursor/skills/zedkit-find/scripts/find.mjs")));
    const subset = join(s.dir, "subset");
    mkdirSync(subset);
    assert.equal(install(s.dir, ["--target", "cursor", "--project", "--only", "zedkit-copy"], subset).code, 0);
    assert.deepEqual(readdirSync(join(subset, ".cursor/skills")), ["zedkit-copy"]);
    assert.equal(install(s.dir, ["--dir", join(s.dir, "x"), "--target", "cursor"]).code, 2, "a folder still replaces --target");
    assert.equal(install(s.dir, ["--target", "cursorx"]).code, 2);
    assert.match(install(s.dir, ["--target", "cursorx"]).out, /claude, codex, cursor/);
  } finally {
    s.done();
  }
});

test("the generic Skills package unpacked into Cursor's folder is what the installer writes, and meets Cursor's skill rules", () => {
  const s = sandbox();
  try {
    const viaZip = join(s.dir, "zip/.cursor/skills");
    extract(pkg("Skills").zip, viaZip);
    const home = join(s.dir, "home");
    mkdirSync(home);
    assert.equal(install(home, ["--target", "cursor"]).code, 0);
    const list = (d) => walk(d).map((p) => p.slice(d.length)).filter((p) => !/ZEDKIT-LICENSE/.test(p)).sort();
    assert.deepEqual(list(viaZip), list(join(home, ".cursor/skills")));
    for (const dir of SKILL_NAMES) {
      const front = parseFrontMatter(readFileSync(join(viaZip, dir, "SKILL.md"), "utf8")).meta;
      assert.match(front.name, /^[a-z0-9]+(-[a-z0-9]+)*$/, dir);
      assert.equal(front.name, dir, "the name matches the parent folder");
      assert.ok(front.description && front.description.length > 20, `${dir} has a description`);
    }
  } finally {
    s.done();
  }
});

test("the Cursor plugin is the repository root: one manifest, no path, no second copy of any skill", () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, ".cursor-plugin/plugin.json"), "utf8"));
  assert.equal(manifest.name, "zedkit");
  assert.equal(manifest.version, V);
  assert.ok(!("skills" in manifest), "skills/ is found by folder, so nothing is named twice");
  assert.deepEqual(readdirSync(join(ROOT, ".cursor-plugin")), ["plugin.json"], "no marketplace file: a single plugin needs none");
  // What Cursor's folder discovery would find under skills/: each subfolder holding a SKILL.md.
  const found = readdirSync(join(ROOT, "skills")).filter((n) => existsSync(join(ROOT, "skills", n, "SKILL.md")));
  assert.deepEqual(found.sort(), SKILL_NAMES);
  // Every SKILL.md in the repository is one of those: no duplicated source for a plugin to find twice.
  const skillFiles = walk(ROOT).map((p) => p.slice(ROOT.length + 1)).filter((p) => p.endsWith("SKILL.md") && !/^(node_modules|dist|\.git)\//.test(p));
  assert.deepEqual(skillFiles.sort(), SKILL_NAMES.map((n) => `skills/${n}/SKILL.md`));
  // Nothing of the plugin leaks into the packages, and the packages are untouched by it.
  for (const b of built) assert.ok(!b.entries.some((e) => e.includes(".cursor-plugin")), b.fileName);
  // The checker refuses a drifting or unsafe manifest.
  const copy = (change) => {
    const s = sandbox();
    try {
      cpSync(ROOT, s.dir, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|dist)(\/|$)/.test(p.slice(ROOT.length)) });
      const path = join(s.dir, ".cursor-plugin/plugin.json");
      writeFileSync(path, JSON.stringify(change(JSON.parse(readFileSync(path, "utf8")))));
      return consistency(s.dir);
    } finally {
      s.done();
    }
  };
  assert.deepEqual(copy((m) => m), []);
  assert.ok(copy((m) => ({ ...m, version: "9.9.9" })).some((e) => /\.cursor-plugin\/plugin\.json: version 9\.9\.9/.test(e)));
  assert.ok(copy((m) => ({ ...m, description: "Reworded alone" })).some((e) => /\.cursor-plugin\/plugin\.json: description differs/.test(e)));
  assert.ok(copy((m) => ({ ...m, hooks: "./hooks.json" })).some((e) => /hooks is not a field/.test(e)));
  assert.ok(copy((m) => ({ ...m, logo: "../outside.svg" })).some((e) => /logo "\.\.\/outside\.svg" must be a relative path/.test(e)));
  assert.ok(copy((m) => ({ ...m, skills: "/abs/skills" })).some((e) => /skills "\/abs\/skills" must be a relative path/.test(e)));
  assert.ok(copy((m) => ({ ...m, name: "Zed Kit" })).some((e) => /name must be lowercase kebab-case/.test(e)));
});

// ---- The install page --------------------------------------------------------------------------------------------

test("the install page is static, offline and honest about what it links", () => {
  for (const lang of ["en", "fr"]) {
    const html = render(ROOT, lang);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
    assert.ok(!/<script|<iframe|<link|<form|<img|@import|url\(|http-equiv="refresh"/i.test(html));
    assert.match(html, /Content-Security-Policy" content="default-src 'none'/);
    assert.ok(Buffer.byteLength(html) < 20_000);
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((h) => /^https?:/.test(h));
    for (const h of hrefs) assert.ok(/^https:\/\/(github\.com\/zedtech-fr\/zedkit(\/|$)|support\.claude\.com\/|help\.openai\.com\/|developers\.openai\.com\/|cursor\.com\/docs\/)/.test(h), h);
    for (const doc of DOCS) assert.ok(html.includes(doc), doc);
    for (const b of built) assert.ok(html.includes(`/releases/download/v${V}/${b.fileName}`), b.fileName);
    assert.ok(html.includes(`/releases/download/v${V}/SHA256SUMS`));
    for (const b of built) assert.ok(html.includes(`/releases/download/v${V}/${b.fileName}.sha256`), `${b.fileName}.sha256`);
    for (const lines of Object.values(commands(V))) for (const line of lines) assert.ok(html.includes(line.replace(/</g, "&lt;").replace(/>/g, "&gt;")), line);
    assert.ok(html.includes('role="img" aria-label="ZedTech"'));
    assert.ok(!/ZedKit-(ChatGPT|Claude|Skills)-\d/.test(html.replace(new RegExp(`ZedKit-(ChatGPT|Claude|Skills)-${V}\\.zip`, "g"), "")), "no other version");
  }
  assert.notEqual(render(ROOT, "en"), render(ROOT, "fr"));
});

test("the commands on the page are the ones the installer understands", () => {
  const s = sandbox();
  try {
    for (const line of commands(V).clone.filter((l) => l.startsWith("node scripts/install.mjs"))) {
      const args = line.replace("node scripts/install.mjs", "").trim().split(/\s+/).map((a) => (a === "<skills" ? join(s.dir, "x") : a));
      const cleaned = args.filter((a) => !["folder", "of", "your", "agent>"].includes(a));
      const r = install(s.dir, [...cleaned, "--dry-run"]);
      assert.equal(r.code, 0, `${line}: ${r.out}`);
    }
    const out = join(s.dir, "site");
    const built2 = run(join(ROOT, "scripts/build-site.mjs"), ["--out", out]);
    assert.equal(built2.code, 0, built2.out);
    assert.equal(readFileSync(join(out, "install/index.html"), "utf8"), render(ROOT, "en"));
    assert.equal(readFileSync(join(out, "fr/install/index.html"), "utf8"), render(ROOT, "fr"));
    assert.equal(run(join(ROOT, "scripts/build-site.mjs"), ["--bogus"]).code, 2);
  } finally {
    s.done();
  }
});

// ---- The release workflow ----------------------------------------------------------------------------------------

test("the release workflow is triggered by a version tag, tests first, and needs no secret", () => {
  const release = readFileSync(join(ROOT, ".github/workflows/release.yml"), "utf8");
  const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  assert.match(release, /tags: \["v\[0-9\]\+\.\[0-9\]\+\.\[0-9\]\+"\]/);
  assert.match(release, /test "\$\{GITHUB_REF_NAME\}" = "v\$\(cat VERSION\)"/);
  const order = ["VERSION", "scripts/check.mjs", "--test scripts/test", "build-plugins.mjs", "build-site.mjs", "gh release create"].map((s) => release.indexOf(s));
  assert.ok(order.every((n) => n > 0) && [...order].sort((a, b) => a - b).join() === order.join(), `steps out of order: ${order}`);
  assert.match(release, /dist\/\*\.zip dist\/\*\.sha256 dist\/SHA256SUMS/);
  assert.match(release, /checked, not published/);
  assert.match(release, /--verify-tag/);
  assert.match(release, /permissions:\n  contents: write/);
  assert.ok(!/secrets\./.test(release) && !/secrets\./.test(ci));
  assert.match(ci, /permissions:\n  contents: read/);
  assert.match(ci, /node: \[18, 22, 24\]/);
  assert.match(ci, /--test scripts\/test/);
  for (const text of [release, ci]) for (const [, action] of text.matchAll(/uses: ([^\s]+)/g)) assert.match(action, /^actions\/(checkout|setup-node)@v4$/, action);
  assert.ok(!release.includes("pull_request_target") && !ci.includes("pull_request_target"));
});

// ---- Documents -----------------------------------------------------------------------------------------------------

test("the README shows each way to install, with the commands that were tested", () => {
  // The short path is in both READMEs, the rest in docs/installation.md.
  for (const name of ["README.md", "README.fr.md"]) for (const line of README_COMMANDS) assert.ok(readFileSync(join(ROOT, name), "utf8").includes(line), `${name}: ${line}`);
  const installDoc = readFileSync(join(ROOT, "docs/installation.md"), "utf8");
  for (const line of INSTALL_DOC_COMMANDS) assert.ok(installDoc.includes(line), line);
  const agents = readFileSync(join(ROOT, "AGENTS.md"), "utf8");
  assert.match(agents, /VERSION/);
  assert.match(readFileSync(join(ROOT, "CONTRIBUTING.md"), "utf8"), /git tag v/);
  assert.ok(!/MCP/i.test(readFileSync(join(ROOT, "scripts/install.mjs"), "utf8")), "MCP is out of scope");
});

// ---- Checking one download ---------------------------------------------------------------------------------------

const SHASUM = spawnSync("sh", ["-c", "command -v shasum"]).status === 0;
const sh = (line, cwd, env = process.env) => {
  const r = spawnSync("sh", ["-c", line], { encoding: "utf8", cwd, env });
  return { code: r.status, out: r.stdout + r.stderr, stdout: r.stdout };
};

test("the line shown for one package checks that package alone, and refuses a changed, missing or unlisted one", { skip: SHASUM ? false : "shasum is not installed here" }, () => {
  const c = commands(V);
  const lines = { Claude: c.verifyClaude[0], ChatGPT: c.verifyChatgpt[0], Skills: c.verifySkills[0] };
  const s = sandbox();
  try {
    for (const [key, line] of Object.entries(lines)) {
      const b = pkg(key);
      const put = (name) => {
        const d = join(s.dir, `${key}-${name}`);
        mkdirSync(d);
        return d;
      };
      // only this package and its own sum, as the page tells you to download them
      const ok = put("ok");
      writeFileSync(join(ok, b.fileName), b.zip);
      writeFileSync(join(ok, `${b.fileName}.sha256`), sumFileFor(b));
      const good = sh(line, ok);
      assert.equal(good.code, 0, `${line}: ${good.out}`);
      assert.match(good.out, /: OK/);
      assert.doesNotMatch(good.out, /FAILED/, "no alert for the packages you did not download");
      // changed
      const changed = put("changed");
      writeFileSync(join(changed, b.fileName), Buffer.concat([b.zip, Buffer.from("x")]));
      writeFileSync(join(changed, `${b.fileName}.sha256`), sumFileFor(b));
      assert.notEqual(sh(line, changed).code, 0);
      assert.match(sh(line, changed).out, /FAILED/);
      // package missing
      const missing = put("missing");
      writeFileSync(join(missing, `${b.fileName}.sha256`), sumFileFor(b));
      assert.notEqual(sh(line, missing).code, 0);
      // sum file present but listing nothing, or another package
      const empty = put("empty");
      writeFileSync(join(empty, b.fileName), b.zip);
      writeFileSync(join(empty, `${b.fileName}.sha256`), "");
      assert.notEqual(sh(line, empty).code, 0, "an empty sum file is not a success");
      const other = built.find((x) => x !== b);
      const unlisted = put("unlisted");
      writeFileSync(join(unlisted, b.fileName), b.zip);
      writeFileSync(join(unlisted, `${b.fileName}.sha256`), sumFileFor(other));
      assert.notEqual(sh(line, unlisted).code, 0, "a sum for another package does not vouch for this one");
      // no sum file at all
      const none = put("none");
      writeFileSync(join(none, b.fileName), b.zip);
      assert.notEqual(sh(line, none).code, 0);
    }
    // the global file: all three together succeed, one alone reports the others as missing
    const all = join(s.dir, "all");
    mkdirSync(all);
    for (const b of built) writeFileSync(join(all, b.fileName), b.zip);
    writeFileSync(join(all, "SHA256SUMS"), sumsFor(built));
    assert.equal(sh(c.verifyAll[0], all).code, 0);
    const one = join(s.dir, "one");
    mkdirSync(one);
    writeFileSync(join(one, built[0].fileName), built[0].zip);
    writeFileSync(join(one, "SHA256SUMS"), sumsFor(built));
    const alone = sh(c.verifyAll[0], one);
    assert.notEqual(alone.code, 0, "the global check is for all three: the page says so");
    assert.match(alone.out, /FAILED/);
  } finally {
    s.done();
  }
});

// ---- Moving from an earlier preview --------------------------------------------------------------------------------

/** A fingerprint of a folder tree: names and bytes. */
const tree = (dir) => {
  if (!existsSync(dir)) return null;
  const h = createHash("sha256");
  for (const p of walk(dir).sort()) h.update(`${p.slice(dir.length)}\0`).update(readFileSync(p));
  return h.digest("hex");
};

test("an earlier four-skill install: a conflict changes nothing, the steps on the page move it aside and count five, and going back restores it", () => {
  for (const [client, skills, installArgs] of [["claude", ".claude/skills", []], ["codex", ".agents/skills", ["--target", "codex"]]]) {
    const s = sandbox();
    try {
      const home = s.dir;
      const folder = join(home, skills);
      // the preview: four skills, edited by their owner
      assert.equal(install(home, installArgs).code, 0);
      rmSync(join(folder, "zedkit-find"), { recursive: true });
      for (const name of readdirSync(folder)) writeFileSync(join(folder, name, "MY-NOTE.md"), `my edit in ${name}\n`);
      assert.equal(readdirSync(folder).length, 4);
      const before = tree(folder);

      // 1. the installer refuses, and the fifth skill is not installed either
      const refused = install(home, installArgs);
      assert.equal(refused.code, 1);
      assert.match(refused.out, /Nothing installed/);
      assert.equal(tree(folder), before, "a refused install changes nothing");
      assert.ok(!existsSync(join(folder, "zedkit-find")));

      // 2. the steps shown on the page, run as shown, with this home and the new sources
      const steps = commands(V)[client === "claude" ? "migrateClaude" : "migrateCodex"];
      const env = { ...process.env, HOME: home, USERPROFILE: home };
      const moved = sh(steps.join(" && "), ROOT, env);
      assert.equal(moved.code, 0, moved.out);
      assert.equal(moved.stdout.trim().split("\n").pop().trim(), "5", "five skill folders are installed");
      assert.deepEqual(readdirSync(folder).sort(), SKILL_NAMES);
      assert.deepEqual(validateSkills(folder).errors, []);
      assert.ok(!existsSync(join(folder, "zedkit-copy/MY-NOTE.md")), "the new install is clean");
      assert.equal(readdirSync(join(home, "zedkit-backup")).length, 4, "the four old folders wait outside the discovery folder");

      // 3. going back
      const back = sh(commands(V)[client === "claude" ? "migrateClaudeBack" : "migrateCodexBack"].join(" && "), ROOT, env);
      assert.equal(back.code, 0, back.out);
      assert.equal(tree(folder), before, "the old install is back, byte for byte");
      assert.deepEqual(readdirSync(join(home, "zedkit-removed")).sort(), SKILL_NAMES, "the new folders were moved, not deleted");
    } finally {
      s.done();
    }
  }
});

// ---- What the documents say ----------------------------------------------------------------------------------------

test("this content has its own number, and the page, README, CONTRIBUTING and the workflow tell one story about what is published", () => {
  const [major, minor] = V.split(".").map(Number);
  assert.ok(major > 0 || minor >= 2, `${V} must differ from the four-skill preview 0.1.0`);
  const readme = readFileSync(join(ROOT, "README.md"), "utf8") + readFileSync(join(ROOT, "docs/installation.md"), "utf8");
  const contributing = readFileSync(join(ROOT, "CONTRIBUTING.md"), "utf8");
  const release = readFileSync(join(ROOT, ".github/workflows/release.yml"), "utf8");
  for (const [name, text] of [["README", readme], ["CONTRIBUTING", contributing]]) {
    assert.match(text, /\.sha256/, `${name}: the per-package sum`);
    assert.match(text, /SHA256SUMS/, name);
    assert.match(text, /manual/i, `${name}: putting the page online is manual`);
    assert.match(text, /does not publish it|not published/i, `${name}: the workflow does not publish the page`);
    assert.match(text, /main/, `${name}: the marketplace command follows main`);
    assert.ok(!/v0\.1\.0/.test(text), `${name}: no tag example for the old number`);
  }
  assert.match(release, /does not publish it/);
  assert.match(release, /\.sha256/);
  assert.match(readme, /\/plugin marketplace add \.\/zedkit/, "the clone form of the marketplace command");
  assert.match(readme, /migrat|earlier preview/i);
  assert.match(readme, /have not been tried/, "no client is called tested without evidence");
  for (const lang of ["en", "fr"]) {
    const html = render(ROOT, lang);
    assert.ok(html.includes("/plugin marketplace add ./zedkit"), lang);
    assert.ok(html.includes("main"), `${lang}: the page says the command reads main`);
    assert.ok(html.includes(".sha256"), lang);
  }
});

// ---- The manifest, the logo ----------------------------------------------------------------------------------------

test("the ChatGPT manifest satisfies the Agent Plugins 1.0.0 schema, checked offline against a local copy of it", () => {
  const schema = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/agent-plugin.schema.json"), "utf8"));
  assert.equal(schema.$id, "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json");
  const manifest = JSON.parse(readFileSync(join(ROOT, "distribution/chatgpt/plugin.json"), "utf8"));
  assert.deepEqual(validate(manifest, schema), []);
  // the checker catches what the schema forbids, so the pass above means something
  assert.ok(validate({ ...manifest, version: 2 }, schema).length);
  assert.ok(validate({ ...manifest, surprise: true }, schema).length);
  assert.ok(validate({ ...manifest, name: "Zed Kit" }, schema).length);
  assert.ok(validate({ ...manifest, name: "x".repeat(65) }, schema).length);
  assert.ok(validate({ ...manifest, author: { name: "a", nick: "b" } }, schema).length);
  const { name, ...without } = manifest;
  assert.ok(validate(without, schema).length);
  assert.throws(() => validate({}, { type: "object", oneOf: [] }), /not supported/);
  // What this does not cover: the com.openai interface fields are the product's own and are not in that schema.
  // Importing the package in ChatGPT and in the Claude app has still to be tried by a person.
});

test("the ZedTech mark is one self-contained SVG: no script, no outside reference", () => {
  const svg = readFileSync(join(ROOT, "assets/zedtech.svg"), "utf8");
  assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(!/<script|<foreignObject|<image|<use|href=|onload|javascript:|@import|url\(\s*['"]?https?:/i.test(svg));
  assert.match(readFileSync(join(ROOT, "CONTRIBUTING.md"), "utf8"), /The logo[\s\S]*does not say whether the MIT licence/, "the missing licence decision is written down");
});
