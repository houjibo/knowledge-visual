## Why

大学化学热力学页面以长概念块和自制 div 控件开始，键盘用户难以切换模式。过程切换图还把等容过程画成了体积变化；测验的首答门槛也没有被可靠测试，错答后无法正常重试。

## What Changes

- 让学习者先预测定容升温后压强的变化，再查看模型计算反馈，并将辅助概念卡片按需展开。
- 为四个主题和四种热力学过程提供语义清晰、支持键盘的原生控件，并正确关联当前内容面板。
- 修正等容过程的 P-V 轨迹，让体积保持不变，并保留第一定律的功为零结论。
- 将测验选项改为键盘可用按钮，修复错答后的重试行为，并让完成状态只采信每题首次作答。
- 保持现有页面进度标识、测验题目与主题路径。

## Capabilities

### New Capabilities

- `university-chemistry-thermodynamics-interaction`: 描述热力学预测任务、模式导航、过程图、测验与完成状态。

### Modified Capabilities

- 无

## Impact

- 主要影响 `chemistry/uni/thermodynamics.html`、新增浏览器专项及 `package.json`、`scripts/release-browser-groups.json` 中的测试登记。
- 不增加外部依赖，不改变共享进度 API 或存储键。
