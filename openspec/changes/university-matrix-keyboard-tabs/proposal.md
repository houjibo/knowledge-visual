# Proposal

## Why

大学矩阵页的四个模式入口目前是普通 `div`。窄屏扫描显示四项都没有键盘角色或焦点停靠点。鼠标可点，但键盘和辅助技术无法稳定选择模式。

## What Changes

- 将四个入口改为具名原生按钮页签，并标记当前选中项及其面板。
- 支持左右方向键循环、Home/End 导航和唯一 Tab 停靠点。
- 为页签提供清晰焦点样式与至少 44px 高度，维持 320px 页面不横向溢出。
- 增加桌面和移动浏览器回归，保留现有行列式、秩、逆矩阵和练习逻辑。

## Capabilities

### New Capabilities

- `university-matrix-keyboard-tabs`: 大学矩阵页四个模式入口的语义、键盘导航和面板关系。

### Modified Capabilities

无。

## Impact

- `math/uni/matrix.html` 与其既有浏览器专项。
- 交互证据索引、发布浏览器组范围记录和评估文档。
- 不改矩阵模型、学习进度和现有小行列式判定。
