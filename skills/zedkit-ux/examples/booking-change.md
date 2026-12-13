# Booking change on a phone: a clean ending

An invented hair salon. A client moves a one-off appointment from Thursday to Friday.

The right journey is short: see the change, fix it if wrong, confirm once, leave. No dashboard, no streak, no reminder to come back.

## The journey

| State | Gesture | System response | Observable result | Other outcome |
|---|---|---|---|---|
| link from the confirmation text | tap "Change" | today's booking, and the free slots | Friday 10:00 is free | no slot fits: "Keep Thursday" or "Cancel", both one tap |
| Friday 10:00 picked | review | "Thursday 15:00 → Friday 10:00, same price" | the before and after side by side | wrong day: "Back" keeps Thursday untouched |
| summary | "Confirm" | the button locks, "Changing…" | "Moved to Friday 10:00. Text sent." | double tap: one change, one text. Timeout: "Not changed yet. Thursday is still booked. Retry" |
| done | close | nothing more | the next text is the usual reminder | none |

## Why nothing else

The task does not repeat on its own: the next visit is the client's decision. So the contract marks **return** `na`, with the reason "one-off change, the usual appointment reminder already exists". A "come back" message here would only pull people back.

The screens promise two things, "Moved to Friday 10:00" and "Text sent". Both must be seen holding in a run on a phone, on a slow connection too.

## Cards used

| Moment | Card |
|---|---|
| a link straight to the change | [Start from something real](../techniques/start.md) |
| before and after side by side | [Say what happened](../techniques/progress.md) |
| "Keep Thursday" as easy as "Cancel" | [Clear way out](../techniques/control.md) |
| one change on a double tap | [Safe to repeat](../techniques/recover.md) |
| no reminder to return | [Come back for a reason](../techniques/recover.md) |
