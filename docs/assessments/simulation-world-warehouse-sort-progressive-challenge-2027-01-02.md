# 仓储分拣先猜后看挑战复核

## 变更范围

默认首屏现在先显示一行当前条件、预测问题和单步入口。参数选择和预设放进默认关闭的原生详情，模型边界与来源也改为独立按需查看。换参数或预设时，首屏条件摘要跟随模拟状态同步更新。

只调整页面顺序和说明呈现。固定的12件包裹、A/A/B序列、队列事件顺序、预测反馈、完成判定、两轮对照和内存范围保持不变。

设计见[OpenSpec 提案](../../openspec/changes/simulation-world-warehouse-sort-progressive-challenge/proposal.md)、[设计记录](../../openspec/changes/simulation-world-warehouse-sort-progressive-challenge/design.md)及[任务表](../../openspec/changes/simulation-world-warehouse-sort-progressive-challenge/tasks.md)。

## 320px 首态测量

使用 Chromium 158.0.8127.18，在 320×800 本地发布包中逐页测量。每个主题使用新的 zh-CN 浏览器上下文，阻断站外请求，加载后等待两帧，不滚动、不交互。数据包含导航与控件文字，完整数据见[第 107 轮扫描](../plans/interaction-redesign/checks/scan-results-2027-01-02-round107.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 811 | 508 |
| 可见段落或列表最长项 | 65 | 32 |
| 页面高度 | 2913px | 2289px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

全站396个主题零根级横向溢出、零未标记自制控件。队列为 C33 / D63 / E300，本页从 C 阅读复核转入 E 轮换抽查。队列见[第 107 轮快照](../plans/interaction-redesign/checks/queue-2027-01-02-round107.csv)。

## 自动化验证

- 仓储分拣既有回归与新专项合计桌面/移动24项通过。
- 新专项覆盖短挑战首态、两个详情默认关闭、键盘开合、44px摘要、预测后单步反馈、切换预设后的摘要更新及模型来源回看。
- 既有回归覆盖两轮完整结果、重置、连续运行暂停、后台暂停、文件直开、320px操作和发布包子路径。
- 全库 `npm run check` 通过，浏览器专项 5,856 项通过、16 项按环境跳过，430 页冒烟通过，11 个发布浏览器组通过，组内数量为 2,035/22/2/4/3/8/4/5/5/4/5。
- `openspec validate --all --strict` 通过，566 项通过。Markdown 链接检查覆盖3,717个文件和4,873条本地链接，发布组校验、交互覆盖索引和 `git diff --check` 均通过。
- Actions 核心、桌面、移动、构建与部署通过。公开 manifest revision `67a2a373cc6f23c3f067f8d48c0537b2f46d03ab`，`site_files_modified=false`。页面、控制器和模型 SHA-256 与本地一致，公网专项10/10通过。
- 站点级公网综合流程发现预设折叠后仍被直接点击，已在 `published-live-site.spec.js` 中补充展开参数详情，使用已部署版本重跑该综合流程9/9通过。最终 `verify-deployment` 将在修复提交对应的下一轮 Actions 中复验。
- 上述综合流程修复的首轮 Actions 在测量采集历史哈希校验处失败，原因是跨页面测试有新的折叠详情展开步骤，而历史重建器未登记该单行适配。已补充精确适配并更新当前文件 SHA-256，原历史基线保持不变。修复后完整 `npm run check` 再次通过，等待下一轮 Actions 与公网部署复验。

## 未验收边界

扫描只能描述页面加载后的可见首态，不代表学习者阅读量或学习成效。自动化也不能替代真实手机和平板、完整屏幕阅读器听读与学习者试用。模型仍是固定序列的有限确定性批次，不能据此推断真实仓库产能。
