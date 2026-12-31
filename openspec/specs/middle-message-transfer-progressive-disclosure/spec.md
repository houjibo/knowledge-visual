# middle-message-transfer-progressive-disclosure Specification

## Purpose
规定消息传输实验室如何保留 UTF-8 传送主任务的直接操作，同时将网页响应证据实验作为清楚标识、可键盘展开的后续挑战。

## Requirements

### Requirement: HTTP 响应证据实验按需展开

消息传输页面 MUST 在首次打开时保留原文、UTF-8 字节、逐块送达、预测、接收端重组和三种到达条件的可见性与原有操作。完整 HTTP 响应证据实验 MUST 由可辨认的原生摘要引入并默认收起。原有页头跳转 MUST 定位到该摘要。展开后 MUST 保留响应字段、字节显示、情境选择、模拟重传、判断反馈和协议依据。开合实验 MUST 不改变消息传输的进度状态。

#### Scenario: 首态先进行消息传送

- **WHEN** 学习者首次打开消息传输页面
- **THEN** UTF-8 消息与传送主任务可见且可操作，HTTP 响应挑战摘要可见而其完整实验内容收起

#### Scenario: 键盘展开并检查 HTTP 证据

- **WHEN** 学习者聚焦 HTTP 响应挑战摘要并按 Enter 或 Space
- **THEN** 响应字段、字节、情境选择与协议判断可见，后续键盘和指针操作可用

#### Scenario: 锚点跳转到挑战入口

- **WHEN** 学习者激活页头的网页协议跳转
- **THEN** 页面滚动到 HTTP 响应挑战摘要，并清楚显示需要进一步展开
