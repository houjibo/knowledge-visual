# 高中相互作用画布文字替代

## Why

相互作用页的力图由 Canvas 绘制。虽然滑杆和题目控件已有名称与键盘交互，但图中力的方向、夹角和关键数值缺少面向屏幕阅读器的文字说明。

## What Changes

为画布提供与当前模式标题关联的图像名称，并增加随力类型、参数和练习模式变化的简短文字描述。保持页面现有可见布局与首答计分规则。

## 影响范围

- `physics/high/interactions.html`
- `tests/browser/high-interactions-control-accessibility.spec.js`
- 交互证据索引与本轮评估记录
