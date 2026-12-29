## Why

交接队列继续抽查导数、大学化学平衡和面积与周长。导数、化学平衡和面积与周长在 320px 下分别横溢 47px、46px 和 40px。平衡和几何页在 390px 下的模式控件还缺少可识别的选择状态。

## What Changes

- 收紧导数、大学化学平衡和面积与周长页面的窄屏布局约束，确保活动画布留在视口内。
- 将化学平衡两组内层模式及面积与周长模式切换改为同步 `aria-pressed` 的原生按钮。
- 在 320px 与 390px 检查页面/画布边界、既有参数反馈、键盘操作和错误日志。
- 更新交互证据、优先级队列、页面清单与风险线索。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：将窄屏画布、参数反馈和键盘模式状态要求扩展到导数、大学化学平衡和面积与周长。

## Impact

影响 `math/high/derivative.html`、`chemistry/uni/equilibrium.html`、`math/topics/area-and-perimeter/index.html`、对应浏览器测试、发布组和盘点文档。函数导数、化学平衡模型、面积计算及进度判定保持原有定义。
