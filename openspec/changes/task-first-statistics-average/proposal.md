## Why

当前首页任务目录只支持 `section` 标题，无法登记统计页中的原生 `details` 任务。高中统计的来源和抽样任务默认同时展开，大学平均查找先展示整段模型约定，学习者需要先读说明才能定位操作。本次把更多已验证互动放到可直接进入的位置，并让较长解释按需展开。

## What Changes

- 扩展显式任务目录，允许以唯一标题锚点登记 `details` 任务，同时继续检查页面、锚点与标题。
- 从首页搜索直达高中统计的来源、抽样和百分位任务，以及大学平均查找的权重与预测实验。
- 高中统计的来源和抽样面板默认折叠，锚点直达与页内入口仍会展开正确任务。
- 大学平均查找折叠假设说明，并在标题区增加短入口直达权重实验。
- 保留完整解释、原交互、判题和课程完成规则，不改变已登记主题数量。

## Capabilities

### New Capabilities

### Modified Capabilities

- `site-topic-discovery`: 支持从首页查找并打开 `details` 学习任务，任务入口不改变原有学习记录。

## Impact

影响 `scripts/build_task_catalog.py`、`docs/plans/interaction-redesign/task-index.json`、首页搜索资源、高中统计页、大学平均查找页及相关 Python/Playwright 测试。无需新增依赖，不修改统计模型、平均查找模型或课程完成存储。
