# Design

## Learner path

1. Choose an age band and interest to see the synthetic recommendation rule respond.
2. Remove five fields that do not affect that result. A native progress meter shows the cleanup count, and the existing recommendation output stays visible.
3. Open the longer decision steps only when needed. Keep source links and the instruction not to enter real personal information easy to find.

## State and privacy

- Age, interest and five checkbox states remain in-memory only.
- The existing completion condition remains removal of all five extra fields.
- The existing subject progress key and mark-complete function remain the only persistence path.
- The progress meter derives from checked versus unchecked fields and resets on reload.
- Existing synthetic recommendation rule and source URLs stay unchanged.

## Accessibility and layout

- Use a native `progress` element with a descriptive accessible name and text count.
- Keep checkboxes and `<details>/<summary>` native, keyboard operable and visibly focused.
- Announce field counts and completion through the existing live regions.
- Style retained and removed field cards with text labels in addition to color.
- Preserve 320px width without horizontal scrolling. Avoid motion-dependent feedback.

## Risks

- A progress meter could imply that all five removals are universally appropriate. Keep its label tied to this fixed recommendation task.
- Collapsing explanation could hide its limits. Keep a visible short privacy and scope note beside the task, with the detailed method and boundary in the disclosure.
