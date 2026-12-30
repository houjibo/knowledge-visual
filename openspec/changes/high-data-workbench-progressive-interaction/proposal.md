## Why

高中数据工作台首态包含完整原始记录、整理判断、AI 配置说明和模型边界，320px 下可见文本为 1,540 个字符，页面高度为 4,580px。把主挑战与可选说明分层后，学习者能先预测和操作，再按需查看证据与扩展内容。

## What Changes

- 将数据整理挑战改为可键盘操作的原生折叠步骤，正确完成三种 UTF-8 预测后自动展开该步骤。
- 将 AI 算力活动和模型边界依据默认收起，并保留随时展开的路径。
- 保持现有模型、练习答案、图表、完成条件、本机存储键和课程边界不变。
- 补充桌面、320px 窄屏、键盘展开、首态和现有挑战回归。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `high-data-encoding-analysis-workbench`: 增加分阶段入口、可访问折叠和挑战完成后的步骤展开要求。

## Impact

影响 `computer/high/assets/data-workbench.js`、相关浏览器测试、历史证据校验与交互复核文档。HTML 文件和页面资源清单保持原样，避免重算已有课程与数据采集证据。无 API、依赖或数据结构变化。
