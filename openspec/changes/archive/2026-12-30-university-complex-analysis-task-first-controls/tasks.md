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

- [x] 3.1 Register browser tests and refresh scan, queue, inventory, interaction evidence and assessment. The post-feature scan is pinned to `4ece4d36` with `site_files_modified=false`.
- [x] 3.2 `npm run check:static` passed. Strict OpenSpec passed 558 items; 3,562 Markdown files and 4,622 local links passed. Focused desktop/mobile Playwright passed 12/12 and browser collection passed with 5,742 entries.
- [x] 3.3 Actions #52684428342 published the complex-analysis page and #52688317478 published the DOM reading-order fix. Final release #52692051455 passed all jobs. Public manifest revision is `e764258307098ed2ebf64fda0b95544a51605c9b`; the page is 41,925 bytes and matches the commit SHA-256. The change is archived. Post-archive static checks, strict OpenSpec 559 items and Markdown checks for 3,570 files / 4,635 links passed.
