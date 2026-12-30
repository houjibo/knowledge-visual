## 1. Baseline and regression tests

- [x] 1.1 Add desktop/mobile tests for default collapsed stages, keyboard activation, fragment navigation, state preservation and no progress side effect.
- [x] 1.2 Run existing average-cost and general-average tests against the current page and preserve the baseline result. Before the change, 45 passed and 1 was skipped across desktop/mobile.

## 2. Progressive disclosure

- [x] 2.1 Move the contribution, general-average and practice panels into titled native disclosures while preserving their controls and IDs.
- [x] 2.2 Update existing browser helpers to explicitly open the needed stage and verify 320px layout.

## 3. Evidence and delivery

- [x] 3.1 Re-run the full 396-topic scan and regenerate the same-round queue. Record target metrics and remaining risk.
- [x] 3.2 Run focused browser tests, static checks, strict OpenSpec and relevant Markdown checks. Focused tests passed 49 with 1 local-file skip. `npm run check`, strict OpenSpec, browser-project coverage and Markdown links passed.
- [x] 3.3 Update the assessment, queue index and interaction audit. Commit `4e8acea2` was pushed and passed all Actions jobs, public revision and 9 target-resource byte checks, and public desktop/mobile tests.
