## Why

交互改版队列下一组圆的进阶、量子化学基础和流体力学在窄屏均有横向溢出。圆的进阶与量子化学主题按钮由可点击 `div` 驱动，缺少原生键盘操作和当前状态语义。

## What Changes

- 修复三页活动画布、操作面板和滑块行在窄屏下的宽度约束。
- 将圆的进阶和量子化学主题入口改为带状态的原生按钮。
- 在 320px 与 390px 检查画布边界、现有参数反馈和模式切换。
- 更新交互证据、优先级队列和页面清单。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：把窄屏画布、参数反馈和键盘模式操作要求扩展到初中圆的进阶、大学量子化学基础与大学流体力学页面。

## Impact

影响 `math/middle/circle.html`、`chemistry/uni/quantum-chemistry.html`、`physics/uni/fluid-mechanics.html`、对应浏览器测试、发布组、交互证据索引、页面清单与改版队列。数学/物理模型、化学量子模型和完成判定保持原状。
