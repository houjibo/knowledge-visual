## Why

一次函数页在坐标系练习之后连续铺开三个完整的函数实验，初次打开时需要同时面对大量选择项和提示。将后续实验改为可发现的按需挑战，让学习者先操作坐标画布并尝试即时问题，同时保留原有实验供继续探索。

## What Changes

- 将情境函数、描点判断和方程点坐标三个实验分别收进默认折叠的原生入口。
- 首态保留坐标画布、坐标反馈、四象限提示与练习题。
- 增加默认折叠、键盘开合、窄屏可见性回归，并让既有专项先打开相应入口。
- 保留各实验的模型、订正反馈、控制器选择器和进度边界。
- 更新历史资源摘要、交互证据、截图、扫描队列和验收记录。

## Capabilities

### New Capabilities

- `middle-linear-function-progressive-disclosure`: 定义一次函数页首态与三个后续交互挑战的按需展开行为。

### Modified Capabilities

无。

## Impact

- `math/middle/linear-function.html`
- `tests/browser/middle-function-concepts.spec.js`
- `tests/browser/middle-linear-graph.spec.js`
- `tests/browser/middle-linear-equation-link.spec.js`
- 新增一次函数页 disclosure 浏览器专项
- `scripts/linear_equation_link_history.py` 负责恢复活动插入前的分阶段页面快照
- 一次函数课程评估摘要、交互测试证据、扫描清单与 OpenSpec
