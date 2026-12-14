// The install page, as one static HTML file per language. No script that calls out, no font, no tracker, no cookie.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO, versionOf } from "./dist.mjs";

const TAGLINE = {
  en: "Help your AI understand what makes people take action.",
  fr: "Pour aider votre IA à comprendre ce qui fait agir vos visiteurs.",
};
const SUMMARY = {
  en: "ZedKit is an open-source collection of skills, knowledge and tools that brings user psychology, UX and copywriting to AI assistants.",
  fr: "ZedKit est une collection open source de compétences, de connaissances et d'outils pour enrichir vos assistants IA en psychologie utilisateur, UX et copywriting.",
};
const SHORT = {
  en: "User psychology, UX and copywriting for AI agents.",
  fr: "Psychologie utilisateur, UX et copywriting pour agents IA.",
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const T = {
  en: {
    lang: "en",
    title: "Install ZedKit",
    tagline: TAGLINE.en,
    short: SHORT.en,
    lede: `${SUMMARY.en} MIT licence. Pick your assistant.`,
    claudeCode: "Claude Code",
    claudeCodeBody: "From a Claude Code session:",
    claudeCodeNote: "Skills then appear as /zedkit:zedkit-copy, /zedkit:zedkit-ux and so on. This command reads the main branch of the repository: it gives this version once the version is merged there. From a clone, point it at the folder: /plugin marketplace add ./zedkit.",
    claudeApp: "Claude app",
    claudeAppBody: "Download the package, then open Customize, Plugins, and upload the file.",
    chatgpt: "ChatGPT",
    chatgptBody: "Download the package, then add it as a plugin ZIP in ChatGPT on the web. The option is not on every plan.",
    codex: "Codex and other agents",
    codexBody: "Codex reads skills from ~/.agents/skills. Download the skills package and unpack it there:",
    codexOther: "Another agent that reads folders with a SKILL.md: unpack the same package into its skills folder.",
    cursor: "Cursor",
    cursorBody: "Cursor reads skill folders from ~/.cursor/skills (all your projects) and .cursor/skills (one project). Unpack the skills package there, or use the installer from a clone:",
    cursorNote: "Skills are then listed under Customize, Skills. Type / in the Agent chat and the skill name, for example /zedkit-oodal, to run one. Not tried here: this follows Cursor's documentation. For one project only, run the installer with --project.",
    clone: "From a clone",
    cloneBody: "Needs Node 18 or later. Nothing is overwritten.",
    download: "Download",
    verify: "Check a download",
    verifyBody: "Put the package and its .sha256 file in one folder, then run the line for that package:",
    verifyAll: "All three downloaded? One file checks them together. It reports FAILED for a package that is not in the folder: for one package, use its own line.",
    verifyNote: "OK means the file arrived intact, not who published it: download from the release page of this repository.",
    migrate: "An earlier preview is installed?",
    migrateBody: "Earlier previews had four skills and the same number, 0.1.0. The installer never overwrites, and unpacking over folders you may have edited would mix versions. Move the old folders aside, install, count five. Claude Code, then Codex:",
    migrateBack: "To go back, move the new folders away and the old ones back:",
    migrateImported: "A plugin imported in ChatGPT: its help page describes “Upload new version” for a plugin uploaded as a ZIP, when that option is shown. The Claude help page describes uploading a plugin file, not replacing one: add the new package as a new plugin, check that it lists five skills, then remove the old one.",
    tryIt: "Then try",
    tryBody: "In your assistant:",
    tryItems: ["What might be driving visitors away from my website?", "Where might I lose my reader in this text?", "Review this journey from a first-time user's perspective."],
    honest: "This is a preview. The download links work once the matching release is published. Installing a skill does not make every assistant use it: say its name, or add a rule to your project. The techniques are craft rules and a few cited sources; none has been measured with this kit on real readers or users. The ChatGPT, Claude app and Codex steps follow those products' own documentation and may change.",
    docs: ["Claude plugins", "ChatGPT plugins", "Codex skills", "Cursor skills"],
    source: "Source and licence",
    otherLang: "Français",
  },
  fr: {
    lang: "fr",
    title: "Installer ZedKit",
    tagline: TAGLINE.fr,
    short: SHORT.fr,
    lede: `${SUMMARY.fr} Licence MIT. Choisissez votre assistant.`,
    claudeCode: "Claude Code",
    claudeCodeBody: "Dans une session Claude Code :",
    claudeCodeNote: "Les skills apparaissent ensuite sous /zedkit:zedkit-copy, /zedkit:zedkit-ux, etc. Cette commande lit la branche main du dépôt : elle donne cette version une fois la version fusionnée là. Depuis un clone, pointez vers le dossier : /plugin marketplace add ./zedkit.",
    claudeApp: "Application Claude",
    claudeAppBody: "Téléchargez le paquet, puis ouvrez Personnaliser, Plugins, et importez le fichier.",
    chatgpt: "ChatGPT",
    chatgptBody: "Téléchargez le paquet, puis ajoutez-le comme ZIP de plugin dans ChatGPT sur le web. L'option n'est pas disponible sur tous les forfaits.",
    codex: "Codex et autres agents",
    codexBody: "Codex lit les skills dans ~/.agents/skills. Téléchargez le paquet de skills et décompressez-le là :",
    codexOther: "Un autre agent qui lit des dossiers contenant un SKILL.md : décompressez le même paquet dans son dossier de skills.",
    cursor: "Cursor",
    cursorBody: "Cursor lit les dossiers de skills dans ~/.cursor/skills (tous vos projets) et .cursor/skills (un seul projet). Décompressez-y le paquet de skills, ou utilisez l'installateur depuis un clone :",
    cursorNote: "Les skills apparaissent ensuite sous Customize, Skills. Tapez / dans le chat de l'Agent puis le nom du skill, par exemple /zedkit-oodal, pour en lancer un. Non essayé ici : cela suit la documentation de Cursor. Pour un seul projet, lancez l'installateur avec --project.",
    clone: "Depuis un clone",
    cloneBody: "Demande Node 18 ou plus. Rien n'est écrasé.",
    download: "Télécharger",
    verify: "Vérifier un téléchargement",
    verifyBody: "Mettez le paquet et son fichier .sha256 dans le même dossier, puis lancez la ligne de ce paquet :",
    verifyAll: "Les trois sont téléchargés ? Un seul fichier les vérifie ensemble. Il signale FAILED pour un paquet absent du dossier : pour un seul paquet, utilisez sa propre ligne.",
    verifyNote: "OK veut dire que le fichier est arrivé intact, pas qui l'a publié : téléchargez depuis la page de release de ce dépôt.",
    migrate: "Une préversion plus ancienne est installée ?",
    migrateBody: "Les préversions avaient quatre skills et le même numéro, 0.1.0. L'installateur n'écrase jamais, et décompresser par-dessus des dossiers que vous avez pu modifier mélangerait les versions. Mettez les anciens dossiers de côté, installez, comptez cinq. Claude Code, puis Codex :",
    migrateBack: "Pour revenir en arrière, écartez les nouveaux dossiers et remettez les anciens :",
    migrateImported: "Un plugin importé dans ChatGPT : son aide décrit « Upload new version » pour un plugin déposé en ZIP, lorsque l'option est affichée. L'aide de Claude décrit l'import d'un fichier de plugin, pas son remplacement : ajoutez le nouveau paquet comme un nouveau plugin, vérifiez qu'il liste cinq skills, puis retirez l'ancien.",
    tryIt: "Ensuite, essayez",
    tryBody: "Dans votre assistant :",
    tryItems: ["Qu'est-ce qui pourrait faire fuir mes visiteurs ?", "À quel moment mon lecteur risque-t-il de décrocher ?", "Analyse ce parcours du point de vue d'un nouvel utilisateur."],
    honest: "C'est une préversion. Les liens de téléchargement fonctionnent une fois la release correspondante publiée. Installer un skill ne fait pas que chaque assistant l'utilise : nommez-le, ou ajoutez une règle à votre projet. Les techniques sont des règles de métier et quelques sources citées ; aucune n'a été mesurée avec ce kit sur de vrais lecteurs ou utilisateurs. Les étapes pour ChatGPT, l'application Claude et Codex suivent la documentation de ces produits et peuvent changer.",
    docs: ["Plugins Claude", "Plugins ChatGPT", "Skills Codex", "Skills Cursor"],
    source: "Source et licence",
    otherLang: "English",
  },
};

export const DOCS = [
  "https://support.claude.com/en/articles/13837440-use-plugins-in-claude",
  "https://help.openai.com/en/articles/20001256-plugins-in-chatgpt",
  "https://developers.openai.com/codex/skills",
  "https://cursor.com/docs/skills",
];

/** The steps that move an earlier install aside, install again and count. `skills` is the client's own skills folder. */
const migration = (skills, install) => ({
  move: ["mkdir -p ~/zedkit-backup", `mv ${skills}/zedkit-* ~/zedkit-backup/`, install, `ls -d ${skills}/zedkit-* | wc -l`],
  back: ["mkdir -p ~/zedkit-removed", `mv ${skills}/zedkit-* ~/zedkit-removed/`, `mv ~/zedkit-backup/zedkit-* ${skills}/`],
});

/** Every command shown on the page, so a test can run the ones that are ours. */
export const commands = (v) => ({
  claudeCode: [`/plugin marketplace add ${REPO}`, "/plugin install zedkit@zedkit"],
  codex: [`unzip ZedKit-Skills-${v}.zip -d ~/.agents/skills`],
  cursor: [`unzip ZedKit-Skills-${v}.zip -d ~/.cursor/skills`, "node scripts/install.mjs --target cursor", "node scripts/install.mjs --target cursor --project"],
  clone: [`git clone https://github.com/${REPO}.git`, "cd zedkit", "node scripts/install.mjs --target claude", "node scripts/install.mjs --target codex", "node scripts/install.mjs --target cursor", "node scripts/install.mjs --dir <skills folder of your agent>"],
  // One line per package, each read from the file published next to it.
  verifyClaude: [`shasum -a 256 -c ZedKit-Claude-${v}.zip.sha256`],
  verifyChatgpt: [`shasum -a 256 -c ZedKit-ChatGPT-${v}.zip.sha256`],
  verifySkills: [`shasum -a 256 -c ZedKit-Skills-${v}.zip.sha256`],
  verifyAll: ["shasum -a 256 -c SHA256SUMS"],
  migrateClaude: migration("~/.claude/skills", "node scripts/install.mjs").move,
  migrateClaudeBack: migration("~/.claude/skills", "").back,
  migrateCodex: migration("~/.agents/skills", "node scripts/install.mjs --target codex").move,
  migrateCodexBack: migration("~/.agents/skills", "").back,
});

export function render(root, lang) {
  const t = T[lang];
  const v = versionOf(root);
  const base = `https://github.com/${REPO}/releases/download/v${v}`;
  const c = commands(v);
  const logo = readFileSync(join(root, "assets/zedtech.svg"), "utf8").replace(/<svg /, '<svg role="img" aria-label="ZedTech" ');
  const pre = (lines) => `<pre tabindex="0"><code>${lines.map(esc).join("\n")}</code></pre>`;
  const dl = (name) => `<p><a class="btn" href="${base}/${name}">${t.download} ${name}</a> <a href="${base}/${name}.sha256">.sha256</a></p>`;
  const other = lang === "en" ? "../fr/install/" : "../../install/";
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="description" content="${esc(t.lede)}">
<title>${esc(`${t.title}: ${t.short}`)}</title>
<style>
:root{color-scheme:light dark;--bg:#fcfbf8;--fg:#173a3c;--mut:#4d6769;--card:#fff;--line:#ddd8cc;--acc:#1a4d4f}
@media (prefers-color-scheme:dark){:root{--bg:#0f2a2b;--fg:#fcfbf8;--mut:#b8c9c6;--card:#163b3d;--line:#2a5557;--acc:#d99459}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:1rem/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:46rem;margin:0 auto;padding:1.25rem 1rem 3rem}
header{display:flex;gap:.75rem;align-items:center;justify-content:space-between}header svg{width:2.5rem;height:2.5rem}
h1{font-size:1.8rem;line-height:1.2;margin:1rem 0 .5rem}h2{font-size:1.15rem;margin:0 0 .5rem}
section{background:var(--card);border:1px solid var(--line);border-radius:.75rem;padding:1rem;margin:1rem 0}
p{margin:.5rem 0}.mut{color:var(--mut)}
pre{overflow-x:auto;background:var(--bg);border:1px solid var(--line);border-radius:.5rem;padding:.75rem;margin:.5rem 0;font-size:.9rem}
a{color:var(--acc)}.btn{display:inline-block;min-height:2.75rem;padding:.6rem 1rem;border:1px solid var(--acc);border-radius:.5rem;text-decoration:none;font-weight:600}
a:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
</style>
</head>
<body>
<main>
<header>${logo}<a href="${other}" hreflang="${lang === "en" ? "fr" : "en"}">${t.otherLang}</a></header>
<h1>${esc(t.title)} <span class="mut">${v}</span></h1>
<p><strong>${esc(t.tagline)}</strong></p>
<p>${esc(t.lede)}</p>
<section aria-labelledby="cc"><h2 id="cc">${esc(t.claudeCode)}</h2><p>${esc(t.claudeCodeBody)}</p>${pre(c.claudeCode)}<p class="mut">${esc(t.claudeCodeNote)}</p></section>
<section aria-labelledby="ca"><h2 id="ca">${esc(t.claudeApp)}</h2><p>${esc(t.claudeAppBody)}</p>${dl(`ZedKit-Claude-${v}.zip`)}</section>
<section aria-labelledby="gp"><h2 id="gp">${esc(t.chatgpt)}</h2><p>${esc(t.chatgptBody)}</p>${dl(`ZedKit-ChatGPT-${v}.zip`)}</section>
<section aria-labelledby="cx"><h2 id="cx">${esc(t.codex)}</h2><p>${esc(t.codexBody)}</p>${dl(`ZedKit-Skills-${v}.zip`)}${pre(c.codex)}<p class="mut">${esc(t.codexOther)}</p></section>
<section aria-labelledby="cu"><h2 id="cu">${esc(t.cursor)}</h2><p>${esc(t.cursorBody)}</p>${dl(`ZedKit-Skills-${v}.zip`)}${pre(c.cursor)}<p class="mut">${esc(t.cursorNote)}</p></section>
<section aria-labelledby="cl"><h2 id="cl">${esc(t.clone)}</h2><p>${esc(t.cloneBody)}</p>${pre(c.clone)}</section>
<section aria-labelledby="vf"><h2 id="vf">${esc(t.verify)}</h2><p>${esc(t.verifyBody)}</p>${pre([...c.verifyClaude, ...c.verifyChatgpt, ...c.verifySkills])}<p>${esc(t.verifyAll)}</p><p><a href="${base}/SHA256SUMS">SHA256SUMS</a></p>${pre(c.verifyAll)}<p class="mut">${esc(t.verifyNote)}</p></section>
<section aria-labelledby="mg"><h2 id="mg">${esc(t.migrate)}</h2><p>${esc(t.migrateBody)}</p>${pre(c.migrateClaude)}${pre(c.migrateCodex)}<p>${esc(t.migrateBack)}</p>${pre(c.migrateClaudeBack)}${pre(c.migrateCodexBack)}<p class="mut">${esc(t.migrateImported)}</p></section>
<section aria-labelledby="tr"><h2 id="tr">${esc(t.tryIt)}</h2><p>${esc(t.tryBody)}</p>${pre(t.tryItems)}</section>
<p class="mut">${esc(t.honest)}</p>
<p class="mut">${t.docs.map((d, i) => `<a href="${DOCS[i]}">${esc(d)}</a>`).join(" · ")} · <a href="https://github.com/${REPO}">${esc(t.source)}</a></p>
</main>
</body>
</html>
`;
}
