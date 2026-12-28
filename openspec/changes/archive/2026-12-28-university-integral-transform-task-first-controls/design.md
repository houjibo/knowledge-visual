## Context

See [proposal.md](proposal.md) for the user problem and [spec](specs/university-integral-transform-interactive-learning/spec.md) for observable behavior. The current experience is a standalone Canvas page with DOM controls rebuilt by `updatePanel`; its five modes and answer choices are custom `div` elements. Keep the existing static-file delivery, shared university math progress helper and original mode data.

## Goals / Non-Goals

**Goals:**

- Keep the current five-mode learning route, waveform presets, six-question bank and progress key while making each mode independently operable and readable.
- Make the displayed mathematics and controls agree, especially the fixed region of convergence and negative Fourier coefficients.
- Put a useful first action ahead of long explanations and the tall Canvas on narrow screens.

**Non-Goals:**

- Replacing Canvas, adding a framework or runtime dependency, rewriting the mathematics course, changing shared progress storage, or claiming real-device or learner-outcome evidence.

## Decisions

1. **Use native buttons as a roving-focus tablist.** This preserves click and keyboard activation, selected-state exposure and the existing five mode names. A larger tab framework would add runtime weight without improving this single static page.
2. **Put the panel first in DOM order and assign desktop grid areas.** Desktop continues to show the graph on the left and controls on the right. At narrow widths both visual and reading order place the controls first, avoiding CSS-only reordering for assistive technology.
3. **Keep long explanations in native `details`.** Each exploration mode receives one brief action prompt. Existing formulas and explanatory content remain available by keyboard without occupying the initial task area.
4. **Model the Laplace example as one causal exponential.** The page already compares against `e⁻ᵗu(t)`, whose transform is `1/(s+1)` and ROC is `Re(s)>-1`. The plot will keep that boundary fixed while σ is an evaluation line. Outside the ROC, the page will identify non-convergence instead of drawing a valid magnitude.
5. **Store quiz state by question, separate from rendered nodes.** The first answer determines the existing completion rule. Explicit previous/next/result actions replace the timer, and mode rerenders read the saved answer map. Retake is the only action that starts a fresh round.
6. **Keep Fourier/synthesis counts independent and fit all six spectrum rows.** Negative Fourier coefficients affect phase as well as amplitude. Spectrum row geometry will reserve a bounded area between its composite plot and amplitude chart so the six-component control limit is visible in the canvas. Each component's settings live in a keyboard-expandable group, with the first group open initially and a newly added group opened for immediate editing.
7. **Respect reduced-motion preference.** Render a stable current frame without scheduling continuous animation when the system requests reduced motion, and resume the loop if that preference is later turned off.

## Risks / Trade-offs

- **A six-component spectrum panel is tall on phones** → keep the task concise, preserve ordinary document scrolling and avoid an internally clipped panel.
- **Canvas alone cannot communicate a plot** → add a short live text summary for active values and ROC state, while leaving the graph image available visually.
- **Automated keyboard checks cannot prove complete screen-reader usability** → document manual screen-reader and real-device testing as outstanding evidence.
- **Reduced-motion automation verifies scheduling and preference changes, not vestibular comfort for every animation** → keep the motion simple and record device-level review as outstanding.
- **Correcting the generic pole-zero example narrows the Laplace illustration** → name the single causal signal explicitly and retain the broader relation/application explanation in collapsed content.

## Migration Plan

No stored data migration is needed. Keep the `integral-transform` progress key, source URL and static relative resource paths. If rollback is needed, revert this page, its focused browser test and their registration/evidence changes together. Archive the OpenSpec change only after focused, static, browser and deployment checks pass.

## Open Questions

None.
