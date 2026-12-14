# university-center-of-mass-motion Specification

## Purpose
为大学力学页增加一维双质点质心运动交互，使学习者能追踪质量加权位置、总动量和质心加速度，并检验内部力相消、合外力控制质心运动的关系及模型边界。

## Requirements

### Requirement: Show the center-of-mass motion of a two-particle system

大学力学基础页 SHALL 提供一个独立的质心运动活动，呈现一维、恒质量的两个质点。活动 SHALL 显示两质点的位置和速度、质量加权质心位置、系统总动量与质心速度，并说明其固定初始条件及恒力假设。

#### Scenario: Change the mass weighting at the initial instant

- **WHEN** the learner sets `m₁ = 1 kg` and `m₂ = 3 kg` at `t = 0`, with fixed initial positions `x₁ = −2 m`, `x₂ = +2 m` and velocities `v₁ = +1 m/s`, `v₂ = −1 m/s`
- **THEN** the displayed center position is `x_cm = +1 m`
- **AND** the displayed center velocity is `v_cm = −0.5 m/s`, equal to total momentum divided by total mass

#### Scenario: Show equal and opposite internal forces cancelling

- **WHEN** the learner uses `m₁ = m₂ = 2 kg`, zero external force, a positive constant internal force on particle 1, and advances time
- **THEN** the two particles respond to equal and opposite internal forces
- **AND** the displayed center-of-mass acceleration remains zero while its position follows its initial velocity

#### Scenario: Change the net external force

- **WHEN** the learner sets `m₁ = m₂ = 2 kg`, applies `F_ext = +1 N` to particle 1, and sets the internal force on particle 1 to `+1 N`
- **THEN** the individual accelerations are `a₁ = +1 m/s²` and `a₂ = −0.5 m/s²`
- **AND** the center-of-mass acceleration is `a_cm = +0.25 m/s² = F_ext/(m₁ + m₂)`, independent of the internal force

### Requirement: Support an accessible prediction about internal forces

The activity SHALL provide a keyboard-operable prediction about the effect of changing an equal-and-opposite internal-force pair when the system's net external force is zero. An incorrect response SHALL provide a usable hint and allow retry; a correct response SHALL explain why the internal forces cancel in the system equation.

#### Scenario: Predict the center acceleration for an isolated pair

- **WHEN** the learner predicts the effect of changing the internal-force magnitude while the total external force remains zero
- **THEN** the correct response is that the center-of-mass acceleration stays zero
- **AND** incorrect responses provide a retryable hint distinguishing internal from external force

### Requirement: Keep the activity usable on a narrow screen

The activity SHALL expose labeled native keyboard-operable controls, readable computed values, and a perceivable diagram description. It SHALL avoid horizontal page overflow at viewport widths from 320 pixels through desktop sizes.

#### Scenario: Operate the model at a narrow viewport

- **WHEN** the learner opens the activity at 320 pixels and adjusts its controls with the keyboard
- **THEN** both particles, the center marker, equations, prediction feedback, and controls remain available without horizontal scrolling
