// The few public sentences that every surface repeats: the READMEs, the three manifests and the install page.
// Each surface keeps its own prose; only these stable strings are shared, and `scripts/lib/docs.mjs` refuses a drift.
// Nothing here changes how a skill behaves: the routing descriptions in the SKILL.md files are a different thing.

export const TAGLINE = {
  en: "Help your AI understand what makes people take action.",
  fr: "Pour aider votre IA à comprendre ce qui fait agir vos visiteurs.",
};

export const SUMMARY = {
  en: "ZedKit is an open-source collection of skills, knowledge and tools that brings user psychology, UX and copywriting to AI assistants.",
  fr: "ZedKit est une collection open source de compétences, de connaissances et d'outils pour enrichir vos assistants IA en psychologie utilisateur, UX et copywriting.",
};

export const SHORT = {
  en: "User psychology, UX and copywriting for AI agents.",
  fr: "Psychologie utilisateur, UX et copywriting pour agents IA.",
};

export const LONG = {
  en: "Give your AI assistant a few fundamentals of user psychology, UX and copywriting. Explore practical techniques, examples, counterexamples and guidance on when to use them and when to leave them alone. Open source. English and French.",
  fr: "Donnez à votre assistant IA quelques bases en psychologie utilisateur, UX et copywriting. Explorez des fiches pratiques, leurs exemples, leurs contre-exemples et les situations dans lesquelles les utiliser ou s'en passer.",
};

/** ChatGPT's longer text keeps two limits the other surfaces state elsewhere. */
export const CHATGPT_LONG = `${LONG.en} The knowledge files are in English. Its automated checks need a Node.js environment.`;

export const KEYWORDS = ["user-psychology", "user-experience", "ux", "copywriting", "user-journeys", "ai-skills"];

export const PROMPTS = {
  en: ["What might be driving visitors away from my website?", "Where might I lose my reader in this text?", "Review this journey from a first-time user's perspective."],
  fr: ["Qu'est-ce qui pourrait faire fuir mes visiteurs ?", "À quel moment mon lecteur risque-t-il de décrocher ?", "Analyse ce parcours du point de vue d'un nouvel utilisateur."],
};
