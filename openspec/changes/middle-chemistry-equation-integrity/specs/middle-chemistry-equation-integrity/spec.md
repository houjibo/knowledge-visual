## ADDED Requirements

### Requirement: Validate raw integer coefficients and the minimum ratio
The eight given problems SHALL accept only Arabic whole-number coefficient entries from one through twenty and the minimum positive integer ratio; missing, decimal, signed, exponential, out-of-range and unbalanced entries SHALL not earn valid-practice credit.

#### Scenario: Correct a fractional or nonminimum entry
- **WHEN** a learner checks fractional entries or a proportionally balanced but nonminimum integer set
- **THEN** the original entries remain visible, appropriate format or reduction feedback is given, and only a subsequent valid minimum ratio can pass

### Requirement: Count distinct valid problems and identify their substances
The page SHALL associate coefficient inputs with the corresponding substance and reaction side, expose keyboard focus and feedback, and count each of the eight different problems at most once in the current page session.

#### Scenario: Repeat a successful check and revisit tabs
- **WHEN** a learner repeatedly checks a solved problem, edits its entries or revisits the calculation and balance tabs
- **THEN** the recorded different-problem count does not increase from repeated success and a later invalid entry is not newly credited

### Requirement: Report completion storage truthfully without deleting history
The page SHALL attempt the existing topic completion only after at least three different valid problems and SHALL distinguish successful persistence from an in-memory result, provide retry after a failed write, and preserve prior topic records when the session is reloaded or edited.

#### Scenario: Retry a failed storage write
- **WHEN** the third different valid problem is passed while local storage cannot be written
- **THEN** the page says the current practice is complete but has not been saved, offers retry, and claims a saved record only after a successful write

### Requirement: Preserve dated source and material boundaries
The repair SHALL retain the earlier source and observation bodies and add an explicit current material binding without upgrading curriculum or learner attainment, repairing automatic worked-calculation labels, or presenting fixed mass animation as experiment evidence.

#### Scenario: Review current valid practice beside the old defect
- **WHEN** the corrected page is reviewed on desktop, narrow screens and static delivery paths
- **THEN** current valid and invalid operations bind the changed bytes separately from the earlier fractional false-completion record and its unchanged source statuses
