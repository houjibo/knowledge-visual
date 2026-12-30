## 1. Baseline and tests

- [x] 1.1 Add desktop/mobile tests for semantic topics, four short tasks, accessible parameters, progress completion and 320px layout.
- [x] 1.2 Run baseline browser tests and record current semantic, task, control and mobile-order failures. The seven scenarios ran as 14 desktop/mobile cases and all 14 failed. Baseline also recorded duplicate `05-crystal` completion writes after revisiting the four topics.

## 2. Interaction implementation

- [x] 2.1 Convert topics and generated selection grids to native keyboard controls.
- [x] 2.2 Add four retryable short predictions and fold extended explanation.
- [x] 2.3 Label energy controls, synchronize relative values and expose dynamic Canvas summaries.
- [x] 2.4 Preserve visit-all completion and `05-crystal` progress while preventing duplicate completion writes.
- [x] 2.5 Verify desktop/mobile behavior, crystal data, relative-energy trend and 320px flow.

## 3. Evidence and delivery

- [x] 3.1 Register browser tests and refresh scan, queue, inventory, interaction evidence and assessment.
- [x] 3.2 Run full static checks, strict OpenSpec, Markdown link checks and focused browser regression. `npm run check:static` passed, including 556 strict OpenSpec items and 3,552 Markdown files / 4,602 local links. Focused Playwright passed 14/14 desktop/mobile cases.
- [x] 3.3 Push, verify Actions and public bytes, and archive. Actions #52766428265 passed all seven jobs. The public manifest is `7d56d06af658054c4c4415f543a294aabf00c7ec`; the crystal page SHA matches the local file.
