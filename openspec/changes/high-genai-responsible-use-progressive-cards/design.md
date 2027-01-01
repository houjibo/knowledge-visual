# Design

## Learner path

1. Show the short task context, local-model boundary, a visible 0/6 progress count and one input-material card.
2. The learner classifies the current card. An incorrect answer stays on the card, explains the privacy or publication boundary and allows correction.
3. A correct answer is marked once and reveals its concise rationale. Previous and next controls allow review without losing accepted answers.
4. Only six accepted cards complete the input step and enable the existing source-prediction task.
5. Changing an accepted answer clears that card's accepted state. If the input step had opened later stages, changing it resets their in-memory results and hides them.

## State and validation

- Add a pure model check for one candidate ID and boolean classification. Keep the whole-set validator as the completion guard.
- Store per-card accepted answers only in page memory. Do not add a new local-storage field or change the existing `computer/high` completion key.
- Derive the meter, card state and step gate from the current index and accepted-answer map.
- Continue to use fixed synthetic data. Do not add randomness, external requests, free-text entry or AI service calls.

## Accessibility and layout

- Use a native `progress` element with visible current-card and passed-card counts.
- Keep previous/next navigation as named native buttons. Hide inactive cards with `hidden` and move focus to the active card heading after navigation.
- Keep the two classifications as labeled native radio inputs. Announce the card result through a status region.
- Hide the answer rationale until the card is checked. Keep the page's local-only and synthetic-output boundary visible.
- At 320px, keep the active material, choices, feedback and navigation within the root viewport.

## Risks

- A six-card meter can imply that every question tests the same kind of risk. Keep the card-specific rationale and the existing caveat that the decision depends on context and authorization.
- Back navigation can make old feedback look current. Clear the feedback after an answer change and recompute accepted progress immediately.
- Progressing through a shorter visible card can make the three-stage lesson look simpler than it is. Keep the existing source verification and collaboration decision gates unchanged.
