## Why

高中网络组装页把组网、预测、两次模拟、比较和模型限制全部铺在同一长页。学习者进入后要同时浏览后续步骤和重复规则，初态约 1,748 个可见字符、页面约 6,867px 高。需要把现有预测与模拟改成逐步显现的短挑战，让关键计算仍可查阅，并用路径图直接反馈瓶颈位置。

## What Changes

- 网络连通确认后显示瓶颈预测，预测正确后显示接入对照，两种模拟完成后显示比较判断。
- 将常驻说明缩为操作提示，将模型边界、计算假设和来源保留在可键盘展开的详情区。
- 在短进度条中呈现挑战阶段，并在模拟后高亮路径图中的实际瓶颈链路。
- 保留现有网络拓扑、计算模型、实验顺序、答案判定、完成键和本地进度行为。

## Capabilities

### New Capabilities
- `high-network-assembly-task-first-challenge`: 小型网络组装的渐进任务、短提示、模型解释披露和瓶颈可视反馈。

### Modified Capabilities

## Impact

- 影响 `computer/high/network-assembly.html`、`computer/high/assets/network-assembly.js`、新增桌面/移动浏览器专项、浏览器测试清单、发布组和交互评估记录。
- 不改动 `network-assembly-model.js` 的吞吐计算与已有课程完成契约，不新增运行依赖。
