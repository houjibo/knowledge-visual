## ADDED Requirements

### Requirement: Match P–V paths and energy values to explicit ideal-gas conditions

The lesson SHALL present isothermal, reversible adiabatic, isobaric and isochoric paths from the fixed initial state with consistent physical coordinates, signed work, energy balance, units and model conditions.

#### Scenario: Inspect the default expansion and constant-volume examples

- **WHEN** a learner selects each process
- **THEN** the work is approximately +1.099, +0.889, +2.000 and 0.000 kJ respectively
- **AND** the isochoric path remains at 10 L while its pressure changes
- **AND** the first law and reversible ideal-gas assumptions remain visible

### Requirement: Let learners inspect reversible expansion, compression and no-change limits

The lesson SHALL let a learner adjust the appropriate final-state quantity, keep the process constraint, and show work direction and heat or internal-energy changes without silently mixing units.

#### Scenario: Compress a gas or heat it at fixed volume

- **WHEN** final volume falls below the initial volume
- **THEN** work by the gas is negative and the arrow follows the process
- **AND** changing only the isochoric final pressure leaves work zero

### Requirement: Preserve inspectable native operation and static delivery

The lesson SHALL expose keyboard-operable mode and process controls, retain the selected trial across mode changes and resizes, and render readable graduated diagrams on narrow screens, direct static files and HTTP subpaths.

#### Scenario: Revisit a selected trial on a narrow screen

- **WHEN** a learner changes the trial, visits another mode and returns using the keyboard
- **THEN** the controls, diagram and numerical feedback describe the retained state without root overflow
- **AND** the P–V image stays still until an input or size change
