# middle-chemistry-formula-notation Specification

## Purpose

Help pupils check the notation and relative mass of a specified ionic or molecular substance.

## Requirements

### Requirement: Check the notation of a specified substance

The builder SHALL present the valence sum and check the composition and conventional formula for the selected substance. Learners SHALL be able to add and remove counts using native controls and read the feedback inline.

#### Scenario: Correct sodium chloride

- **WHEN** a learner selects two sodium and two chlorine entries for sodium chloride
- **THEN** the sum is zero and feedback explains the 1∶1 ratio, NaCl and the meaning of 2NaCl
- **AND** reducing each entry to one yields the conventional formula

#### Scenario: Keep the atoms in a molecule

- **WHEN** a learner compares HO and H₂O₂ for hydrogen peroxide
- **THEN** both sums are zero using oxygen at −1 and only H₂O₂ has the atom counts of one specified molecule

#### Scenario: Study an unspecified composition

- **WHEN** free combination produces a zero sum using the displayed example valences
- **THEN** the learner can read the sum and the need for evidence of a specific substance and its composition

### Requirement: Name the quantity calculated from the chemical formula

The mass exercise SHALL distinguish the relative formula mass of its ionic examples from the relative molecular mass of molecular examples using the stated rounded classroom weights.

#### Scenario: Compare salt, a carbonate and two molecules

- **WHEN** the learner selects NaCl, CaCO₃, CO₂ and glucose
- **THEN** the first two use relative formula mass and the latter two give the mass for an entire molecule with its actual subscripts

#### Scenario: Preserve existing learning records

- **WHEN** a learner builds formulas, then answers the existing quiz
- **THEN** construction alone contributes no completion credit and the established quiz threshold still records completion
