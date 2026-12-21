# science-observation-record Specification

## Purpose
帮助第一学段学习者在教师指导下观察纸片的颜色和形状，记录直尺起止刻度并计算边长，整理口述或画图供教师现场核验。

## Requirements

### Requirement: 纸片观察记录

页面 SHALL 核对整厘米起止读数与边长的关系，并整理学习者填写的观察记录。

#### Scenario: 起点不在零刻度

- **WHEN** 学习者填写起点 3 cm、终点 11 cm
- **THEN** 页面要求边长为 8 cm 并保留所填观察

#### Scenario: 修改记录

- **WHEN** 学习者修改已整理的记录
- **THEN** 页面隐藏旧结果并要求重新核对

#### Scenario: 模型加载失败

- **WHEN** 记录工具无法加载
- **THEN** 页面显示故障并禁止提交
