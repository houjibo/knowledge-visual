## Approach

Keep the work inside the existing static HTML page. Preserve the current instructional calculations and examples. Change the surrounding controls, state lifecycle, and explanation presentation.

The mode strip will use native buttons with `tablist`, `tab`, and `tabpanel` relationships. Arrow keys move between modes, with Home and End selecting the first and last mode. The active tab will be the only tab stop, and the panel will identify it with `aria-labelledby`.

Each of the four exploration modes will start with one short action prompt. Existing explanatory cards will remain available inside native `details` elements that start closed. Visible slider labels will use `for` and `id` relationships. Dynamic range values will provide a concise `aria-valuetext`. The canvas will receive an image role and an updated label describing the current operation and result. Selected set operation, mapping type, and condition type will expose their active state with `aria-pressed`.

Mode entry will render existing model values instead of restoring defaults. The set, truth-table, mapping, and condition variables will keep their current values between mode switches. Quiz state will retain the current index, first answer for each item, score, and feedback. Answer buttons will lock after a first answer. A visible next button will advance after the learner has read feedback. The final result action will remain explicit. The existing eight-item bank, six-correct completion threshold, and progress key will stay unchanged.

At narrow widths the panel will precede the canvas. Range rows will be allowed to shrink so labels, inputs, and numeric values remain within the panel. Buttons and slider hit areas will be at least 44 CSS pixels high.

## Risks and boundaries

- Mode switching must not reinitialize state or start competing animation work. Current page drawing is event-driven, so the change will not add a timer or animation loop.
- Set overlap remains clamped to the smaller set size. The displayed formula and result will continue to use the same values.
- Canvas summaries describe the existing diagram. They do not claim that the illustrative geometry is proportional to set cardinalities.
- Automated browser assertions do not replace a real screen-reader or learner trial. Those remain explicit follow-up limits.

## Verification

Add a desktop/mobile browser suite before editing the page. It will cover tab keyboard behavior, task-first and collapsed explanations, slider labels and announcements, mode-state persistence, selected state and canvas descriptions, quiz answer persistence and completion thresholds, and narrow-screen order and overflow.

Run the target suite, browser project collection check, full static checks, full browser matrix, all-page smoke suite, release browser suite, and strict OpenSpec validation. Review 320px and 390px screenshots. After push, verify GitHub Actions, the public release revision, and the target page bytes.
