# Who: a machine

For code, config, data, commit messages and anything a program parses. A person will still maintain it.

## Follow the contract
<!-- aliases: respecter le contrat; format attendu; schéma; interface; API; convention de l'outil -->
Syntax, schema, encoding and limits come first. Let the parser or the tests judge.

- ❌ A date written "next Tuesday" in a data file.
- ✅ 2026-03-09, validated against the schema.
- ❌ "price": "about ten"
- ✅ "price": 10.00

**Use it when** a program reads it. **Not when** the text is free prose.

## Names that say intent
<!-- aliases: nommer une variable; noms explicites; nom de fonction; nommage; lisibilité du code -->
A name tells the next reader what the thing is for.

- ❌ data2, tmpFinal, handleStuff
- ✅ unpaidInvoices, sendReminder
- ❌ function doIt(x)
- ✅ function sendInvoice(order)

**Use it when** you name anything that lasts. **Not when** a convention already fixes the name.

## Errors that say what to do
<!-- aliases: message d'erreur technique; erreur de l'API; log; erreur lisible -->
Say what failed, where, and the next step.

- ❌ Error: invalid input.
- ✅ `price` is empty on line 12: add a number.
- ❌ Something went wrong.
- ✅ Upload failed: the file is over 10 MB. Compress it.

**Use it when** a person or an agent reads the failure. **Not when** the detail would leak a secret.

## Messages that say why
<!-- aliases: commit message; git commit; message de commit -->
The diff shows what changed; the message says why. Follow the repository's own format (read `git log`) and give only the message when that is what was asked.

- ❌ fix stuff
- ✅ Retry the payment once: the bank times out on first call.
- ❌ update file
- ✅ Raise the timeout: large uploads fail on slow lines.

**Use it when** you write a commit message or log a change. **Not when** the change explains itself in one line.

## Less to maintain
<!-- aliases: moins de code; maintenance; dette technique -->
Every line must be kept working. Remove what nothing reads.

- ❌ A second helper that does what the first does.
- ✅ One helper, used in both places.
- ❌ A flag nobody has switched in a year.
- ✅ Delete the flag and its dead branch.

**Use it when** you add code or config. **Not when** merging would hide two different rules.
