## Why

大学人工智能智能体页先呈现完整判断依据，再呈现场景任务；一次状态转移示例和较长的扩展行为比较也全部展开。首次到达三项判断控件前，学习者需要连续阅读较多内容。把四个场景任务前置，把定义、示例和扩展比较改成按需查看，减少首态阅读，同时保留分类所需的场景证据。

## What Changes

- 缩短标题说明，先显示当前场景、三项判断任务和场景进度。
- 保留任务状态、传感读数、状态转移和决策规则作为作答线索。
- 将三个判断提示、一次状态转移示例和目标最优/示例人选比较改为默认收起的原生详情。
- 用原生进度条同步四个场景的题号，并验证键盘开合和窄屏布局。
- 保留四个场景的模型、正确答案、逐项反馈、保存/重试、文件打开及发布子路径行为。

## Capabilities

### New Capabilities

### Modified Capabilities
- `university-ai-agent-environments`: 定义任务优先首态、场景进度和补充学习材料的按需展开行为。
- `ai-rational-behavior`: 定义该扩展练习在智能体主题页中的可发现性和键盘展开方式。

## Impact

- 影响 `ai/uni/agent-environments.html`、`ai/uni/assets/agent-environments.css`、`ai/uni/assets/agent-environments.js`。
- 影响 `tests/browser/university-ai-agent-environments.spec.js`、`tests/browser/university-ai-rational-behavior.spec.js` 及两份相关评估记录。
- 不改场景数据、分类模型、完成条件、学科进度键或目标最优行为模型。
