# Proposal

## Why

大学量子力学页有六张 Canvas，分别呈现波函数、势阱、能级跃迁、位置与动量分布、隧穿过程。图形随实验参数变化，但当前没有与 Canvas 关联的文字说明，学习者无法通过非视觉方式获取关键模型状态。

## What Changes

- 为六张 Canvas 增加稳定的图像名称和关联文字说明。
- 让说明随模式、参数、测量采样、跃迁动画和发射粒子状态更新。
- 增加桌面及移动浏览器回归，覆盖图像语义与交互后的文字摘要。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `university-quantum-interactive-controls`：增加六张实验图表提供状态文字替代的要求。

## Impact

- `physics/uni/quantum.html`
- `tests/browser/university-quantum-interactive-controls.spec.js`
- 量子力学交互规格、验收记录和站点评估索引
