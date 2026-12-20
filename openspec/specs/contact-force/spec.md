# contact-force Specification

## Purpose

帮助大学物理学习者在固定斜面情境中区分支持力、静摩擦和动摩擦，依据临界角及初始运动状态预测受力与瞬时加速度。

## Requirements

### Requirement: 斜面接触力预测

页面 SHALL 显示物块受力示意，并核对支持力、最大静摩擦力和实际摩擦力。

#### Scenario: 静止临界

- **WHEN** 斜面角为临界角且物块由静止释放
- **THEN** 页面允许静摩擦达到上限并保持零加速度

### Requirement: 滑动状态

页面 SHALL 在物块已向下滑动时依据动摩擦力核对加速度大小与方向。

#### Scenario: 滑动减速

- **WHEN** 物块在较小斜角上已向下滑动
- **THEN** 页面允许加速度沿斜面向上并给出反馈
