# Who: an AI agent

For instructions, skills, `AGENTS.md`, prompts, and pages an assistant reads for someone. An agent does what the text says, so persuasion does not apply.

## Say when to use it
<!-- aliases: prompt; instructions; assistant; agent IA; consignes -->
The first lines decide whether the text gets loaded: name the task and the triggers.

- ❌ description: Helpful writing tools.
- ✅ description: Write and review emails. Use when asked to draft or improve one.
- ❌ description: Database utilities.
- ✅ description: Restore a database. Use when data is lost or a restore is asked.

**Use it when** you write a skill, a tool or a page to be found. **Not when** the text is always loaded anyway.

## Give the reason
<!-- aliases: donner la raison -->
State the rule and why, so the agent can handle the case you did not list.

- ❌ NEVER use long sentences.
- ✅ Keep sentences short: people read this on a phone.
- ❌ Do not touch the config folder.
- ✅ Leave config/ alone: the server overwrites it at each start.

**Use it when** judgment is needed. **Not when** it is a hard safety limit: state it flat.

## Stand alone
<!-- aliases: consigne autonome; contexte complet; sans contexte préalable; instruction compréhensible seule -->
Each section makes sense when read by itself: names instead of "it" or "as above".

- ❌ Do the same as before for the other one.
- ✅ Run the link check on `README.md` too.
- ❌ Then update it accordingly.
- ✅ Then update the version number in package.json.

**Use it when** the text is long or read in pieces. **Not when** it is three lines.

## Show good and bad
<!-- aliases: contre-exemple -->
One real example of each beats a page of adjectives.

- ❌ Write in a friendly but professional tone.
- ✅ Yes: "Got it, sending today." No: "Dear valued customer."
- ❌ Commit messages must be good.
- ✅ Yes: "Retry payment once on timeout". No: "fix".

**Use it when** the wanted result has a shape. **Not when** the example would be copied word for word.

## Define done
<!-- aliases: définir le fini; critère de réussite; quand s'arrêter; définition de terminé; condition d'arrêt -->
Say what must be true at the end and how to check it.

- ❌ Improve the page.
- ✅ Done when the check script reports zero errors.
- ❌ Make sure it works.
- ✅ Done when the three tests in cart/ pass.

**Use it when** the agent works alone. **Not when** you want a conversation first.

## Load only what is needed
<!-- aliases: charger le nécessaire; contexte trop long; réduire le contexte; limite de contexte; trop de documents -->
A short entry file that points to the detail costs less than one long file.

- ❌ Every rule in one file, read on every task.
- ✅ A table: "for headlines, open `hook.md`".
- ❌ Paste the whole style guide into the prompt.
- ✅ Link it: "for dates, read STYLE.md".

**Use it when** most of the content serves few tasks. **Not when** everything is used each time.
