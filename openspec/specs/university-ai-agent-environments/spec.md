# university-ai-agent-environments Specification

## Purpose
帮助大学人工智能学习者依据任务状态、传感读数、状态转移和决策规则辨析环境性质与智能体策略，并通过四个场景的逐项反馈检查判断，保存本机学习进度。

## Requirements

### Requirement: 场景判断

页面 SHALL 提供四个场景，要求学习者判断可观测性、状态转移和主要策略，并提供逐项反馈。

#### Scenario: 修改判断

- **WHEN** 学习者修改已核对的答案
- **THEN** 页面撤销进入下一场景的许可，直至重新核对正确

### Requirement: 完成与兼容

页面 SHALL 在四个场景均核对正确后尝试保存本机进度，保存失败时提供重试。

#### Scenario: 存储不可用

- **WHEN** 完成后本机存储写入失败
- **THEN** 页面保留练习结果并允许重试保存
