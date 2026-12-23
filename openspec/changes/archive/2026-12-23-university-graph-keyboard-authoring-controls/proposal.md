## Why

离散数学图论页的自由建图操作仍要求学习者在 Canvas 上精确点选或拖动顶点，键盘使用者无法独立完成建图。现有模式和预设按钮已可键盘操作，本次补上图数据编辑的键盘替代路径并保持现有算法与练习不变。

## What Changes

- 在自由建图面板增加按需展开的原生图编辑控件，可添加顶点、连接两个顶点、删除顶点和移动顶点。
- 图编辑控件与 Canvas、当前状态提示和依赖图数据的算法状态保持同步。
- 增加桌面与移动浏览器回归，覆盖编辑操作、边界输入、焦点恢复和窄屏布局。
- 更新图论交互证据、页面队列和发布浏览器测试清单。

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `university-graph-authoring-controls`: 增加不依赖 Canvas 点按或拖动的自由建图键盘操作要求。

## Impact

- 影响 `math/uni/discrete-math.html` 中的自由建图面板及图数据编辑状态。
- 增加 `tests/browser` 下的桌面与移动浏览器专项，并登记到显式测试清单和发布测试组。
- 更新 OpenSpec 规格、交互评估和队列记录。图算法、题目、课程映射和学习进度格式保持不变。
