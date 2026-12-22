# Design

## Progress events

Keep the current page slug and shared `PageProgress` API. Do not call activity tracking from initial rendering functions. Register side-length exploration from direct slider input, inverse checking only from an explicit button action, application completion only from a correct response, and custom computation only from an explicit valid calculation. Store activity names in a `Set` so repeated input or checking cannot inflate the count.

Three distinct activities remain the completion threshold. Existing behavior already uses three steps. The change makes those steps evidence-bearing and adds side exploration as a meaningful action. Hints, initial values, tab changes, and answer explanations are not eligible.

## Application response

Keep the five existing contextual problems and their order. Each problem declares a numeric expected result, unit, accepted tolerance, hint, and worked explanation. A learner enters a numeric answer. Blank, non-finite, and out-of-tolerance input returns retry feedback. Only a correct submission reveals the worked calculation. Moving to another problem clears the prior response and explanation.

The ladder problem expects 4 m, the display problem uses the nearest tenth of an inch, the route expects 10 km, the cable expects 13 m, and the baseball diagonal uses the nearest tenth of a meter. Tolerances follow these displayed precision levels.

## Tabs and compatibility

Use native buttons with `role=tab`, `aria-controls`, `aria-selected`, and one keyboard tab stop. Left/right arrows cycle through tabs and Home/End select the first/last. Keep existing `.tab`, `data-panel`, panel IDs, original URL, canvas routines, and shared math progress behavior.

## Verification

Browser regressions cover fresh load, hint use, wrong and corrected responses, idempotent credit, three distinct activities, persistence, keyboard navigation, and narrow viewport. Existing full-site static, browser project, and release group checks remain required. Direct `file://` access is checked because all dependencies are local.
