## Why

位置与顺序页在窄屏下有 8px 横向溢出，模式切换后辅助技术也无法识别当前状态。需要保持场景与排队题反馈清晰可用。

## What Changes

- 让场景和限时挑战图形在窄屏容器内收缩。
- 为模式切换增加键盘操作和同步的 `aria-pressed` 状态。
- 在 320px 与 390px 检查页面/图形边界、排队题反馈、键盘操作和页面错误。
- 更新交互证据、优先级队列、页面清单与风险线索。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `responsive-canvas-layout`：扩展位置与顺序页面的窄屏场景边界、操作反馈和键盘模式状态要求。

## Impact

影响 `math/topics/position-basic/index.html`、对应浏览器测试、发布组和盘点文档。位置判断、排队题和完成规则保持原有定义。
