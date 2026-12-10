## Purpose

Keep the selected middle-school physics measurement candidate pages readable and operable at narrow and intermediate viewports, with complete parameter values and units inside their panels and local navigation separated from actual title text, while preserving existing calculations, practice records and source-coverage boundaries.

## ADDED Requirements

### Requirement: Keep motion parameter values and controls inside the visible panel
The motion page SHALL show complete labels, values and units without requiring horizontal panel scrolling in its concept, uniform-motion and graph modes. Native range controls SHALL remain usable at narrow and intermediate widths.

#### Scenario: A narrow viewport previously clips the speed unit
- **WHEN** a learner views and changes speed at a supported narrow viewport
- **THEN** the full speed value and unit remain within the panel, keyboard changes update the existing display, and the panel does not gain horizontal overflow

### Requirement: Separate local navigation from actual title text
The two selected pages SHALL keep their local navigation and title text spatially separate at narrow and wide viewports without changing other shared-navigation callers.

#### Scenario: Fixed navigation meets a centered narrow heading
- **WHEN** a learner opens either selected page at a narrow viewport
- **THEN** the actual title text does not intersect the navigation and both existing navigation links remain usable

### Requirement: Preserve behavior and verify the bounded fix
The change SHALL preserve calculation, practice completion, local history and existing motion navigation modes, include regression checks in the default browser path, and distinguish its page fix from source or learner attainment claims.

#### Scenario: A responsive check passes while course evidence is incomplete
- **WHEN** the selected layout and existing learning regressions pass
- **THEN** only the bounded page behavior is accepted and source coverage or whole-stage completion is not promoted
