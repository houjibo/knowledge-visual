# ai-rational-behavior Specification

## Purpose
帮助学习者依据给定目标和示例中的人类选择比较动作，识别目标最优与类人行为可以同时成立，并理解动作证据的解释边界。

## Requirements

### Requirement: Compare behavior criteria

The page SHALL compare a selected action with the stated optimum and the example human choice.

#### Scenario: Tied optimum

- **WHEN** multiple actions share the best score
- **THEN** the page accepts each as optimal and separately checks the human choice

#### Scenario: Change scenario

- **WHEN** the learner selects a different scenario
- **THEN** the page clears the previous action and classification

### Requirement: 扩展行为比较按需展开
目标最优与示例人选比较 MUST 可从大学智能体场景页发现，并 MUST 默认收起。展开后现有五个案例、动作核对、并列最优接受规则和反馈 MUST 保持可用。

#### Scenario: 查看扩展行为比较
- **WHEN** 学习者用指针或键盘展开扩展练习
- **THEN** 行为比较控件可用，四场景环境判断任务继续保留其当前状态

#### Scenario: 通过片段地址进入扩展练习
- **WHEN** 学习者打开指向 `#rational-behavior` 的页面链接
- **THEN** 扩展详情自动展开并定位到比较内容
