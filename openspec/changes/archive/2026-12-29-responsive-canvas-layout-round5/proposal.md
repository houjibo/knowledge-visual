## Why

交互改版队列下一组热力学熵、圆柱和圆锥、稳恒磁场在窄屏出现横向溢出或模式状态无法由键盘和辅助技术确认。稳恒磁场还包含多个可点击但非原生的内层模式控件。

## What Changes

- 修复三页在窄屏下画布、网格、比较卡片与滑块行的宽度约束。
- 将熵和稳恒磁场的外层模式，以及稳恒磁场的三组内层场景入口改为带状态的原生按钮。
- 为圆柱和圆锥主题按钮补齐当前状态语义及明显键盘焦点。
- 在 320px 与 390px 检查图形边界、现有参数反馈和键盘模式切换。
- 更新交互证据、优先级队列、页面清单和风险线索。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：把窄屏画布、参数反馈和键盘模式操作要求扩展到大学热力学熵、初中圆柱和圆锥、大学稳恒磁场页面。

## Impact

影响 `physics/uni/entropy.html`、`math/topics/cylinder-cone/index.html`、`physics/uni/steady-magnetic.html`、对应浏览器测试、发布组、交互证据索引、页面清单与改版队列。热力学、圆柱/圆锥和电磁模型及学习完成判定保持原状。
