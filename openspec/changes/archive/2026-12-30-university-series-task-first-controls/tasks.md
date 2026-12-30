## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for keyboard tabs, predictions, accessible controls, first-answer quiz and 320px layout.
- [x] 1.2 Run tests against the current page and record baseline failures. The new suite ran as 12 desktop/mobile cases and all 12 failed on the expected missing semantic tabs, task controls, quiz buttons and narrow layout.

## 2. Interaction implementation

- [x] 2.1 Convert the topic navigation and quiz options to semantic keyboard-accessible controls.
- [x] 2.2 Add three retryable short predictions and fold long explanations.
- [x] 2.3 Label experiment controls and expose synchronized Canvas/model summaries.
- [x] 2.4 Preserve five-question sampling, first-answer scoring, three-correct threshold and `series` completion key.
- [x] 2.5 Verify desktop/mobile behavior, 320px navigation clearance, existing model values and quiz completion boundary.

## 3. Evidence and delivery

- [x] 3.1 Register tests and refresh scan, queue, inventory, interaction evidence and assessment.
- [x] 3.2 Run full static checks, strict OpenSpec, Markdown link checks and focused browser regression.
- [x] 3.3 Push, verify Actions and public bytes, and archive. Actions #52766428265 passed all seven jobs. The public manifest is `7d56d06af658054c4c4415f543a294aabf00c7ec`; the series page SHA matches the local file.
