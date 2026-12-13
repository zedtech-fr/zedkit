# Recover: errors, leaving, coming back

**Remove first.** A one-off task done well needs no reminder and no streak: a clean ending is the goal.

## Error at the field
<!-- aliases: validation -->
Prevent it first; otherwise say what went wrong and how to fix it, by the field, keeping every answer.

- ❌ "An error occurred", and an empty form.
- ✅ "Enter a price for line 4", with the other lines kept.
- ❌ The whole import rejected for one bad date.
- ✅ "239 lines ready. Line 87: date unreadable. Fix it or skip it."

**Use it when** people type or import anything. **Not when** the problem is eligibility, permission or an outage: that needs its own page.

*Evidence: [GOV.UK Design System, Error message](https://design-system.service.gov.uk/components/error-message): show it by the field and in a summary, and keep both passing and failing answers.*

## Safe to repeat
<!-- aliases: double click; duplicate; sent twice; doublon; double clic; deux fois -->
A double click, a retry or a lost connection never charges twice, sends twice or silently overwrites.

- ❌ Two payments after a slow "Pay" button.
- ✅ The button locks after the first tap: one payment, one receipt.
- ❌ An offline edit overwrites a newer version.
- ✅ "Someone changed this. Keep yours, theirs, or both."

**Use it when** you build payments, sends, saves or syncs. **Not when** repeating is harmless, like a search.

## Stop cleanly
<!-- aliases: fermer l'onglet; interrompre une tâche; reprendre plus tard -->
Show what is finished, saved, still possible or expired, so they can close calmly and resume at the right place.

- ❌ "Leave? You'll lose everything!", with no detail.
- ✅ "Draft saved. It stays for 30 days."
- ❌ A wizard that restarts at step 1.
- ✅ "Welcome back. You stopped at Check columns."

**Use it when** a task can be interrupted. **Not when** nothing is kept: then say so before they start.

*Evidence: [GOV.UK Design System, Complete multiple tasks](https://design-system.service.gov.uk/patterns/complete-multiple-tasks): for long tasks done over several sessions, show what is done at each return, and simplify first.*

## Come back for a reason
<!-- aliases: faire revenir; relances; notifications; rappel; e-mail de rappel; réengagement -->
A return is tied to a real event in their life, chosen by them and easy to switch off.

- ❌ A daily streak for a yearly tax form.
- ✅ "Remind me in March, when the form opens", with an off switch.
- ❌ "You haven't visited in 3 days!"
- ✅ "Your client opened the quote."

**Use it when** the need really repeats. **Not when** the task is one-off: end it well and send nothing.

## Critical path for everyone
<!-- aliases: accessibilité; clavier; zoom; tactile; navigation au clavier; handicap -->
The main path and its fallback work with a keyboard, a screen reader, zoom and touch.

- ❌ Column matching only by drag and drop.
- ✅ Drag, or pick from a list with the keyboard.
- ❌ An error shown only in red.
- ✅ Text linked to the field, and announced as a status.

**Use it when** you build or review the critical path. **Not when** you would claim conformance from an automated scan or one screenshot: test on the target devices.
