# primary-information-check-digits Specification

## Purpose
帮助小学学习者计算简化传输记录的数字校验位，比较单数字替换与数字交换的检测结果，理解校验的作用、局限及其与发送者身份验证的区别。

## Requirements

### Requirement: 检查收到的数据

页面 SHALL 让学习者计算收到记录应有的校验位，比较接收校验位并判断通过与否。

#### Scenario: 判断错误

- **WHEN** 学习者计算或判断错误
- **THEN** 页面提供订正提示并保留本轮输入

#### Scenario: 检查通过

- **WHEN** 学习者正确计算并判断
- **THEN** 页面展示原记录和接收记录，解释本轮是否发现变化

### Requirement: 解释校验局限

页面 SHALL 在三轮结束后要求学习者辨别校验通过的含义，并允许重试。

#### Scenario: 交换数字

- **WHEN** 两位数字交换后仍符合求和规则
- **THEN** 页面说明该规则无法发现这次交换
