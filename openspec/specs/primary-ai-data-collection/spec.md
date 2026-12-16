# primary-ai-data-collection Specification

## Purpose
帮助小学学习者用身边文具练习观察特征、记录类别标签、核对实物并处理不确定记录，形成初步的数据采集与标注技能。

## Requirements

### Requirement: 观察和复查

页面 SHALL 允许学习者记录文具特征和类别，逐条确认或暂缓使用，并在修改后撤销该条核对。

#### Scenario: 标签不确定

- **WHEN** 学习者将类别选为暂不确定
- **THEN** 页面禁止将该条标为已确认

### Requirement: 完成学习

页面 SHALL 在至少四条记录、两类已确认文具、全部记录完成复查和理解题正确后尝试保存学习进度。

#### Scenario: 修改记录

- **WHEN** 学习者修改已核对的记录
- **THEN** 页面要求重新复查并核对理解题

#### Scenario: 存储失败

- **WHEN** 本机进度保存失败
- **THEN** 页面保留当前结果并提供重试
