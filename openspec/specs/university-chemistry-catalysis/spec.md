# university-chemistry-catalysis Specification

## Purpose
帮助大学化学学习者通过同一反应的简化能量路径计算正逆向势垒，解释固定温度下催化对反应速率、平衡常数和理想气体平均平动动能的影响。

## Requirements

### Requirement: 一致的催化能量路径

页面 SHALL 展示同一反应在有无催化剂时的相同能量端点和不同势垒，并给出正逆势垒读数。

#### Scenario: 切换路径

- **WHEN** 学习者选择有催化剂
- **THEN** 图线与读数突出较低势垒，反应物和生成物能量保持不变

### Requirement: 解释催化的影响

页面 SHALL 要求学习者计算逆向势垒并判断平衡常数和同温度下的分子运动是否改变。

#### Scenario: 订正判断

- **WHEN** 学习者提交错误答案
- **THEN** 页面提示核对能量差和平衡条件，并允许重新提交
