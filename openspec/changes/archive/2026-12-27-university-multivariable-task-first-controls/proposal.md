# 大学多元函数微分任务优先交互

## Why

大学多元函数微分页把画布放在移动端操作面板前，初态理论说明占据较多阅读空间。模式入口、函数选择和练习选项不是语义按钮，13 个滑杆缺少关联名称。练习换模式会丢失已选答案，允许重复作答并使互动状态不可靠。

## What Changes

- 为五个学习模式提供键盘可操作的语义页签，并关联唯一活动面板。
- 将四组函数选择和练习答案改为原生按钮并同步选择状态。
- 为 13 个滑杆关联标签、单位读数和随参数变化的画布文字摘要。
- 四个探索模式先呈现短任务，将理论说明收进默认关闭的折叠区。
- 移动布局先呈现操作面板，再呈现画布。
- 保存八题练习的本轮首次答案，保留原有完成条件和进度键。

## Capabilities

### New Capabilities

- `university-multivariable-interactive-learning`：大学多元函数微分页的键盘模式导航、主动探索、可访问参数、练习状态和完成边界。

### Modified Capabilities

无。

## Impact

- `math/uni/multivariable.html`
- `tests/browser/university-multivariable-task-first-controls.spec.js`
- `package.json`
- `scripts/release-browser-groups.json`
- 页面清单、交互证据和评估记录
