# high-chemistry-solution-concentration Specification

## Purpose

Let learners independently calculate amount and concentration from given mass and final solution volume, identify the volume meaning, and revise their own entries across three practice records.

## Requirements

### Requirement: Require the learner's own quantity and concentration conversion

The activity SHALL present a fixed mass, molar mass and final solution volume, require the learner to identify the meaning of V and enter amount, litres and concentration, and reveal the worked result after the entries agree.

#### Scenario: Correct the volume unit and concentration

- **WHEN** a learner uses the water volume meaning or enters millilitres as litres
- **THEN** the activity identifies the quantity to correct and keeps the worked result hidden
- **AND** valid decimal or fractional answers can complete the calculation

### Requirement: Preserve separate drafts and use a fixed volume scale

The activity SHALL retain separate drafts for its three records and display the successfully calculated solution volume on a common 0–1 litre scale.

#### Scenario: Compare the two salt records and revisit an answer

- **WHEN** a learner completes the 250 mL and 500 mL salt records, then revisits and edits a draft
- **THEN** the two represented volumes have a ratio of two and their concentrations agree with the given amounts
- **AND** each draft retains its own entries and an edited result requires checking again

### Requirement: 从目标浓度和最终体积反求溶质用量

高中化学溶液浓度活动 SHALL 允许学习者根据目标物质的量浓度、最终溶液总体积及给定摩尔质量，依次填写升为单位的体积、物质的量和溶质质量。活动 MUST 将最终溶液总体积与加水体积区分，并在正确作答后显示单位换算及 `n = c × V`、`m = n × M` 的计算过程。反馈 MUST 定位空白、格式无效或数值不符的字段，且不显示未完成练习的答案过程。活动 MUST 明确该任务仅为理想计算，不代表已完成真实配液或测量。

#### Scenario: 计算目标浓度所需质量

- **WHEN** 学习者选择 NaCl 练习，目标浓度为 0.20 mol/L、最终溶液总体积为 500 mL、给定摩尔质量为 58.5 g/mol，并填写 0.500 L、0.100 mol 和 5.85 g
- **THEN** 活动接受答案并显示从毫升换算到升、计算物质的量及计算质量的完整过程
- **AND** 说明体积指最终溶液总体积，题目未测量真实实验误差

#### Scenario: 错误体积或质量需要订正

- **WHEN** 学习者将 500 mL 直接填写为 500 L，或填写错误的物质的量或质量
- **THEN** 活动指出对应字段并保持答案过程隐藏，学习者可修改后重新核对

#### Scenario: 在窄屏键盘操作目标浓度练习

- **WHEN** 学习者在 320 像素宽度使用键盘切换练习、填写数值并提交
- **THEN** 所有输入和提交控件均可见、可聚焦及可操作，反馈与当前选中的练习一致
