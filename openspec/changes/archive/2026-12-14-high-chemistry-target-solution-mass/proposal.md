## Why

高中化学“物质的量”页已有由质量和最终体积求浓度的练习，却没有反向使用目标浓度和最终溶液体积计算所需溶质质量的任务。现行课标把配制一定物质的量浓度溶液列为必修要求，人教版必修第一册也将该实验列在“物质的量”之后；补上计算环节能让本站现有模拟与教材目标形成更直接的连接。

## What Changes

- 在溶液浓度活动中加入由目标浓度、最终溶液体积和已给摩尔质量反求物质的量与溶质质量的独立计算练习。
- 让学习者先换算最终溶液体积为升，再依次填写物质的量与质量；订正反馈定位到错误字段，答案正确后展示完整计算过程。
- 明确这些题目是理想条件下的屏幕计算练习，不模拟真实称量、溶解、转移、定容或实验误差。
- 记录 2025 版课标原页与人教版必修第一册目录证据；区分山西地区教材选用证据与全国教材适用范围。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `high-chemistry-solution-concentration`: 增加目标浓度与最终溶液体积下的反向质量计算行为。

## Impact

- 页面：`chemistry/high/mole-concept.html`。
- 本地模型和交互：`chemistry/high/assets/solution-concentration-model.js`、`chemistry/high/assets/solution-concentration.js`。
- 回归：`tests/solution-concentration-model.test.js`、`tests/browser/high-chemistry-solution-concentration.spec.js`。
- 课程映射与来源记录：高中化学 HS25 主题 1 / 学业第 5 条，以及对应审查和计划文档。
- 不新增依赖、后端或数据迁移。
