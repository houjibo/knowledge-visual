## ADDED Requirements

### Requirement: Keep supplemental chemistry experiments discoverable without expanding them at entry

The two supplemental inquiry and separation activities MUST start collapsed in native disclosures. Their visible shortcut links MUST open the matching disclosure and move focus to its named section. A direct fragment to either activity MUST reveal and focus that activity. Opening or closing a disclosure MUST NOT mark a course activity complete.

#### Scenario: Learner opens the inquiry activity from its shortcut

- **WHEN** the learner activates the visible inquiry-process shortcut
- **THEN** the inquiry disclosure opens
- **AND** focus moves to the named inquiry section
- **AND** its existing controls remain available

#### Scenario: Learner follows a direct fragment link

- **WHEN** the page loads or navigates to the separation activity fragment
- **THEN** the separation disclosure opens
- **AND** the target section is visible and focusable

#### Scenario: Learner uses native disclosure controls on a narrow screen

- **WHEN** the learner toggles either summary with Enter or Space at 320px
- **THEN** the corresponding activity opens or closes
- **AND** the visible summaries and links remain within the viewport
