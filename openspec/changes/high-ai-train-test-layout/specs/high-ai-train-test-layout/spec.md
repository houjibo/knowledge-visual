## ADDED Requirements

### Requirement: Read both sample rows on a bounded feature axis
The page SHALL show the existing training and held-out sample rows, the current threshold, numeric ticks from zero to fourteen and an axis name that does not overlap the final tick, with readable labels at narrow and desktop widths.

#### Scenario: Read the same graph at four widths
- **WHEN** a learner opens the page at 320, 375, 768 or 1280 CSS pixels with device pixel ratio two
- **THEN** graph labels remain inside the graphic, each rendered label is at least ten CSS pixels high, the axis name is below the numeric ticks, and the page does not scroll sideways

### Requirement: Preserve the evaluation and viewed-data states
The page SHALL preserve the twelve given samples, manual threshold rule, initially hidden test labels, visible sample lists and the warning when previously viewed test data informs further threshold selection.

#### Scenario: Reveal, adjust and restore
- **WHEN** a learner reveals the result at eight, changes the threshold to seven and restores eight
- **THEN** the test result moves from two of four to three of four and back to two of four while its already-viewed warning remains visible after tuning

### Requirement: Keep static delivery and native input usable
The layout SHALL work through keyboard controls, direct file opening and an HTTP publication subpath, with visible diagram labels and existing progress behavior.

#### Scenario: Read a packaged lesson
- **WHEN** a learner opens the packaged file or publication subpath and uses the native controls
- **THEN** both sample groups, numeric axis, threshold and feedback use the same given data without a server-only dependency
