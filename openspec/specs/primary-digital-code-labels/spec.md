# primary-digital-code-labels Specification

## Purpose

Help primary pupils look up different stationery packs by their demonstration trade item numbers, compare a copied check digit with the label and read a matching EAN-13 symbol.

## Requirements

### Requirement: Read a consistent label

The existing primary mathematics digital codes lesson SHALL represent each sample pack with a stable, valid demonstration GTIN-13 and a matching EAN-13 symbol, explain the prefix and allow the learner to look up that pack by its number.

#### Scenario: Compare two pack sizes

- **WHEN** a learner reads the label, looks up a pack, moves to a different pack size and later revisits the first label
- **THEN** the two pack sizes have distinct identifiers, the original label is reproducible, and each symbol decodes to its accompanying thirteen digits

#### Scenario: Interpret the prefix

- **WHEN** the learner reads the explanation or encounters the barcode question in the mixed quiz
- **THEN** the activity identifies 952 as a demonstration prefix and directs the learner to the package origin marking for information about production location

### Requirement: Test the copied digit

The lesson SHALL allow the learner to change the check digit of a copied example, inspect the alternating-weight calculation and obtain feedback on the current copy independently of the printed label.

#### Scenario: Correct one digit

- **WHEN** the learner checks an incorrect final digit and then substitutes the correct digit
- **THEN** the two results show their respective totals, identify whether the total ends in zero and leave the original symbol intact

#### Scenario: Change context

- **WHEN** the learner changes the copied digit or moves to a fresh label
- **THEN** previous feedback clears, the current label remains operable by keyboard on a narrow screen, and an empty choice cannot pass
