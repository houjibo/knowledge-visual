## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for keyboard tabs, task feedback, semantic mode controls, canvas labels, mobile task order and quiz answer integrity.
- [x] 1.2 Run the new tests against the current page and capture baseline failures. All 10 desktop/mobile cases failed, confirming the page lacked the requested semantics, tasks, accessible summaries, and first-answer flow.

## 2. Interaction implementation

- [x] 2.1 Convert topic and mode controls to semantic keyboard-accessible controls.
- [x] 2.2 Correct Gaussian pivot-row handling and add retryable classification prediction for unique, infinite and inconsistent systems.
- [x] 2.3 Add short geometry and solution-space tasks, fold long explanations, and expose synchronized accessible canvas/control state.
- [x] 2.4 Lock quiz first answers, preserve navigation state, add completion/retry summary and retain existing progress key and threshold.
- [x] 2.5 Verify desktop/mobile behavior, mathematical classifications, invalid-input reset, five-question scoring and 320px layout. The new desktop/mobile cases and existing signed-input regression passed.

## 3. Evidence and delivery

- [x] 3.1 Register browser tests and refresh scan, queue, page inventory, interaction evidence and assessment.
- [x] 3.2 Run full static checks, strict OpenSpec, Markdown link checks and focused browser regression. Static checks exited 0, 553 OpenSpec items passed, 3,537 Markdown files and 4,565 links passed, and the 16 desktop/mobile focused regressions passed.
- [x] 3.3 Push, verify Actions and public bytes, and archive. Actions #52766428265 passed all seven jobs. The public manifest is `7d56d06af658054c4c4415f543a294aabf00c7ec`; the linear-systems page SHA matches the local file.
