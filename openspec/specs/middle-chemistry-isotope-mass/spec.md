# middle-chemistry-isotope-mass Specification

## Purpose

Help pupils distinguish an isotope mass number from an element's standard atomic weight and relate the lesson to the selected composition topic.

## Requirements

### Requirement: Distinguish a particular nuclide from an element's tabulated value

The model SHALL obtain an individual nuclide's integer mass number from its proton and neutron counts and display the element's approximate abridged standard atomic weight separately. The learner SHALL be able to interpret the meaning of the tabulated value with feedback addressing the chosen explanation.

#### Scenario: Compare neutral chlorine atoms

- **WHEN** the learner changes from chlorine-35 to chlorine-37
- **THEN** the neutron count changes from 18 to 20, the mass number changes from 35 to 37, and 17 protons, 17 electrons and the same approximate tabulated value of 35.45 are visible
- **AND** the learner can distinguish an isotope count from a weighted average by answering the interpretation question

### Requirement: Keep periodic-table and model readings consistent and accessible

The page SHALL present the table of the first twenty elements with group-aligned cells, pointer and keyboard selection, and isotope-qualified neutron counts. It SHALL preserve the existing modes and completion behavior when exploring the comparison.

#### Scenario: Read carbon and select a noble gas

- **WHEN** a learner selects carbon-12 in the model and selects helium in the first period and eighteenth group
- **THEN** carbon displays 6 protons, 6 neutrons, 6 electrons and mass number 12, and selecting helium by pointer or keyboard produces the same helium-4 details

#### Scenario: Use a narrow screen or a static package

- **WHEN** the learner opens the model in a narrow viewport, as a local file, or under a site subpath
- **THEN** the learner can operate the comparison, read its feedback and return to the existing activities

### Requirement: Preserve the evidence boundary of the selected composition topic

The curriculum record SHALL preserve the source edition, reviewed printed pages, separate content and academic requirements, and current learner-visible materials for each bounded judgment.

#### Scenario: Compare a simulated observation with a required experiment

- **WHEN** a learner runs the existing water illustration and reads its supplied conclusion
- **THEN** the record can cite a composition example while retaining hands-on execution and independent reasoning as outstanding evidence
