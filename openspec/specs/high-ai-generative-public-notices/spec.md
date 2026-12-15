# high-ai-generative-public-notices Specification

## Purpose
帮助高中学习者通过虚构公共通知比较生成式文字和分类标签，核对输出来源与社会影响，并理解公共服务发布前人工审核及真实系统评估的必要性。

## Requirements

### Requirement: 比较输入与生成结果

页面 SHALL 提供有无来源的固定生成样例，并展示用于核对的虚构公告事实。

#### Scenario: 查看两种输入

- **WHEN** 学习者选择输入方式
- **THEN** 页面展示对应样例并记录已查看的输入种类

### Requirement: 核对事实与社会影响

页面 SHALL 核对技术特点、无来源细节、审核方式和乘客影响的判断。

#### Scenario: 订正与保存

- **WHEN** 学习者查看两种样例并正确完成判断
- **THEN** 页面显示反馈并尝试保存本机进度，写入失败时允许重试

### Requirement: 重做练习

页面 SHALL 允许清除本次判断和查看状态，同时保留已有完成记录。

#### Scenario: 重做

- **WHEN** 学习者重做本页练习
- **THEN** 页面清除当前选择和反馈并保留已保存进度
