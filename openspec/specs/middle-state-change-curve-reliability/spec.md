# middle-state-change-curve-reliability Specification

## Purpose
Keep the middle-school pure-water phase diagram scientifically consistent at standard atmospheric pressure, preserving constant-temperature melting, boiling, condensation and freezing stages across elapsed-time and stage changes. Retain stable native controls, honest qualitative timing, readable narrow-screen parameters and unchanged existing practice. This bounded teaching model does not claim physical experimental data, full curriculum coverage or learner attainment.

## Requirements

### Requirement: Keep finite phase curves scientifically consistent
The page SHALL present bounded heating and cooling diagrams for pure water at standard atmospheric pressure, with distinct solid/liquid/gas and coexistence stages and constant temperatures at 0 and 100 Celsius. Sampling and large elapsed-time steps SHALL preserve both plateau endpoints and SHALL NOT use expired global-time windows to skip a phase.

#### Scenario: Heating crosses the boiling boundary
- **WHEN** a learner plays or advances the finite heating demonstration through 100 Celsius
- **THEN** the diagram retains a boiling plateau with liquid/gas coexistence before gas warming, and cooling separately retains condensation and freezing plateaus

### Requirement: Keep native controls stable and readings visible
The curve controls SHALL remain the same operable native elements during frame updates, preserve keyboard focus, update status and control text only when its visible meaning changes, use elapsed browser time for playback, stop advancing while paused or away, and keep associated labels and complete values inside the panel at 320px and supported wider widths.

#### Scenario: Pause during active playback
- **WHEN** a learner clicks or uses Enter/Space on pause while the curve is playing
- **THEN** the control remains attached, time stops, and continue/reset/mode/next-stage operations behave explicitly without hidden time advances

#### Scenario: Unchanged playback status across frames
- **WHEN** playback advances while the status text remains the same
- **THEN** the existing status text is retained without redundant child/text mutations, while real start/pause/completion and phase changes still update their messages

### Requirement: Distinguish a teaching diagram from experiments and completion
The page SHALL state its pure-water and pressure assumptions and non-quantitative timing limits, SHALL describe particle motion qualitatively, SHALL preserve existing practice/history behavior, and SHALL report an unavailable curve dependency truthfully while retaining readable learning content.

#### Scenario: A learner reaches the end of the demonstration
- **WHEN** the finite curve reaches its final phase
- **THEN** it stops and reports demonstration completion without recording whole-page practice or claiming physical experiment, full curriculum or learner attainment
