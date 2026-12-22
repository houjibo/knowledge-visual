## Why

交接队列中立体图形、角的度量和体积页在窄屏下各自横溢 28px。页面模式控件还需核实键盘操作和当前状态。

## What Changes

- 收紧三页图形与网格的窄屏宽度约束，让活动对象保持在视口内。
- 将模式切换改为可键盘激活并同步 `aria-pressed` 的原生按钮。
- 在 320px 与 390px 检查页面/图形边界、现有交互反馈、键盘操作和页面错误。
- 更新交互证据、优先级队列、页面清单与风险线索。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：扩展窄屏图形、交互反馈和键盘模式状态要求，覆盖立体图形、角的度量与体积。

## Impact

影响 `math/topics/solid-shapes/index.html`、`math/topics/angle-measurement/index.html`、`math/topics/volume/index.html`、对应浏览器测试、发布组和盘点文档。立体模型、角度读数和体积计算保持原有定义。
