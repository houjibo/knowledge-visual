## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for semantic tabs, prediction, mapping/practice controls, quiz answers and 320px layout.
- [x] 1.2 Run the current-page baseline. All 12 desktop/mobile cases failed, exposing missing tab semantics and keyboard movement, absent task panel, unnamed controls, incorrect practice state, div-based quiz choices and mobile Canvas-first order.

## 2. Interaction implementation

- [x] 2.1 Convert mode navigation, mapping selection and quiz choices to keyboard-accessible native controls.
- [x] 2.2 Add a retryable short prediction, clarify real practice goals and fold long concepts.
- [x] 2.3 Label mapping controls and synchronize readable Canvas summaries.
- [x] 2.4 Preserve the four-question pool, first-answer scoring, 3/4 threshold and `complex-analysis` progress key.
- [x] 2.5 Focused desktop/mobile Playwright passed 12/12 cases. The complex arithmetic model passed, and screenshots confirmed 320px task-first order and 1280px layout.

## 3. Evidence and delivery

- [ ] 3.1 Register browser tests and refresh scan, queue, inventory, interaction evidence and assessment.
- [ ] 3.2 Run full static checks, strict OpenSpec, Markdown link checks and focused browser regression.
- [ ] 3.3 Push after the preceding release is verified, confirm Actions and public bytes, archive the change and rerun checks.
