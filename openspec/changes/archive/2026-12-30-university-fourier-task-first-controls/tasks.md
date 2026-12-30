## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for semantic tabs, prediction, waveform controls, practice scoring, quiz answers and 320px layout.
- [x] 1.2 Run baseline suite. Seven scenarios ran as 14 desktop/mobile cases and all 14 failed. The initial failure set includes three click-only mode divs, missing task/Canvas summaries, unassociated sliders, duplicate practice completion for one repeated level, non-button quiz options and practice Canvas before task on mobile.

## 2. Interaction implementation

- [x] 2.1 Convert tabs and quiz options to semantic keyboard controls.
- [x] 2.2 Add short prediction and fold extended concepts and practice hints.
- [x] 2.3 Label waveform/parameter controls and synchronize readable canvas summaries.
- [x] 2.4 Count distinct practice tasks once and preserve first answers in quiz.
- [x] 2.5 Verify task-first responsive order, 44px targets and preserved Fourier calculations/completion thresholds. Focused desktop/mobile Playwright passed 14/14 cases.

## 3. Evidence and delivery

- [x] 3.1 Register browser tests and refresh inventory, interaction evidence and assessment. Final scan and queue are generated after the feature commit.
- [x] 3.2 Run `npm run check:static` (strict OpenSpec 557 items; 3,557 Markdown files and 4,612 local links), focused desktop/mobile Playwright 14/14, browser project collection 5,730 entries with fingerprint `b365a35b9ef8ce4947b0f84dcfc0cd8357c15ecee04b4cf21facf05a3656b715`, and final 396-topic scan with zero root overflow.
- [x] 3.3 Actions #52678161503 published the Fourier implementation and #52688317478 published the DOM reading-order fix. Final release #52692051455 passed all jobs. Public manifest revision is `e764258307098ed2ebf64fda0b95544a51605c9b`; the Fourier page is 36,612 bytes and matches the commit SHA-256. The change is archived. Post-archive static checks, strict OpenSpec 559 items and Markdown checks for 3,570 files / 4,635 links passed.
