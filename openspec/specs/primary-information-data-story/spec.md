# primary-information-data-story Specification

## Purpose
帮助小学学习者整理给定借阅记录，阅读统一刻度的图表，计算两天借阅本数的差，并判断哪些观点得到记录支持。

## Requirements

### Requirement: 整理并呈现记录

页面 SHALL 让学习者按星期统计虚构借阅记录，核对正确后展示从零开始的统一刻度条形图。

#### Scenario: 订正计数

- **WHEN** 学习者填写的计数与记录不符
- **THEN** 页面提示重新计数并允许订正，旧图表和观点反馈失效

### Requirement: 根据图表表达观点

页面 SHALL 让学习者计算两天的借阅本数差，选择仅由给定记录支持的观点。

#### Scenario: 判断超出记录的结论

- **WHEN** 学习者选择天气原因或未来保证
- **THEN** 页面说明记录的范围并允许重新判断
