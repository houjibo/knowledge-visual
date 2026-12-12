## ADDED Requirements

### Requirement: Preserve phase-specific data and the stated thermochemical amount basis

The activity SHALL use its explicitly selected reference data, distinguish liquid and gas water, multiply molar formation enthalpies by the given amounts, and report the corresponding total enthalpy change in kJ with standard-state and heat-interpretation limits.

#### Scenario: Compare methane combustion products

- **WHEN** the learner changes from liquid to gas water among the given records
- **THEN** the respective total changes are −890.31 and −802.31 kJ for the listed amounts
- **AND** the source assessment and phases remain visible without claiming that standard reference gas water is the stable room-temperature phase

### Requirement: Let learners enter, revise and recheck weighted enthalpy answers

The activity SHALL require the learner's reactant sum, product sum, total difference and thermal classification, give bounded feedback, preserve separate drafts, and revoke the current solved state when an answer changes.

#### Scenario: Correct a missing stoichiometric multiplier

- **WHEN** an entered weighted sum omits a listed amount multiplier
- **THEN** checking identifies the field and allows correction
- **AND** inspecting the worked arithmetic alone does not mark the record or whole topic complete

### Requirement: Explain the selected Hess relation and nonzero cycle legs

The activity SHALL connect the two combustion records through the two-mole vaporization change and retain the positive and negative legs of the water cycle separately from its zero net difference.

#### Scenario: Check the closed water cycle

- **WHEN** the learner checks the same liquid-water initial and final states
- **THEN** the net enthalpy change is zero while the given vaporization and condensation legs are +44.00 and −44.00 kJ
- **AND** the lesson does not infer that each leg has no heat effect

### Requirement: Retain native and static learning operation

The activity SHALL support keyboard entry and selection, readable narrow-screen tables and diagrams, state-preserving mode changes, direct files and HTTP subpaths, while retaining the adjacent P–V and relative-enthalpy activities.

#### Scenario: Return to a revised record

- **WHEN** a learner visits another record or activity and returns after resizing
- **THEN** the draft and truthful checked state are retained with no root overflow or stale result
