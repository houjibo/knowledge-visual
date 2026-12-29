## Why

站点已有可操作的沉浮模拟和 AI 回答证据核验，但首页任务目录尚未覆盖科学与人工智能这两条路径。用户进入后也会同时看到较长的解释文字，容易在动手前先承担阅读负担。

## What Changes

- 将沉浮预测实验与 AI 证据核验登记为可搜索的首页互动任务。
- 两个主题页增加短挑战入口，直接定位到第一个可操作步骤。
- 将沉浮原理回看和 AI 核验方法回看放入可键盘展开的原生折叠区，保留全部内容。
- 增加窄屏、键盘、任务片段、进度边界与发布包回归。

## Capabilities

### New Capabilities

无

### Modified Capabilities

- `site-topic-discovery`：扩展跨学科任务登记与直达场景，并约束解释材料按需展开。

## Impact

影响 `docs/plans/interaction-redesign/task-index.json`、`science/sink-float.html`、`ai/middle/output-verification.html`、任务目录生成结果、浏览器回归、发布浏览器组和历史证据守卫。没有新增依赖，不改变课程完成规则或既有任务状态。
