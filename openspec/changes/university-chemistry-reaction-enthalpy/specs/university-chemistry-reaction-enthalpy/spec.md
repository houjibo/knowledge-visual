## ADDED Requirements

### Requirement: Match relative state enthalpies and their signed difference

The lesson SHALL describe the given same-system relative enthalpies in kJ using a common reference, show their exact difference, and distinguish positive, negative and zero differences with appropriately bounded heat interpretations.

#### Scenario: Enter equal state values

- **WHEN** both state enthalpies have the same valid value
- **THEN** the diagram places them at the same height and reports zero net enthalpy change
- **AND** it does not label zero as heat absorption or imply no energy transfer along every possible path

### Requirement: Keep missing or invalid entries distinct from zero

The lesson SHALL accept decimal values within the stated range and precision, preserve drafts, and withhold numerical results for missing or invalid entries with specific field feedback.

#### Scenario: Clear the initial state

- **WHEN** a learner clears one enthalpy field or enters an invalid value
- **THEN** the lesson requests a valid entry without replacing it with zero
- **AND** the diagram does not retain a misleading old numerical result

### Requirement: Render a retained graduated state comparison through native static operation

The lesson SHALL keep its state diagram proportional, still and readable on narrow screens, preserve valid and invalid drafts across mode changes, and work using native keyboard input, direct files and HTTP subpaths.

#### Scenario: Revisit the comparison after resizing

- **WHEN** the learner changes mode or screen width and returns
- **THEN** the diagram and feedback use the retained input, units and shared scale without clipped levels or root overflow
