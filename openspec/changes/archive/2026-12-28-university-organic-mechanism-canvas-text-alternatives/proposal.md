# 大学有机反应机理画布文字替代

## Why

有机反应页通过 Canvas 展示反应路径、能量曲线、立体结构和合成路线。键盘控件已有标签，Canvas 当前图示和选择状态仍需要视觉读取。

## What Changes

为有机反应 Canvas 增加稳定图像名称和动态文字摘要，覆盖四种机理、反应进度与中间体、立体化学表示方式和合成步骤。摘要保持隐藏，不增加页面可见阅读量。

## 影响范围

- `chemistry/uni/08-organic-mechanism.html`
- `tests/browser/university-organic-mechanism-interactive-controls.spec.js`
- 有机反应机理控制规格、交互证据索引与本轮评估
