# classification-stump Specification

## Purpose
帮助高中人工智能学习者从训练样本构建简单分类模型，利用验证集比较特征，并在锁定模型后检查独立测试结果。

## Requirements

### Requirement: 分类模型训练

页面 SHALL 使用训练集拟合单层分类树，并显示规则及训练和验证结果。

#### Scenario: 比较两个特征

- **WHEN** 学习者分别用磁响应和亮度训练
- **THEN** 页面显示两条规则和各自的验证正确数

### Requirement: 锁定后测试

页面 SHALL 在学习者根据验证结果选定模型后显示测试预测和正确数。

#### Scenario: 选择较弱模型

- **WHEN** 学习者选择验证结果较差的模型
- **THEN** 页面提示重新比较并保留测试集

#### Scenario: 选择最佳模型

- **WHEN** 学习者锁定验证结果最佳的模型
- **THEN** 页面显示测试预测并禁用继续选择
