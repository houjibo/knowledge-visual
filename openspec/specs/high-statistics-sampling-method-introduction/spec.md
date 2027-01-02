# high-statistics-sampling-method-introduction Specification

## Purpose
TBD - created by archiving change high-statistics-sampling-task-first-disclosure. Update Purpose after archive.

## Requirements

### Requirement: 三种抽样以观察任务为入口
页面首态 MUST 呈现可直接运行随机、系统和分层抽样的任务。每种抽样的定义和实现边界 MAY 收入默认关闭的原生详情；详情 MUST 可由键盘展开和收起。抽样操作、重置、实际编号、样本数和分层配额反馈 MUST 保持准确。

#### Scenario: 打开后直接比较抽样结果
- **WHEN** 学习者首次打开高中统计页面
- **THEN** 可见运行三种抽样并比较入选编号的简短任务，各方法的样本网格、运行和重置操作可用，方法说明默认收起

#### Scenario: 键盘查看方法提示
- **WHEN** 学习者聚焦某种方法的原生详情摘要并按 Enter 或 Space
- **THEN** 对应说明展开或收起，其他抽样状态与已选编号保持不变

#### Scenario: 运行分层抽样
- **WHEN** 学习者运行分层抽样
- **THEN** 40人总体中的8个样本仍按14/14/12层的2.8/2.8/2.4理想份额分为3/3/2，页面显示实际不重复编号和进度

#### Scenario: 窄屏继续操作
- **WHEN** 学习者在320px视口操作抽样方法与详情
- **THEN** 页面没有根级横向溢出，任务、方法提示和抽样控件仍可访问
