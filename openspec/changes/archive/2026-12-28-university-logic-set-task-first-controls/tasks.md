## 1. Baseline and regression-first coverage

- [x] 1.1 Record the current 320px view, mode changes, set slider limits, selection states, quiz timer behavior, and existing progress key
- [x] 1.2 Add desktop/mobile browser scenarios for semantic tabs, task-first modes, labels, value announcements, state persistence, quiz flow, and narrow layouts
- [x] 1.3 Run the new suite against the unmodified page and confirm it reproduces the identified gaps

## 2. Interaction changes

- [x] 2.1 Convert the five mode selectors to semantic keyboard-operable tabs and associate the active panel
- [x] 2.2 Add short task prompts, collapsed explanations, visible slider labels, dynamic announcements, and canvas summaries
- [x] 2.3 Preserve exploration and quiz state across mode changes, with explicit quiz navigation and unchanged completion rules
- [x] 2.4 Put controls before the canvas on mobile and verify 320px/390px layouts and touch targets
- [x] 2.5 Pass the desktop/mobile target suite and review the final screenshot

## 3. Integration and delivery

- [x] 3.1 Register the browser suite and update interaction evidence, inventory, risk index, assessment, and queue
- [x] 3.2 Pass full static checks, browser project coverage, browser matrix, all-page smoke, release browser checks, and strict OpenSpec validation
- [x] 3.3 Push and verify GitHub Actions, public revision, and target page SHA-256
- [x] 3.4 Archive the change and rerun post-archive checks
