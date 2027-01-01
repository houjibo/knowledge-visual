## Why

工业流水线页已经有零件动画、逐步操作和两个预设，但首次进入仍先展示三组参数选择器。把任务入口放在前面，让学生先运行瓶颈示例，再选择均衡示例观察整批交付时间；自定义参数和产能解释按需展开，可减少首次浏览中的设置和说明文字。

## What Changes

- 首态突出瓶颈/均衡示例、单步与运行操作，并显示当前三站条件。
- 将三站时间选择器放入默认收起的原生条件区。
- 将完整批次比较与产能说明放入默认收起的复盘区，摘要显示完整批次数。
- 保留队列模型、示例数值、单步和计时行为、模型边界及 file 使用能力。
- 为瓶颈/均衡示例同步显示所选状态，并扩展浏览器回归覆盖默认折叠、摘要更新、键盘展开和窄屏任务操作。

## Capabilities

### New Capabilities

### Modified Capabilities
- `industrial-assembly-line`: 定义任务优先首态、自定义参数入口和完成批次复盘的按需展开行为。

## Impact

- 影响 `simulation-world/assembly-line.html`、`simulation-world/assets/assembly-line.js` 及 `tests/browser/simulation-world-assembly-line.spec.js`。
- 不改 `assembly-line-model.js`、加工顺序、吞吐指标、学习进度或自动运行计时器。
