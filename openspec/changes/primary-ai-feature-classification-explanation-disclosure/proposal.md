## Why

The feature-classification lab already lets learners inspect labeled examples, make a prediction, compare the selected clue and review rule votes. The closing panel repeats how the majority rule works and contains several paragraphs about the simulation limits. This explanation is useful when requested, while the short synthetic-data boundary should remain visible during the experiment.

## What Changes

- Keep the fictional-example and simple-rule boundary visible in one short note.
- Move detailed vote counting, model limits and the reading link into a native disclosure.
- Add keyboard and narrow-screen coverage while confirming predictions remain unchanged.

## Capabilities

### New Capabilities
- `primary-ai-feature-classification-explanation`: specifies a short visible boundary and an on-demand explanation of the simple voting rule.

### Modified Capabilities

None.

## Impact

- Affects `ai/primary/feature-classification-lab.html` and its existing browser tests.
- Updates the interaction scan, queue and assessment record.
- Leaves training examples, classification votes, label reveal, progress state and completion logic unchanged.
