# 大学神经元图的可读对应

## Why

[原生审查](../../../docs/assessments/university-ai-source-scope-2026-12-13.md)发现320像素下神经元图最小文字约5.5像素。参数和公式虽有单独文字，图形里的输入、权重与输出仍难以辨认。

## What Changes

- 将同一双输入单神经元图改为上下流向，保留五个滑块、加权和与sigmoid公式。
- 图内标注至少12 CSS像素，明确当前偏置、加权和及激活输出，并同步编辑、计算及重置的状态。
- 保留旧主题完成条件、历史记录与存储反馈；独立预测和训练任务继续另片处理。
- 追加当前材料与图像复审，保留旧来源、旧可读性缺陷和材料状态。

## Capabilities

### New Capabilities

- `university-neuron-readable-diagram`: 可读且与五参数同步的单神经元图。

### Modified Capabilities

无。

## Impact

只改大学神经元页的图与结果说明，不修改共享样式、进度或计算规则；接续[大学AI计划](../../../docs/plans/university-ai-followup-plan.md)。
