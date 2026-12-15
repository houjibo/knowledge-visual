# primary-information-encoding-rules Specification

## Purpose
帮助小学学习者通过虚构图书的分组和序号建立唯一标识，检查代码重复并根据代码找回对应图书，理解编码规则的用途。

## Requirements

### Requirement: 编码与解码练习

页面 SHALL 让学习者选择组码并为每组图书分配唯一序号，再根据代码找出对应图书。

#### Scenario: 代码重复

- **WHEN** 同组两本书使用相同序号
- **THEN** 页面提示修改且不记录完成

#### Scenario: 修改已检查的代码

- **WHEN** 学习者修改编码方案或序号
- **THEN** 旧检查和解码反馈失效，需要重新检查

#### Scenario: 正确解码

- **WHEN** 编码有效且学习者选中代码对应的图书
- **THEN** 页面解释对应关系并尝试记录本机完成进度
