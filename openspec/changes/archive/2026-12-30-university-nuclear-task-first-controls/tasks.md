## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for semantic tabs, prediction, time controls, quiz answers and 320px layout.
- [x] 1.2 Run the current-page baseline. All 14 desktop/mobile cases failed, exposing missing tab semantics, no prediction or time control, unnamed sliders, non-native quiz options and Canvas-first mobile order.

## 2. Interaction implementation

- [x] 2.1 Convert mode navigation and quiz options to keyboard-accessible native controls.
- [x] 2.2 Add a retryable short prediction, direct time control and folded explanations.
- [x] 2.3 Label decay controls and synchronize Canvas/model summaries.
- [x] 2.4 Preserve the decay formula, four-question quiz, first-answer scoring, 3/4 threshold and `nuclear` completion key.
- [x] 2.5 Focused desktop/mobile Playwright passed 14/14 cases, including exact half-life and 1/8 timing, play/pause stability and 320px DOM reading order.

## 3. Evidence and delivery

- [x] 3.1 Register browser tests and refresh scan, queue, inventory, interaction evidence and assessment.
- [x] 3.2 Run full static checks, strict OpenSpec, Markdown link checks and focused browser regression.
- [x] 3.3 The first release check found a stale interaction-risk index. Commit `e7642583` refreshed the index and evidence. Actions #52692051455 passed all jobs and deployed revision `e764258307098ed2ebf64fda0b95544a51605c9b`. The nuclear page is 40,813 bytes and matches the commit SHA-256. The change is archived. Post-archive static checks, strict OpenSpec 559 items and Markdown checks for 3,570 files / 4,635 links passed.
