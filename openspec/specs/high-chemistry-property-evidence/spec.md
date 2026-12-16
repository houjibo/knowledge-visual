# high-chemistry-property-evidence Specification

## Purpose
帮助高中化学学习者根据物质性质作出可检验预测，选择合适的模拟验证方案，并结合样品条件和检验记录判断证据能够支持的结论及其局限。

## Requirements

### Requirement: 性质预测与验证

页面 SHALL 提供限定候选的性质预测和验证方案选择，核对正确后展示模拟记录。

#### Scenario: 方案订正

- **WHEN** 学习者修改已核对的预测或方案
- **THEN** 页面隐藏记录并要求重新核对

### Requirement: 证据范围

页面 SHALL 要求学习者根据记录选择结论，并在浓度未知时识别证据限制。

#### Scenario: 浓度未知

- **WHEN** 加酸产气且原样 pH 约为 8.3
- **THEN** 页面接受补充浓度证据的结论并说明产气无法独立区分候选
