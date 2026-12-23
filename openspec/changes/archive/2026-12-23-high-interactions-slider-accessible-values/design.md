# Design

## Control semantics and equilibrium model

Keep all eight controls as native range inputs. Add a `for`/`id` association for each visible Chinese label. Initialize `aria-valuetext` with a spoken value and unit, then update it in the same input handler that updates the visible value. Keep each native numeric `min`, `max`, and `step` unchanged.

| Mode | Control | Spoken value format |
|---|---|---|
| Force composition | F₁ magnitude, F₂ magnitude | `N 牛顿` |
| Force composition | Angle θ | `N 度` |
| Force decomposition | Angle θ | `N 度` |
| Force decomposition | Force F | `N 牛顿` |
| Concurrent-force equilibrium | Mass m | `N 千克` |
| Concurrent-force equilibrium | Rope angles α and β | `N 度` |

In the equilibrium mode, α and β are the acute angles from vertical for the left and right ropes. Initialize both to 45°. The left tension direction is `(-sin α, cos α)` in Cartesian coordinates and the right tension direction is `(sin β, cos β)`. For weight `G = 10m`, solve the two component equations to obtain `T₁ = G sin β / sin(α + β)` and `T₂ = G sin α / sin(α + β)`. The range 15°–85° keeps the denominator positive.

Keep composition magnitudes (`f1Mag`, `f2Mag`) independent from the decomposition magnitude (`decomposeForce`). Each mode's slider must initialize from and update only its own state.

Render the rope anchors from the same angle values as the equations. Draw each support point independently so angle changes do not require the anchors to remain at the same height. Keep the weight and tension arrows directionally aligned with the rope geometry.

## Verification

Use Playwright accessibility roles to verify each slider's accessible name and unit-bearing `aria-valuetext`. Use ArrowRight to verify the accessible value and visible readout change together. In the equilibrium mode, independently resolve the two tension magnitudes from the x/y component equations and verify force residuals after changing mass and both angles. Retain existing interaction and progress tests. Test both desktop and mobile projects at 320px for horizontal overflow.

Automated browser checks confirm DOM semantics and keyboard behavior. They do not replace a screen-reader and browser combination audit.

The force-balance invariant follows the first condition for equilibrium, where the vector sum of external forces is zero. See [OpenStax College Physics for AP Courses 2e, Section 9.1](https://openstax.org/books/college-physics-ap-courses-2e/pages/9-1-the-first-condition-for-equilibrium).
