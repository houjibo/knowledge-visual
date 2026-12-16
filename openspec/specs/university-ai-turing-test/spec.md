# university-ai-turing-test Specification

## Purpose
帮助大学人工智能学习者依据文字对话条件、重复记录和中文房间思想实验，判断图灵测试能够支持的行为结论及其范围。

## Requirements

### Requirement: 案例判断

页面 SHALL 提供五个虚构案例，要求学习者分别选择结论和理由，并提供核对反馈。

#### Scenario: 修改已核对的判断

- **WHEN** 学习者返回案例并修改答案
- **THEN** 页面撤销进入下一案例的许可，直至重新核对正确

### Requirement: 进度保存

页面 SHALL 在五个案例均核对正确后尝试保存本机进度，并允许保存失败后重试。

#### Scenario: 存储不可用

- **WHEN** 完成后本机存储写入失败
- **THEN** 页面保留练习结果并提供重试
