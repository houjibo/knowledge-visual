## Why

互动改版队列的前三个待复核页面在窄屏有横向溢出，波动光学的画布溢出尤为明显。学生需要横移页面才能看完整图像或操作面板，打断调参和观察结果的连续过程。

## What Changes

- 让波动光学、多普勒和大学电化学的画布及面板在 320px 窄屏内完整显示。
- 维持现有模型、公式、数值反馈和操作路径。
- 为波动光学模式切换增加可见的选中语义和方向键操作，为大学电化学现有模式按钮增加原生键盘可达性。
- 增加 320px 与 390px 的回归，并纳入发布浏览器组。

## Capabilities

### New Capabilities

- `responsive-canvas-layout`：窄屏互动可视化的画布、面板和模式操作保持可见且可达。

### Modified Capabilities

无

## Impact

影响 `physics/uni/08-wave-optics.html`、`physics/uni/doppler.html`、`chemistry/uni/electrochem.html`、浏览器回归、发布组配置和交互改版队列。无需运行时依赖或模型变化。
