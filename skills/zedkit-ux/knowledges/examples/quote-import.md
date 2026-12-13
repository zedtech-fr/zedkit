# Quote import: start with something real

An invented quoting tool, used to show the method. Nothing here is a measured result.

A tradesperson uploads a supplier spreadsheet. The tool knows most columns, but not two of them, and one price is missing.

## The decision

```
Who / goal   A tradesperson with a supplier file wants a quote they can trust tonight
State        Observed: the file is loaded. Inferred: two column names are ambiguous
Feel         Wary of retyping, wants to see it worked (a hypothesis)
What         Suggest the two matches, editable; do not confirm them silently, do not ask for every column
When         On arrival at the preview, right after the upload succeeds
Why here     The file is there; mapping everything repeats work, silent matches hide errors
Risk / exit  A wrong match: each is marked suggested, editable by keyboard, and can be rejected
Proof        A wrong suggestion is fixed by keyboard, the total changes, going back keeps the fix
```

## The journey

| State | Gesture | System response | Observable result | Other outcome |
|---|---|---|---|---|
| no file yet | open "New quote" | "Import a file, or start empty" | two clear starts | start empty: a blank quote, nothing marked done |
| file chosen | upload | "File imported. Review two suggested matches." | only "Import" is ticked | unreadable file: "We could not read row 1. Try a CSV or start empty" |
| preview | reject a suggested match | the column returns to "Choose" | the total recalculates | wrong match accepted: the line shows "Suggested", the total is not final |
| preview | fix a price by keyboard | the total updates | the manual fix is marked "Edited" | another recalculation keeps the fix |
| preview | "Save draft" | "Saving…", then "Saved at 14:02" | the draft is listed | refused save: "Not saved. Your changes are still here. Retry" |
| draft open | close the tab, come back | opens at the preview | corrections still there | network timeout on reopen: last saved version, labelled with its time |

What is ticked: the import only. Three steps are never ticked at once.

**Example mode** carries a permanent badge, never enters totals, and has "Remove the example".
**As a guest**, the person sees a preview and is told before the upload that it is not kept. An account explains what it will keep. A confidential document requires access control from the start.

## Cards used

| Moment | Card |
|---|---|
| "Import a file, or start empty" | [Start from something real](../techniques/start.md) |
| only the import ticked | [Real milestones](../techniques/progress.md) |
| "Saving…" then "Saved at 14:02" | [Say what happened](../techniques/progress.md) |
| suggested until confirmed | [Suggestion is not decision](../techniques/control.md) |
| refused save keeps the changes | [Error at the field](../techniques/recover.md) |
| reopens at the preview | [Stop cleanly](../techniques/recover.md) |
| the next file from the same supplier | [Come back for a reason](../techniques/recover.md) |

## The contract

- [The plan](../../assets/quote-import.plan.json), before code: `PLAN OK`.
- [A false green](../../assets/quote-import.false-green.json): every line says pass with unit tests, and the verdict is `UNVERIFIED`. Nobody looked at the screen, so "Draft saved" may be false.
- [Ready for review](../../assets/quote-import.ready.json): fictional and synthetic, with references that point to nothing. It shows the shape a reviewer expects, and proves nothing.

Test task and hypothesis: [measure](../references/measure.md).
