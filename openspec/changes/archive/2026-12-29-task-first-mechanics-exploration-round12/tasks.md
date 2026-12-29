## 1. Test-first challenge

- [x] 1.1 Add desktop/mobile baseline failures for task-first motion, model feedback, anchor expansion, no-progress behavior, task discovery and keyboard access
- [x] 1.2 Add a motion-reversal challenge that reuses the existing kinematics model and preserves current mode behavior
- [x] 1.3 Put motion equations in a native keyboard-operable disclosure and bring the challenge into the 320px initial viewport

## 2. Preserve existing experiments

- [x] 2.1 Add native disclosures for five supplemental experiments while leaving them open without JavaScript
- [x] 2.2 Expand and scroll to the target on initial and changed URL fragments, including direct file access
- [x] 2.3 Update existing experiment tests to open their disclosure before interaction and confirm all 84 related desktop/mobile tests pass

## 3. Discovery and evidence

- [x] 3.1 Add the motion-reversal task to the home task index and regenerate the search catalog
- [x] 3.2 Update interaction evidence and university physics course evidence while keeping the selected course lessons partial
- [x] 3.3 Run strict OpenSpec, complete static and browser release checks, update the assessment, queue and handoff log
- [x] 3.4 Commit and push the round, then verify Actions and the exact public revision. Current-main Actions #52323045332 passed all seven jobs. The public manifest is revision `d9025fa3` with `site_files_modified=false`, and the mechanics page plus linked local resources match SHA-256. Public Chromium 320px challenge, task entry and legacy anchor checks passed.
