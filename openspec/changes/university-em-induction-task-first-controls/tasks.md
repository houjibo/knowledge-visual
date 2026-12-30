## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for semantic tabs, task predictions, accessible controls, quiz integrity and 320px priority.
- [x] 1.2 Run the tests against the current page and record baseline failures. The seven new cases ran as 14 desktop/mobile cases and all 14 failed on missing semantic tabs, prediction tasks, labelled model controls, one-round first-answer quiz flow and mobile task-first layout.

## 2. Interaction implementation

- [x] 2.1 Convert topics and Maxwell equation choices to semantic keyboard controls.
- [x] 2.2 Add retryable Faraday and eddy-current prediction tasks and fold long explanations.
- [x] 2.3 Add accessible position and model controls, synchronized units, Canvas summaries and mobile task-first ordering.
- [x] 2.4 Enforce one-round eight-question first-answer scoring and preserve the `em-induction` progress key at 7/8.
- [x] 2.5 Verify model behavior, animation state, desktop/mobile flow and 320px layout.

## 3. Evidence and delivery

- [x] 3.1 Register browser tests and refresh scan, queue, inventory, interaction evidence and assessment.
- [x] 3.2 Run full static checks, strict OpenSpec, Markdown link checks and focused browser regression. `npm run check:static` exited 0, strict OpenSpec and site checks passed, and the 14 desktop/mobile regressions passed.
- [ ] 3.3 Push after the preceding deployment is verified, confirm Actions and public bytes, archive the change and rerun checks.
