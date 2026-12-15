# university-search-general-average Specification

## Purpose
帮助大学学习者在明确的均匀成功位置与缺失间隙分布下，从有限查找次数推导一般规模的平均成本及渐近增长界，并核对预测和零概率边界。

## Requirements

### Requirement: 一般规模平均推导

页面 SHALL 解释指定顺序查找与靠左中点二分查找的成功和缺失次数总和及混合期望。

#### Scenario: 查看推导

- **WHEN** 学习者展开推导
- **THEN** 页面说明二分树层数、缺失递推和概率加权条件

### Requirement: 核对规模与增长界

页面 SHALL 核对规模、成功概率、两种总平均和渐近增长判断。

#### Scenario: 修改预测

- **WHEN** 学习者修改规模、概率或答案
- **THEN** 页面清除旧结果并允许重新核对

#### Scenario: 零概率组

- **WHEN** 成功或缺失的概率为零
- **THEN** 页面说明该组条件均值未定义
