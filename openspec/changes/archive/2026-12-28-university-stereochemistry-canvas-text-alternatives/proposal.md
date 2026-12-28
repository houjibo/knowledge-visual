# 大学立体化学画布文字替代

## Why

大学立体化学页用一张 Canvas 展示分子、镜像、R/S 构型和异构体关系。主题、样品与参数控件已可键盘使用，图中当前分子和关系还没有对应的屏幕阅读器摘要。

## What Changes

为 Canvas 添加稳定图像名称和随实验状态变化的文字说明，覆盖手性中心、R/S 标记和异构体类型。测试模式显示空白画布时，说明明确指出画布状态和题目位置。

## 影响范围

- `chemistry/uni/stereochemistry.html`
- `tests/browser/university-stereochemistry-interactive-controls.spec.js`
- 交互证据索引与本轮评估
