## ADDED Requirements

### Requirement: Distinguish equation coefficients from relative masses and mass-ratio weights
The five given examples SHALL present separate balanced coefficients, relative masses computed from the stated approximate atomic values and their mass-ratio products, with the selected reaction and complete-reaction conditions stated clearly.

#### Scenario: Calculate water from hydrogen
- **WHEN** a learner selects hydrogen and water with a known hydrogen mass of 2 g
- **THEN** the example distinguishes coefficients 2 and 2, relative masses 2 and 18, weights 4 and 36, and the automatically derived result 18.00 g

### Requirement: Validate complete finite positive mass values and display nonzero results truthfully
The examples SHALL validate the complete raw decimal or scientific notation, require a finite positive value and a finite positive representable result, and clear stale derivations when inputs or selected substances change.

#### Scenario: Enter very small or excessively large masses
- **WHEN** a positive small result would round to zero at two decimal places or an input produces an unrepresentable result
- **THEN** a representable nonzero result uses an appropriate scientific display, while an out-of-range calculation gives explicit feedback and does not display Infinity or increment a successful demonstration count

### Requirement: Describe automatic derivations without independent-answer credit
The calculation area SHALL label automatic demonstrations and their count truthfully, provide named keyboard-operable controls and a clear reset, and SHALL NOT award answer accuracy or topic completion for requesting a derivation.

#### Scenario: Repeat and reset a given calculation
- **WHEN** a learner requests the same valid derivation twice and clears the current demonstrations
- **THEN** only the demonstration count changes and resets, with no claimed independent answer score or change to prior topic completion

### Requirement: Preserve the coefficient repair and dated evidence boundaries
The update SHALL preserve the eight given coefficient problems, valid distinct-problem completion, mass animation and historical source and observation bodies, and bind the changed calculation resources separately without upgrading curriculum or learner attainment.

#### Scenario: Revisit balancing after viewing a mass example
- **WHEN** a learner returns from an automatic calculation to valid coefficient practice or reloads a prior completed page
- **THEN** coefficient behavior and historical storage remain consistent and the new calculation evidence is recorded separately from the earlier known labeling and numeric defects
