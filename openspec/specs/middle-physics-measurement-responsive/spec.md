# middle-physics-measurement-responsive Specification

## Purpose
Keep the selected middle-school motion, mass-density and buoyancy pages readable at narrow and intermediate widths, with complete values and units, titles separate from navigation and native control focus retained through panel updates. Preserve existing physics and practice behavior while keeping the bounded interface fix separate from unknown-density measurement, source coverage and learner attainment.

## Requirements

### Requirement: Keep selected parameter values and controls inside the visible panel
The motion and buoyancy pages SHALL show complete labels, values and units without horizontal panel scrolling in the selected parameter modes. Native ranges SHALL remain usable and have associated labels at narrow and intermediate widths.

#### Scenario: A narrow viewport previously clips the speed unit
- **WHEN** a learner views and changes speed at a supported narrow viewport
- **THEN** the full speed value and unit remain within the panel, keyboard changes update the existing display, and the panel does not gain horizontal overflow

### Requirement: Separate local navigation from actual title text
The three selected mass-density, motion and buoyancy pages SHALL keep their local navigation and title text spatially separate at narrow and wide viewports without changing other shared-navigation callers.

#### Scenario: Fixed navigation meets a centered narrow heading
- **WHEN** a learner opens a selected page at a narrow viewport
- **THEN** the actual title text does not intersect the navigation and both existing navigation links remain usable

### Requirement: Preserve behavior and verify the bounded fix
The change SHALL preserve calculation, practice completion, local history and existing motion navigation modes, retain active native range/button focus during parameter panel updates, expose liquid selection through native buttons and pressed state, include regression checks in the default browser path, and distinguish its page fix from source or learner attainment claims.

#### Scenario: A responsive check passes while course evidence is incomplete
- **WHEN** the selected layout and existing learning regressions pass
- **THEN** only the bounded page behavior is accepted and source coverage or whole-stage completion is not promoted

#### Scenario: Continuous native parameter keys update a rebuilt panel
- **WHEN** a learner uses Home and consecutive direction keys on a selected buoyancy range or activates a liquid button with Enter or Space
- **THEN** focus remains on the corresponding current control, values and existing physics displays update, and the liquid button reports its selected state

#### Scenario: Given-density exploration describes its actual operation
- **WHEN** a learner opens the buoyancy experiment panel
- **THEN** the heading and goal describe setting known densities and observing float states, without claiming a completed unknown-density measurement
