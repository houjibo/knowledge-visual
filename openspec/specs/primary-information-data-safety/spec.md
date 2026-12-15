# primary-information-data-safety Specification

## Purpose
帮助小学三至四年级学习者在虚构学校场景中选择必要数据和适当受众，处理误公开，并理解平台可控证据的局限。

## Requirements

### Requirement: 选择数据保护方案

页面 SHALL 让学习者为教师选择必要字段和受众，并在误公开情境中选择限制访问和告知老师。

#### Scenario: 订正分享范围

- **WHEN** 学习者选择家庭电话或公开发布
- **THEN** 页面提示重新核对字段、受众与处理方式，并允许订正

### Requirement: 判断平台证据

页面 SHALL 让学习者核查权限、导出和恢复，并区分部分可控证据与整体安全结论。

#### Scenario: 结论超出证据

- **WHEN** 学习者仅凭品牌或产地判断安全
- **THEN** 页面说明需要检查实际控制证据，并允许重新判断
