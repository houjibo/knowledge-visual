## Why

消息传输页首态同时呈现 UTF-8 分块传送主任务与完整的 HTTP/1.1 响应证据实验。初次进入时，学生需要先滚过网页协议、地址、响应头、字节和依据说明，才能浏览完主任务。保留编码与重组练习的直接入口，把 HTTP 进阶实验放入可发现、可键盘展开的挑战，减少首态负担。

## What Changes

- 保留原文、UTF-8 字节、逐块送达、缺块重发和三种到达条件的主练习首态。
- 将完整 HTTP/1.1 响应证据实验收进默认关闭的原生 disclosure。
- 保留页面顶端跳转，锚点落在新的挑战摘要上。
- 让现有 HTTP 专项先展开挑战，再检查诊断、模拟重传、模型失败和窄屏布局。
- 新增桌面与 320px 的默认关闭、可发现性、Enter/Space 开合和主任务可用性回归。
- 更新交互证据、课程资源摘要、视觉记录、扫描队列与 OpenSpec。

## Capabilities

### New Capabilities

- `middle-message-transfer-progressive-disclosure`: 定义消息传输主任务与 HTTP 进阶挑战的首态分层。

### Modified Capabilities

无。

## Impact

- `computer/middle/message-transfer.html`
- `tests/browser/middle-http-evidence.spec.js`
- 新增消息传输页 disclosure 浏览器专项
- `docs/assessments/middle-http-evidence-2026-12-21.json` 的当前页面资源摘要
- 交互覆盖索引和消息传输评估文档
