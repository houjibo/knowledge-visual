## Why

高中网络组装页的组网按钮原先位于页面约 4,116px 处，学习者需要经过设备介绍、路径和大量链路设置才能开始挑战。窄屏首态同时呈现的材料也让主要操作难以迅速发现。

## What Changes

把接通 WAN 的组网任务放到页面主内容前部，压缩窄屏标题和任务提示，并将路径图、设备角色及其它链路设置放进默认关闭的原生详情控件。核验成功后自动打开路径图并把焦点移到瓶颈预测步骤。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `high-network-assembly-task-first-challenge` 增加 320×568 首屏组网操作可达、按需查看材料和成功后转入预测的要求。

## Impact

仅影响 `computer/high/network-assembly.html` 的首态结构与窄屏样式、`computer/high/assets/network-assembly.js` 的成功后引导，以及网络组装页面浏览器回归。拓扑模型、链路参数、预测判定、实验计算、进度键和完成条件保持不变。
