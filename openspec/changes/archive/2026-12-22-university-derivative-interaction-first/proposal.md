## Why

大学导数页初始把切点坐标从函数定义对象读取，导致滑块显示 `undefined` 且四项导数读数为 `NaN`。页面每帧重建整块面板也会中断键盘焦点和连续操作，说明文字默认占据首屏。

## What Changes

- 使用当前学习状态作为切点来源，初始曲线和导数读数显示有限值。
- 将五种外层模式、定义面板的函数选择和动画控制改为有名称的原生按钮组，并同步 `aria-pressed`。
- 参数输入只更新数值、图和画布，不替换正在使用的滑块或面板；动画帧只重绘画布。
- 将导数定义说明收起为按需展开，保留完整解释。
- 添加桌面、窄屏、键盘、焦点、数值与动画回归。

## Capabilities

### New Capabilities
- `university-derivative-definition-interaction`: 导数定义的初始数据、参数调整、动画控制和说明展开行为。

### Modified Capabilities

## Impact

影响 `math/uni/derivative.html`、新的导数浏览器专项、显式浏览器清单、发布组和交互证据。公式、练习答案、进度条件与记录键不变。
