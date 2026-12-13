// Run with: node --test scripts/test-dist.mjs
// Installation and distribution: the packages, the marketplace, the installer, the install page and the release
// workflow, each tried in a clean temporary environment. Nothing here touches the real home folder.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildAll, consistency, sumsFor, versionOf } from "./lib/dist.mjs";
import { commands, DOCS, render } from "./lib/site.mjs";
import { validateSkills } from "./lib/skills.mjs";
import { createZip, readZip, sha256 } from "./lib/zip.mjs";
import { walk } from "./lib/inventory.mjs";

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
  const r = spawnSync(NODE, [script, ...args], { encoding: "utf8", ...opts });
  return { code: r.status, out: r.stdout + r.stderr };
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
    for (const b of built) assert.ok(readFileSync(join(s.dir, b.fileName)).equals(b.zip));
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

test("an unpacked package works: skills validate, find runs from elsewhere, the ChatGPT manifest fits its schema", () => {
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
    for (const h of hrefs) assert.ok(/^https:\/\/(github\.com\/zedtech-fr\/zedkit(\/|$)|support\.claude\.com\/|help\.openai\.com\/|developers\.openai\.com\/)/.test(h), h);
    for (const doc of DOCS) assert.ok(html.includes(doc), doc);
    for (const b of built) assert.ok(html.includes(`/releases/download/v${V}/${b.fileName}`), b.fileName);
    assert.ok(html.includes(`/releases/download/v${V}/SHA256SUMS`));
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
  assert.match(release, /dist\/\*\.zip dist\/SHA256SUMS/);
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
  const readme = readFileSync(join(ROOT, "README.md"), "utf8");
  for (const line of ["/plugin marketplace add zedtech-fr/zedkit", "/plugin install zedkit@zedkit", "--target codex", "--dir", "--dry-run", "scripts/build-plugins.mjs", "scripts/build-site.mjs", "SHA256SUMS"]) assert.ok(readme.includes(line), line);
  const agents = readFileSync(join(ROOT, "AGENTS.md"), "utf8");
  assert.match(agents, /VERSION/);
  assert.match(readFileSync(join(ROOT, "CONTRIBUTING.md"), "utf8"), /git tag v/);
  assert.ok(!/MCP/i.test(readFileSync(join(ROOT, "scripts/install.mjs"), "utf8")), "MCP is out of scope");
});
