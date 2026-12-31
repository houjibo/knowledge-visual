# Design

## Learner path

1. Show one short campus-water-saving task, a brief model boundary, a 0/3 progress meter and three platform choices.
2. After the correct school platform is confirmed, reveal the draft review and its four evidence checks.
3. After the learner identifies the three publishing blockers and the valid permission, reveal the withdrawal scenario.
4. After the correct withdrawal decision, show the existing local completion result.

Previously completed stages remain available for context. An incorrect platform choice does not reveal draft review. An incorrect draft review does not reveal withdrawal. Revisions continue to use the current retry and feedback behavior.

## State and privacy

- Derive the meter and stage markers from the existing in-memory `done` state.
- Keep the original `computer/high` progress key and the rule that all three correct stages are required.
- Keep all platform and draft data synthetic, with no network requests, real release action or personal-information input.
- Keep the source links, model scope and platform-policy caveat in the existing native disclosure.

## Accessibility and layout

- Use a native `progress` element with a visible numeric count.
- Hide locked stages with the HTML `hidden` attribute. On successful stage completion, reveal the next heading and move focus to it.
- Keep radio choices, buttons, status announcements and recovery controls keyboard operable.
- Retain audience, permission and withdrawal distinctions in compact platform summaries.
- Keep the brief fictional/local-only safety notice visible, including at 320px, and prevent horizontal overflow.

## Risks

- A progress meter can make the simulation look like an endorsement workflow. Label it as a fixed learning task and preserve the local-only boundary.
- Compact platform descriptions can omit a relevant constraint. Each option must continue to state its audience, permission model and withdrawal limit.
- Hiding upcoming tasks can make the overall route unclear. Keep the three short stage names visible in the meter.
