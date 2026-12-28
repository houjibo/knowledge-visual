# 大学导数与微分画布文字替代

## Why

导数与微分页用 Canvas 展示函数曲线、割线、切线、高阶导数和微分增量。现有滑杆和控制按钮已具名，图像关系仍没有文字等价内容。

## What Changes

为 Canvas 增加可访问图像名称，并依据活动模式、所选函数、参数和推导位置更新简短文字说明。说明留在无障碍树内，保持可见界面和现有练习门槛不变。

## 影响范围

- `math/uni/derivative.html`
- `tests/browser/university-derivative-interaction-first.spec.js`
- 交互证据索引、本轮评估和 OpenSpec
