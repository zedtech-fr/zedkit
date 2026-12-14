# Booking change on a phone: a clean ending

An invented hair salon. A client moves a one-off appointment from Thursday to Friday.

The right journey is short: see the change, fix it if wrong, confirm once, leave. No dashboard, no streak, no reminder to come back.

## The journey

| State | Gesture | System response | Observable result | Other outcome |
|---|---|---|---|---|
| link from the confirmation text | tap "Change" | today's booking, and the free slots | Friday 10:00 is free | no slot fits: "Keep Thursday" or "Cancel", both one tap |
| Friday 10:00 picked | review | "Thursday 15:00 → Friday 10:00, same price" | the before and after side by side | wrong day: "Back" keeps Thursday untouched |
| summary | "Confirm" | the button locks, "Changing…" | "Moved to Friday 10:00. Text sent." | double tap: one change, one text. Timeout: "We don't know yet if it changed. Checking…", then the server's answer |
| done | close | nothing more | the next text is the usual reminder | none |

## After a timeout, the result is unknown

A timeout does not mean "not changed": the server may have written the change and lost the answer. So the screen says the result is unknown, asks the server for the booking's real state, and only then says "Moved" or "Still Thursday".

The retry carries the same request key, so the server applies the change once and sends one text, however many times it is called.

| Test | Expected |
|---|---|
| the answer is lost after the server wrote the change | the screen shows "Moved to Friday 10:00" after checking; one change, one text |
| double tap on Confirm | one change, one text |
| reload during "Changing…" | the page shows the booking's real state, not the form again |
| timeout before the server wrote anything | "Still Thursday", and Retry works once |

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
