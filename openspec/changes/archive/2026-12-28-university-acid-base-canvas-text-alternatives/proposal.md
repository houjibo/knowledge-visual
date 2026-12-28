# 大学酸碱平衡画布文字替代

## Why

大学酸碱页通过三张 Canvas 展示酸碱理论、缓冲溶液和沉淀平衡。现有滑杆与模式控件可以操作，但画布中的当前模型、pH、浓度及平衡结果还没有对应的屏幕阅读器说明。

## What Changes

为三张 Canvas 提供稳定的图像名称和简短动态说明。说明随理论模式、pH、缓冲参数和离子浓度变化，保留现有可见布局、题目和进度规则。

## 影响范围

- `chemistry/uni/06-acid-base.html`
- `tests/browser/university-acid-base-interactive-controls.spec.js`
- 交互证据索引与本轮评估
