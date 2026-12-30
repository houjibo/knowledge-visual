# 初中智慧社会系统加餐挑战按需展开

## 目标

让学习者先看到并操作智慧社会系统的三步核心练习，再按需展开图书咨询智能体挑战，减少首态的可见文字和页面长度，同时保留完整加餐流程。

## 改动

- 将图书咨询智能体整个活动放入原生 `details`，摘要明确标为“加餐挑战”。
- 保留四类规则状态、单请求试跑、六请求评估、订正和重置，不改核心任务进度门槛。
- 保留历史 `library-agent:section` 标记范围，历史前置页面 SHA-256 检查仍通过。
- 增加键盘展开/收起与核心练习仍可操作的桌面、移动浏览器回归。

## 复核结果

| 项目 | 第 88 轮基线 | 本轮 | 变化 |
| --- | ---: | ---: | ---: |
| 320px 首态文字字符 | 1,287 | 844 | 减少 34.4% |
| 最长段落或列表项 | 79 | 79 | 不变 |
| 320px 页面高度 | 4,629px | 3,463px | 减少 25.2% |
| 横向溢出 | 0px | 0px | 无 |

折叠只覆盖可选加餐。核心系统匹配练习仍有较多选项，页面仍位于交互阅读复核的 C 队列，后续继续按队列评估更适合的分组与渐进呈现。

桌面和 320px 全页截图已保存并实际查看：

- [桌面 1280px](evidence/middle-ai-smart-society-bonus-1280.png)
- [移动 320px](evidence/middle-ai-smart-society-bonus-320.png)

自动化回归覆盖默认折叠、摘要可聚焦、Enter 展开、Space 收起、核心任务可用、规则设置、六请求评估、模型资源缺失回退及文件/发布子路径。本地相关浏览器测试 18 项通过。历史资源检查 `python3 scripts/check_library_agent.py` 通过。全站第 89 轮扫描绑定代码 revision `a19c8676e42006fa9c2175cf2b755bf2c0546655`，记录 `site_files_modified=false`。396 个主题零横溢和零未标记控件，本页由 C 队列首位降至第 15 位但仍在 C 类。扫描与队列见[第 89 轮结果](../plans/interaction-redesign/checks/scan-results-2026-12-31-round89.json)和[队列](../plans/interaction-redesign/checks/queue-2026-12-31-round89.csv)。以上是自动化与截图复核，不代表真实设备、完整屏幕阅读器听读或学习者试用已验收。

## 发布验收

本地 `npm run check` 完成，Markdown 链接检查覆盖 3,611 个文件和 4,686 条链接，归档前严格 OpenSpec 561 项通过，归档后 560 项通过。GitHub Actions [#52840099286](https://github.com/houjibo/knowledge-visual/actions/runs/52840099286) 七个作业全部成功，公开 manifest revision 为 `ddd9595c90d7535c94676e71a86395db3ac55318`，且 `site_files_modified=false`。

发布脚本核对 147 项代表资源。图书智能体页面及模型、控制器、样式共四项资源 SHA-256 与本地及评估摘要一致。公开 320px Chromium 关键路径返回 HTTP 200，核心练习可见，Enter 展开、Space 收起成功，无横向溢出与页面脚本异常。公开页面 SHA-256 为 `53e202f304ca98a91965752783e1a35acb65868df80b679ba658accfc0237eec`。

OpenSpec 已按完成结果归档。真实设备、完整屏幕阅读器听读和学习者试用尚未进行，核心练习仍保留在 C 阅读复核队列。
