## Purpose

帮助学习者根据化合价变化和原子数识别氧化剂与还原剂，核对反应中的电子守恒。

## ADDED Requirements

### Requirement: Identify redox agents

The page SHALL check the oxidizing and reducing agents in a selected balanced reaction.

#### Scenario: Incorrect oxidizing agent

- **WHEN** the learner chooses the species whose element increases in oxidation state
- **THEN** the page asks the learner to identify the species with decreasing oxidation state

### Requirement: Count transferred electrons

The page SHALL check the total number of electrons transferred using oxidation-state changes and atom counts.

#### Scenario: Incorrect electron count

- **WHEN** the learner enters an incorrect total
- **THEN** the page requests a comparison of electrons lost and gained
