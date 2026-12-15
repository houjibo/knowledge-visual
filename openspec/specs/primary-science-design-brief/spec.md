# primary-science-design-brief Specification

## Purpose
帮助小学学习者从自己的收纳需要出发描述设计问题，记录物品尺寸和材料限制，并检查给定纸盒模型下的可行性。

## Requirements

### Requirement: 记录设计问题

页面 SHALL 允许学习者记录收纳需要、物品尺寸、最低壁高与原纸面积上限。

#### Scenario: 缺少问题描述

- **WHEN** 学习者提交空白描述或无效尺寸
- **THEN** 页面提示补充相应信息并保留输入

### Requirement: 检查模型范围

页面 SHALL 检查两种原纸和三种裁角中是否有满足条件的组合，并解释模型边界。

#### Scenario: 修改限制

- **WHEN** 学习者修改尺寸或材料限制
- **THEN** 页面清除旧检查结果并允许再次提交
