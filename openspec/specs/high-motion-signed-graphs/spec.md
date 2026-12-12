# high-motion-signed-graphs Specification

## Purpose

Present signed straight-line motion, its slopes and directed velocity areas with readings specific to each displayed model.

## Requirements

### Requirement: Draw signed motion with physical slopes and areas

The movement lesson SHALL draw both signs of displacement and velocity on labeled axes, include interior extrema, and render the displacement tangent and signed velocity areas in physical coordinates.

#### Scenario: Reverse and pass the origin

- **WHEN** the initial velocity is 2 m/s and the constant acceleration is −1 m/s²
- **THEN** the velocity crosses zero at 2 s and the displacement returns to zero at 4 s
- **AND** at 5 s the velocity is −3 m/s and the signed displacement is −2.5 m, with the negative part visible on each plot

### Requirement: Keep graph inputs and outputs specific to the displayed motion

The lesson SHALL synchronize slider labels, accessible figures and numerical outputs with the active motion, including the separate fixed three-stage example, after keyboard changes, mode switches and resizing.

#### Scenario: Change from adjustable to fixed motion and back

- **WHEN** the learner switches to the fixed nine-second motion with velocities 0, 4.5, 4.5 and 0 m/s at its segment boundaries
- **THEN** the end speed is zero, the displacement is 27 m, and the controls offered match that fixed model
- **AND** returning to the adjustable graph restores its inputs and corresponding readouts
