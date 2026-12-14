# university-mechanics-motion-display Specification

## Purpose
This capability keeps the university mechanics motion display mathematically consistent and its controls inspectable across viewport sizes and return navigation.

## Requirements

### Requirement: Keep motion parameters and signed diagrams consistent

The mechanics activity SHALL use the selected initial speed, acceleration and observation time for its equations, numeric readings, graduated position plot and velocity-time plot, including negative positions and travel beyond ten metres.

#### Scenario: Follow a reversing particle

- **WHEN** the learner selects initial velocity 1 m/s, acceleration −2 m/s² and time 2.20 s
- **THEN** the position is −2.64 m and the velocity is −3.40 m/s
- **AND** the plotted particle and velocity point match those signed coordinates on visible scales

### Requirement: Show the stated projectile with consistent coordinates

The projectile activity SHALL use the displayed initial speed at 45 degrees, neglect air resistance, use upward-positive vertical coordinates and 9.8 m/s² downward acceleration, draw equally scaled spatial axes, and stop at first ground contact.

#### Scenario: Observe the apex and landing

- **WHEN** the learner selects 10 m/s and locates the apex and flight endpoint
- **THEN** the coordinates agree with the initial velocity components and gravity
- **AND** vertical velocity is zero at the apex and vertical position is zero at landing

### Requirement: Provide inspectable native motion controls

The activity SHALL start paused, support native keyboard playback, pause, restart and observation-time controls, preserve the current trial on returning from another theme, and keep its controls and readings within a 320-pixel viewport.

#### Scenario: Pause and revisit the trial

- **WHEN** the learner pauses, locates a time, resizes the view and visits another theme before returning
- **THEN** the selected trial remains paused with the same parameters and observation time
- **AND** no superseded motion loop continues to repaint the view
- **AND** the fixed back/home navigation stays clear of the heading at 320 pixels

#### Scenario: Keep navigation clear while scrolling a narrow viewport

- **WHEN** the learner scrolls a 320-pixel viewport from the heading to the motion plot
- **THEN** the back/home navigation scrolls out with the document instead of covering the plot
