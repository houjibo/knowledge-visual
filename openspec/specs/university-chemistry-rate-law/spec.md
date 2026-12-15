# university-chemistry-rate-law Specification

## Purpose
帮助大学化学学习者使用初始速率数据推断经验速率方程，核对常数单位和新浓度下的预测，并比较单反应物积分规律的浓度变化与适用边界。

## Requirements

### Requirement: 从数据推断速率方程

页面 SHALL 展示同条件下的浓度与初始速率，并核对学习者选择的级数、常数和单位。

#### Scenario: 级数不符

- **WHEN** 学习者提交与数据不一致的级数
- **THEN** 页面提示比较对应实验并允许重新提交

### Requirement: 预测并说明边界

页面 SHALL 核对新浓度下的速率预测并说明仍需实验核验。

#### Scenario: 修改答案

- **WHEN** 学习者修改已提交的答案
- **THEN** 页面清除旧反馈

### Requirement: 查看积分规律

页面 SHALL 展示单反应物零级、一级和二级的浓度时间图、速率常数单位和半衰期。

#### Scenario: 切换级数与时间

- **WHEN** 学习者改变级数或时间
- **THEN** 图中曲线、标记和浓度读数同步更新
