## Why

The university logic-and-sets page makes learners scroll through a canvas before reaching its controls on a phone. Its five main mode selectors are generic div elements. The set-size sliders have no associated labels, theory cards begin open, and the quiz changes questions after a timer. Returning to a mode resets its current exploration, while leaving the quiz loses the active answer state.

## What Changes

Improve the interaction flow in `math/uni/logic-set.html` and add focused desktop/mobile browser coverage. Keep the existing set formulas, truth-table results, mapping examples, condition examples, eight quiz questions, six-correct threshold, and `logic-set` progress key. Keep the page static and offline-capable.

## Capabilities

- Give all five modes semantic, keyboard-operable tabs and expose the selected tab's associated panel.
- Put a short action prompt before the controls in each exploration mode and collapse longer explanation by default.
- Associate the three set sliders with visible labels and announce their current meanings and values.
- Announce concise text summaries of the active canvas state, and expose the selected operation/example state.
- Preserve each exploration's inputs and selection when switching modes.
- Keep each quiz question's first answer and feedback across mode switches. Use explicit next-question and result actions, and record completion only after eight answers with at least six correct.
- Put the control panel before the canvas on narrow screens, retain usable touch targets, and prevent horizontal overflow at 320px and 390px.
