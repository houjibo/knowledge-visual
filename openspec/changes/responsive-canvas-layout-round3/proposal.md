## Why

交互改版队列下一组矢量分析、激光原理和光电效应页面在 320px 视口均横向溢出约 97px。矢量分析的模式选择由无语义 `div` 驱动，三页缺少登记的窄屏参数回归。

## What Changes

- 修复三页画布与操作面板的窄屏布局，并让滑块标签在窄屏下换行。
- 将矢量分析模式选择改为原生按钮，准确呈现当前状态并允许键盘激活。
- 在 320px 与 390px 检查画布边界、实际参数响应和模式切换。
- 更新交互证据、优先级队列和页面清单。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：把窄屏画布、参数反馈和键盘模式操作要求扩展到大学矢量分析、激光原理与光电效应页面。

## Impact

影响 `math/uni/vector-calculus.html`、`physics/uni/laser-physics.html`、`physics/uni/photoelectric.html`、对应浏览器测试、发布组、交互证据索引、页面清单与改版队列。模型、公式和完成判定保持原状。
