## Why

仓储分拣页已有预测、逐秒运行和两轮对照，但首态先呈现多个参数和较长模型解释。把默认条件写成一行、先展示预测与单步挑战，并将改条件和模型边界收起，可缩短开始操作前的阅读路径。

## What Changes

- 将短预测挑战和当前默认条件放在页面首段，之后再显示可选条件调整。
- 将参数预设和模型边界说明放入默认关闭的原生详情。
- 保留切换条件、逐秒队列推演、暂停、重置和两次完整运行对照。
- 为桌面、移动、键盘和文件直开路径补充回归。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `warehouse-sorting-simulation`: 预测挑战先于可选参数，详细条件和模型边界可按需打开。

## Impact

- 修改 `simulation-world/warehouse-sort.html` 与 `simulation-world/assets/warehouse-sort.js` 的摘要呈现。
- 更新既有浏览器测试，新增桌面/移动专项。
- 更新交互证据索引、优先队列、扫描和评估记录。
