## Design Goal

Keep the learner's prediction and comparison tasks prominent. Let the learner open the longer rule explanation after seeing the results.

## Structure

1. Keep one concise note visible that identifies the examples as fictional and the classifier as a simple voting exercise.
2. Place the vote-count explanation, broader model limits and reference link in a closed native `details` element.
3. Keep all prediction cards and status messages visible as before.
4. Do not change the example data, rule calculation, answers, reveal sequence, progress or completion state.

## Interaction and Accessibility

- Use native `details` and `summary` for keyboard operation with Enter and Space.
- Give the summary a visible focus indicator and at least a 44px target height.
- Verify the initial collapsed state, unchanged predictions and 320px root width.

## Risks and Boundaries

The short visible note must retain the fictional-data and simple-rule limitations. The disclosure explains the current teaching model without implying that it represents real fruit recognition or general AI performance.
