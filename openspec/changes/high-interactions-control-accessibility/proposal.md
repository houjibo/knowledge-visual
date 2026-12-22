## Why

高中相互作用页面的模式、力类型、分解方式和练习选项都使用不可聚焦的 `div`。键盘用户无法触发这些操作，读屏器也无法获知当前选择和练习反馈。切换练习题后焦点还会丢失。

## What Changes

- 将外层模式、力类型、力的分解方式、答案和题目导航改为原生按钮，并为分组提供可访问名称。
- 通过 `aria-pressed` 同步模式、类型和答案的选择状态，练习反馈通过状态区域播报。
- 题目切换重绘后恢复导航焦点，并让分类模式和分解模式各自保留独立选择。
- 添加桌面、移动、键盘、读屏语义和窄屏回归。

## Capabilities

### New Capabilities
- `high-interactions-control-accessibility`: 高中相互作用页面的模式、子模式和选择题控件语义及键盘交互。

### Modified Capabilities

## Impact

影响 `physics/high/interactions.html`、新的交互浏览器专项、发布测试组和交互证据。物理模型、题目内容、判分条件和进度记录规则保持不变。
