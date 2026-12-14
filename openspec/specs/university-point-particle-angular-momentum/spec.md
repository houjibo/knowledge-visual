# university-point-particle-angular-momentum Specification

## Purpose
为大学刚体页面增加范围明确的二维质点角动量活动，帮助学习者连接位置、动量、有符号力臂与方向判断，并说明固定观察点、匀速直线运动和无外力的模型边界。

## Requirements

### Requirement: Show angular momentum of a point particle about a fixed point

The university rigid-body page SHALL provide a separate learner-visible activity for a point particle moving at constant speed along a straight horizontal path relative to a fixed observation point. The activity SHALL state its two-dimensional and no-external-force assumptions, show the position vector and momentum direction, and calculate the signed angular momentum from `L = r × p`.

#### Scenario: Move along one path while keeping angular momentum constant

- **WHEN** the learner changes the particle's position along the same path while mass, speed, and signed path offset remain fixed
- **THEN** the displayed position changes along that path
- **AND** the displayed `L_z = -bmv` and its direction remain unchanged

#### Scenario: Reverse the path's side relative to the observation point

- **WHEN** the learner changes the signed path offset from positive to negative while mass and speed stay positive
- **THEN** the displayed angular momentum changes sign and points to the opposite side of the motion plane
- **AND** a zero offset displays zero angular momentum

### Requirement: Support a keyboard-operable direction prediction

The activity SHALL let the learner answer and check a fixed direction prediction using a native keyboard-operable control, then provide a concise explanation using the right-hand rule and the displayed sign convention.

#### Scenario: Check the positive-offset direction

- **WHEN** the learner predicts angular momentum for motion in `+x` along a path `b = +1 m` above `O`, with `m = 2 kg` and `v = 3 m/s`
- **THEN** the correct result is `L_z = -6 kg·m²/s`, directed into the screen
- **AND** an incorrect choice provides a usable hint before the learner retries

### Requirement: Keep the activity within a narrow viewport

The activity SHALL expose labeled native controls and readable numeric values and SHALL avoid horizontal page overflow at viewport widths from 320 pixels through desktop sizes.

#### Scenario: Explore on a narrow screen with keyboard controls

- **WHEN** the learner opens the activity at 320 pixels and changes its sliders with the keyboard
- **THEN** the diagram, controls, result, and prediction feedback remain available without horizontal scrolling
