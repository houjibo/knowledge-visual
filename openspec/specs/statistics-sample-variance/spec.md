# statistics-sample-variance Specification

## Purpose
帮助学习者根据给定的同一样本计算均值、离差平方和与描述性方差，核对分母和单位，并比较均值相同的样本离散程度。

## Requirements

### Requirement: Given sample calculations

The statistics page SHALL let learners calculate the mean and variance of a given sample using the same observations and denominator n.

#### Scenario: Check sample calculations

- **WHEN** the learner submits the correct mean, sum of squared deviations and variance
- **THEN** the page confirms the calculation and identifies the variance unit

#### Scenario: Change the sample

- **WHEN** the learner changes the selected sample or edits the mean
- **THEN** the previous confirmation and subsequent calculation fields are cleared

#### Scenario: Model unavailable

- **WHEN** the calculation model fails to load
- **THEN** the page explains the failure and disables checking
