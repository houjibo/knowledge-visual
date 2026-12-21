# ionic-equation Specification

## Purpose
帮助学习者从水溶液反应的完整离子式识别旁观离子，核对原子与电荷守恒，并通过分步订正理解净离子式的形成。

## Requirements

### Requirement: 净离子式与旁观离子判断

系统 SHALL 提供固定水溶液反应的完整离子式，允许学习者识别净离子式、旁观离子与理由。

#### Scenario: 正确判断

- **WHEN** 净离子式、旁观离子和删去理由均正确
- **THEN** 系统解释原子数与总电荷守恒

#### Scenario: 错误与切换

- **WHEN** 学习者选择错误或切换反应
- **THEN** 系统提供订正反馈或清除旧判断
