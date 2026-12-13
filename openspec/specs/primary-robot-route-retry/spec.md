# primary-robot-route-retry Specification

## Purpose

Let pupils revise and retest their own seven-step program on the robot map, with clear rerun, end-of-route and example-restore feedback.

## Requirements

### Requirement: Retry the pupil's actual program

The robot activity SHALL preserve all seven chosen directions when returning to its starting square and restore the supplied program only when the pupil chooses the clearly labelled example action.

#### Scenario: Revise a failed route

- **WHEN** a pupil replaces a blocked program with four right moves and three up moves, returns to the start and runs the program
- **THEN** the seven revised instructions remain visible and the robot reaches column five, row one using those instructions

#### Scenario: Modify an instruction during or after a run

- **WHEN** the pupil changes any direction after a step, during automatic playback or after reaching the target
- **THEN** the activity cancels the old execution, returns to column one, row four and starts the current program at step zero

### Requirement: Report the end of the current run

The activity SHALL report the outcome on the last executed instruction and keep a past saved completion independent of the current route.

#### Scenario: A program runs out without reaching the goal

- **WHEN** the seventh move ends on a square other than the target
- **THEN** the page shows that the route is exhausted, prevents further execution and allows the pupil to revise or retry

#### Scenario: Replay following a saved success

- **WHEN** a pupil who previously reached the target returns to the start or restores the example
- **THEN** the new run has zero executed steps and the existing saved achievement remains visible
