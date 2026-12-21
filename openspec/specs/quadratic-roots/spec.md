# quadratic-roots Specification

## Purpose
帮助学习者通过抛物线与横轴的关系理解一元二次方程的实根，使用异号区间定位近似解，并识别相切与无实根的情况。

## Requirements

### Requirement: Locate quadratic roots from a graph

The page SHALL show a quadratic graph and check an interval of width 0.1 with opposite endpoint signs for each requested irrational root.

#### Scenario: Locate the negative root

- **WHEN** the learner enters adjacent tenths around the negative root
- **THEN** the page checks the endpoint signs and explains the interval

### Requirement: Distinguish tangency and no real roots

The page SHALL check the exact zero of a tangent graph and identify a graph without real roots.

#### Scenario: Tangent graph

- **WHEN** the graph touches the horizontal axis
- **THEN** the page accepts the contact coordinate without requiring opposite signs
