# middle-lever-quiz-keyboard-answers Specification

## Purpose
让初中简单机械页的保留练习在键盘操作中可以实际提交答案，并确认提交后选中状态、反馈和原首次答题计分路径同步更新。

## Requirements

### Requirement: 原练习 radio 选项可以键盘激活

初中简单机械页的四道练习 SHALL 允许键盘用户使用 Space 或 Enter 提交当前聚焦的 radio 选项。提交 SHALL 沿用点击答案的现有路径，更新 `aria-checked` 与反馈，并只按原首次答案规则计分。

#### Scenario: Space 提交并用方向键订正

- **WHEN** 学习者聚焦一题选项并按 Space，再使用方向键选择另一项
- **THEN** 当前选项 SHALL 被提交，选中状态、焦点和反馈 SHALL 同步更新，首次答案 SHALL 只计一次

#### Scenario: Enter 提交且保留课程门槛

- **WHEN** 学习者使用 Enter 提交第二道题的选项，且答题数量未达到原完成门槛
- **THEN** 页面 SHALL 显示该题反馈，原完成记录 SHALL 保持不变
