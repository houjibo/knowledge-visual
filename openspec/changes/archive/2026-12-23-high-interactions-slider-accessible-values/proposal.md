# Proposal: Make interaction sliders accessible and keep equilibrium values valid

## Why

The high-school interactions page presents visible labels next to eight native range controls, but those labels are not associated with the inputs. Assistive technology may therefore announce an unnamed slider. The spoken value also omits units such as newtons, degrees, and kilograms.

The concurrent-force equilibrium mode has a separate range mismatch. Its left angle starts at 135° while the slider maximum is 85°. Browsers clamp the native range input to 85° while the page still displays 135°. The resulting default tension calculation also divides by a value near zero.

## What Changes

Associate every range control in force composition, force decomposition, and concurrent-force equilibrium with its visible label. Expose a unit-bearing accessible value and keep it synchronized with the visible readout when the slider changes. Keep the force-composition and force-decomposition magnitudes in separate mode state so their sliders and drawings cannot disagree. In concurrent-force equilibrium, define both rope angles relative to the vertical, initialize both at 45°, keep their 15°–85° ranges, and calculate rope tensions and drawing directions from the same angles. Verify the two tension vectors and weight sum to zero independently.

## Out of scope

This change does not alter the composition or decomposition force model, lesson completion, or curriculum mappings. It does not claim a complete screen-reader audit of the page.
