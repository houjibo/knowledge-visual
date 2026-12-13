## ADDED Requirements

### Requirement: Show a readable parameter-to-output diagram
The neuron page SHALL show its two inputs, corresponding weights, bias, weighted sum and sigmoid output with readable labels at widths from 320 CSS pixels, without clipping labels or overflowing the page.

#### Scenario: Narrow diagram inspection
- **WHEN** the page is viewed at 320 CSS pixels
- **THEN** every diagram text label is at least 12 rendered CSS pixels, remains within the drawing, and preserves the two input paths and activation direction

### Requirement: Keep diagram and numeric state synchronized
The diagram and its accessible description SHALL match current parameters and calculated values, and SHALL clear previous results when parameters change or defaults are restored.

#### Scenario: Edit after calculation
- **WHEN** the learner changes a parameter after calculating
- **THEN** parameter labels update immediately while diagram values, metrics and expanded result formulas return to the uncalculated state

### Requirement: Preserve the existing forward-calculation contract
The page SHALL retain its five parameter ranges, formula, keyboard controls, topic key, existing storage behavior and historical records, without claiming independent prediction or training was added.

#### Scenario: Reset a previously recorded topic
- **WHEN** the learner restores default parameters and reloads
- **THEN** the diagram and numeric outputs are uncalculated and the existing local topic record is retained

### Requirement: Retain dated evidence and bind the reviewed current page
The review SHALL preserve the dated source and prior small-text evidence, explicitly bind the changed page and unchanged resources, and separately complete visual, package, default and public validation.

#### Scenario: Current diagram evidence is accepted
- **WHEN** the revised page has new resource bytes
- **THEN** a current review records actual new desktop and narrow-screen images while prior observations and source/material statuses remain unchanged
