## Why

现有参考证据校验只支持AL-Foundational。后续算法策略与复杂度尚无正式可校验来源树，三级子项、跨页示例结果和核心表分组容易遗漏或被误当课程覆盖分母。先保留来源范围，再选择有限学习增量。

## What Changes

- 新增AL-Strategies与AL-Complexity的固定来源树，保留层级、分层、例示、页码和分开的示例结果。
- 登记已实际查看的核心表分组与原样技能缩写，未解析的对应关系明确待核。
- 独立校验来源组织及变异回归并纳入默认静态；保持现有Foundational材料审计不变。

## Capabilities

### New Capabilities
- `reference-source-topic-trees`: 校验非可加总的来源树、跨页结果及技能上下文。

### Modified Capabilities

无。

## Impact

仅来源JSON、检查脚本/回归和规划记录；不修改运行页、教材要求分母或学习达成状态。仍须独立验证、提交、CI与公网清单验收后归档。
