## Context

See [proposal.md](proposal.md) for the evidence and learner gap. `physics/uni/mechanics.html` is a single-file canvas page with a `render()` mode dispatcher, existing animation modes, and a separate five-question quiz. It already has a pure kinematics asset and mode-specific browser tests. The new mode must stop cleanly when switching away and leave momentum, kinematics, energy, quiz progress, and their saved state intact.

## Goals / Non-Goals

**Goals:**
- Keep the new calculation deterministic and independently testable outside the DOM.
- Show the weighted center at each selected time and distinguish the particles' acceleration from the center's acceleration.
- Make force directions and assumptions explicit so `F_ext` cannot be confused with the internal pair.
- Preserve direct static-file and existing site-subpath operation.

**Non-Goals:**
- Continuous mass distributions, rods requiring integration, more than two particles, variable mass, non-constant forces, multidimensional motion, and rigid-body rotation.
- Reworking the existing mechanics animation loop or general quiz/progress model.

## Decisions

- Add a separate native-button mode to the existing mechanics page instead of creating another page. The gap belongs with its existing particle mechanics lessons, and this avoids introducing a second navigation entry and page-level progress surface.
- Use a pure model with explicit parameters `m1`, `m2`, `externalForce`, `internalForce`, and `time`. Initial states are fixed at `x₁(0)=-2 m`, `x₂(0)=+2 m`, `v₁(0)=+1 m/s`, and `v₂(0)=-1 m/s`; the constant external force acts only on particle 1 and the constant internal force on particle 1 is paired with its negative on particle 2. Thus `a₁=(F_ext+F_int)/m₁`, `a₂=−F_int/m₂`, and `a_cm=F_ext/(m₁+m₂)` can be checked independently.
- Let a labeled time slider choose the instant rather than adding an animation clock. The equations and canvas then share exactly one deterministic state, which supports keyboard operation and stable regression tests.
- Include one native-control prediction with feedback inside the new mode. Keep it separate from the existing persistent five-question quiz so it cannot change or save that quiz's score.
- Test numerical invariants with Node and user-visible values, keyboard flow, mode return, and widths with Playwright in both configured projects.

## Risks / Trade-offs

- **The fixed 1D, two-particle example can be mistaken for the full center-of-mass topic** → State its assumptions and excluded continuous, rotating, and multidimensional cases in the interface, source audit, and map.
- **The force pair or sign convention can be reversed** → Label the internal force as acting on particle 1, display the opposite force on particle 2, and test `m₁a₁ + m₂a₂ = F_ext` across an independent parameter matrix.
- **Existing animated modes may keep drawing after switching** → Use the page's existing cancellation path and test that the new mode remains stable and the old momentum mode still starts on return.

## Migration Plan

No data migration is needed. Add the model and mode, run its model/browser tests and the repository checks, then update the source crosswalk after the implementation commit is fixed. Push the implementation, verify CI and public resources, record delivery evidence, and archive the OpenSpec change after delivery succeeds.
