## Why

交互改版队列下一组热学基础、积分和概率论在窄屏存在横向溢出。三页的主要模式入口均为点击式 `div`，无法通过键盘激活，也没有辅助技术可识别的当前状态。热学过程页还包含一组需要单独验证的过程类型选择。

## What Changes

- 修复三页画布、操作面板和滑块行在窄屏下的宽度约束。
- 将热学基础、积分和概率论外层模式入口改为带选中状态的原生按钮。
- 将热学过程类型入口改为可键盘操作且同步 `aria-pressed` 的按钮。
- 在 320px 与 390px 检查画布边界、现有参数反馈和键盘模式切换。
- 更新交互证据、优先级队列、页面清单和静态风险线索。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：把窄屏画布、参数反馈和键盘模式操作要求扩展到大学热学基础、积分和概率论页面。

## Impact

影响 `physics/uni/thermodynamics.html`、`math/uni/integral.html`、`math/uni/probability.html`、对应浏览器测试、发布组、交互证据索引、页面清单与改版队列。热学、积分和概率模型以及原有进度判定保持原状。
