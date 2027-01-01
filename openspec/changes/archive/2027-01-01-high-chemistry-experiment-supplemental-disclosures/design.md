# Design

## Learner path

The five-mode chemistry simulator remains the primary page. Two concise follow-up entries sit below it. The inquiry and separation labs each use a native `details` and `summary` pair and begin collapsed. Opening one lab reveals its existing instructions, fields and feedback without changing the other lab's state.

The existing top-of-page links remain. Activating either link opens its corresponding disclosure, updates the fragment and moves focus to the section heading. A direct URL fragment and browser hash navigation perform the same reveal. Native summary keyboard behavior remains available.

## Behavior and curriculum boundary

- Keep the inquiry process, separation balance, page models and their scoring/feedback unchanged.
- Keep all five mode tabs, their selection behavior, and their current 5/5 completion threshold.
- Opening a supplemental disclosure does not count as a completed activity or write learning progress.
- Preserve the safety note and all existing content inside each activity.
- Preserve local file loading and the published subpath.

## Accessibility and layout

Use native disclosure semantics, descriptive summaries and keyboard-operable shortcuts. Keep links visible when details are closed. Focus the revealed target after a shortcut, and make direct fragment targets focusable. At 320px summaries and links must remain within the viewport.

## Risks

A collapsed activity can be missed. Keep both labels visible beside the main simulator and expose clear activity names in their summaries. Anchor links can point into closed content. The reveal handler must open the parent disclosure before focusing and scrolling. This change does not validate real laboratory skills or change curriculum evidence.
