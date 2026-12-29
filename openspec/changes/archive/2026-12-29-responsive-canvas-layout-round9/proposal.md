## Why

交接队列中轴对称、圆锥曲线和周长页在 320px 下分别横溢 28px、27px 和 20px。轴对称与周长模式按钮也缺少可识别的选中状态。

## What Changes

- 让三个主题的图形、画布、网格和参数面板在窄屏内收缩。
- 为模式切换按钮补齐键盘操作和同步的 `aria-pressed` 状态。
- 在 320px 与 390px 检查页面/图形边界、既有交互反馈、键盘操作和页面错误。
- 更新交互证据、优先级队列、页面清单与风险线索。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：扩展窄屏图形、参数反馈和模式键盘状态要求，覆盖轴对称、圆锥曲线与周长。

## Impact

影响 `math/topics/axis-symmetry/index.html`、`math/high/conic-sections.html`、`math/topics/perimeter/index.html`、对应浏览器测试、发布组和盘点文档。对称图形、圆锥曲线参数、周长和进度定义保持不变。
