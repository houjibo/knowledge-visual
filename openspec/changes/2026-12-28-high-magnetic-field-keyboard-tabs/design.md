# 设计

## 选择

- 使用现有五个主题名称作为原生按钮的可见名称，在单一 `tablist` 中关联五个 `tabpanel`。
- 仅当前主题页签在 Tab 顺序中。方向键循环移动并激活，Home/End 选择首尾，Enter/Space 使用原生按钮激活行为。
- `switchTab` 同步 active class、`aria-selected`、`tabindex` 和面板 `hidden` 状态，然后继续调用原有 `renderActiveSection`。
- 为页签增设 44px 最小高度，继续在窄屏换行，不改变文字内容。

## 风险与边界

已有 Canvas、动画和测验回归需继续通过。浏览器测试验证语义、键盘、面板与触控目标，不代表真实屏幕阅读器或手机验收。
