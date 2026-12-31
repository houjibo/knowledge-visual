# Design

## Decision

Use two native `<details>` elements around the existing deployment and autonomy sections. Their visible summaries name the network-path challenge and evidence judgement. Keep the feedback-comparison section in the initial state so a learner can choose a scenario, make a prediction and run the comparison immediately.

## Behavior to preserve

- Existing model inputs, traces, comparison metric and prediction feedback
- Local/cloud outage-path choices and bounded fallback explanation
- Autonomy judgement, source notes and evidence boundaries
- Three-task completion threshold, progress storage key and retry behavior
- Static-file and project-subpath loading

Opening or closing either disclosure will not mark a task complete or write progress. Existing tests will explicitly open a challenge before interacting with its controls.

## Verification

Add a focused desktop/mobile disclosure test for initial state, keyboard operation, unchanged progress and 320px width. Extend the existing IoT journey coverage, save 1280px and 320px initial-state screenshots, rerun the 396-topic scan and release checks, then verify the published revision and resource bytes before archiving.

## Risks

Native disclosure support is broadly available. A closed section is removed from the rendered accessibility tree until opened, so each summary must communicate its purpose and be keyboard-operable. This change does not constitute a complete screen-reader or learner study.
