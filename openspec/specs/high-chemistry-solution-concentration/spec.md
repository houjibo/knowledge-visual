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

### Requirement: 独立判断最终体积偏差对浓度的影响

高中化学溶液浓度活动 SHALL 提供最终溶液体积低于、等于和高于目标值的简化案例。案例 MUST 固定溶质量且假设无损失、无反应；学习者 MUST 自行判断实际浓度相对目标浓度的高低，并填写实际浓度。活动仅在两项判断均正确后显示 `c = n / V` 的结果过程；反馈 MUST 指向需要订正的字段。活动 MUST 标明数值是简化模型，不是实验测量、操作容差或真实配液达成证据。

#### Scenario: 终体积低于目标时独立计算浓度

- **WHEN** 学习者选择含 0.100 mol NaCl、目标体积 500 mL、实际终体积 400 mL 的案例，并填写“高于目标”和 0.25 mol/L
- **THEN** 活动接受答案并显示 `0.100 mol ÷ 0.400 L = 0.25 mol/L`

#### Scenario: 终体积等于目标或高于目标

- **WHEN** 学习者分别完成 500 mL 和 625 mL 两个案例
- **THEN** 活动接受 0.20 mol/L“等于目标”和 0.16 mol/L“低于目标”，并显示各自的体积换算与浓度计算

#### Scenario: 错误判断或数值需要订正

- **WHEN** 学习者选择错误的浓度关系、留空或输入无效/不符的数值
- **THEN** 活动定位需订正的字段、保持过程隐藏，并允许修改后重新核对

#### Scenario: 在窄屏使用键盘完成体积偏差判断

- **WHEN** 学习者在 320 像素宽度用键盘切换三个案例、填写判断和浓度并提交
- **THEN** 所有控件均可见、可聚焦、可操作，页面不产生横向溢出，反馈与当前案例一致
