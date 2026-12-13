# 初中化学配平输入与完成真实性

## Why

方程式页实际将三组小数经parseInt截断后判成功并保存完成；文字要求最简整数比，程序却接受同比例非最简整数。重复检查还会把同一题的成功次数展示成进度，输入缺少物质名称，保存失败没有明确反馈。

## What Changes

- 严格检查每份原始系数的正整数字号和1至20范围，区分未配平与比例正确但非最简。
- 关联反应物／生成物名称，只按有效通过的不同题目计数，满三题后诚实记录本机结果并支持失败重试。
- 保留八个题目、已有主题键及历史记录，另建当前材料绑定，不改旧审查本体、自动计算区或质量动画。

## Capabilities

### New Capabilities

- `middle-chemistry-equation-integrity`: 配平有效输入、不同题目与保存反馈。

### Modified Capabilities

无。

## Impact

仅方程式页配平区及独立校验模型、回归与当前材料证据。[后续计划](../../../docs/plans/middle-chemistry-reaction-followup-plan.md)中的自动演算标注、真实实验及开放迁移继续独立待办。
