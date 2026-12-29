## Why

交互改版队列中下一组待复核页面，相平衡、胶体和 RLC，在 320px 视口均有约 97px 横向溢出。三页共享单列 Grid 与固定宽度画布的组合，已有滑块操作却缺少已登记的桌面/移动交互路径。

## What Changes

- 修复三页的画布、Grid 子项与窄屏滑块行布局。
- 将三页模式选择改为原生按钮，显示当前选择并可由键盘操作。
- 覆盖 320px 与 390px 的活动画布、真实参数响应和模式切换。
- 更新交互证据登记和优先级队列。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：把窄屏画布和模式操作要求扩展到大学相平衡、胶体与 RLC 页面。

## Impact

影响 `chemistry/uni/phase-equilibrium.html`、`chemistry/uni/colloid.html`、`physics/uni/rlc-circuit.html`、对应浏览器测试、发布组、交互证据索引、页面清单与改版队列。模型、公式和完成判定保持原状。
