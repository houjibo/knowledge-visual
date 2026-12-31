# Proposal

## Why

The information-minimization exercise already lets learners remove five unnecessary fields, but the task competes with a long explanation and does not show a visible cleanup goal. The page is 3,737px tall at a 320px viewport and contains 990 visible characters before interaction.

## What Changes

Keep the synthetic book-recommendation experiment and make the five-field cleanup the clear, playful task. Add a native progress meter and completion treatment, show which choices do not change the recommendation, and move the longer reasoning steps into a native disclosure. Keep source links and a short privacy boundary visible.

## Out of scope

Do not collect real personal information, add network requests, persist field or recommendation choices, or change the recommendation rule, completion threshold, progress key, curriculum claims or source links.

## Validation

Verify the old page fails the new task-first checks. Cover progress, unchanged recommendations, non-persistence, native keyboard disclosure, 320px overflow and existing privacy safeguards on desktop and mobile. Run the relevant AI tests, static checks, full browser and release suites, scan the 396-topic site and verify the published page.
