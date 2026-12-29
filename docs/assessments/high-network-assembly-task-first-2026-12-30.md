# 高中网络组装短挑战与瓶颈反馈复核

本轮处理 C 类阅读复核首项 `computer/high/network-assembly.html`。页面已有组网、预测和两种接入模拟，本轮把它们组织成按状态推进的五步挑战，并将后续解释改为按需查看。

## 页面变化

- 初始只突出认识设备和组网。核验连通后出现瓶颈预测，答对后开放 Wi-Fi/有线模拟，两组完成后开放比较。
- 首屏保留“固定规则课堂模拟，不测真实网速”的边界提示。完整计算假设、现实限制和课程来源放在原生详情控件中，键盘可展开。
- 首屏展示五步进度条，当前步和完成状态同步更新。配置变化会清除依赖旧参数的结果及瓶颈标记。
- 模拟完成后，网络路径图高亮模型算出的笔记本瓶颈边，并由状态文本给出链路和吞吐。
- 吞吐模型、练习答案、进度键与五步完成条件均保持原样，没有请求真实网络。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前复现 | 新专项桌面与移动共 8 项失败，确认后续步骤首态同时展开、模型解释没有折叠入口、瓶颈没有路径高亮。 |
| 页面专项 | 新增四个场景，桌面与移动共 8 项通过。既有网络组装专项与新专项合计 20 项通过。 |
| 完整检查 | `npm run check` 成功退出，覆盖静态检查、2,794 项/端测试清单收集、全站浏览器套件、430 页加载冒烟和发布浏览器组。改动后静态检查与严格 OpenSpec 545 项验证再次通过。 |
| 320px 首态 | 可见字符由 1,748 降至 878，减少 49.8%；最长段落由 142 降至 113；页面高度由 6,867px 降至 4,516px，减少 34.2%。 |
| 全站扫描 | 396 个主题、0 个横向溢出页。B11、C58、D63、E264；本页继续留在 C 类，仍需后续轮换复核。 |
| 主线发布 | 提交 [`a79be12f`](https://github.com/houjibo/knowledge-visual/commit/a79be12f26dbb7f8a8c90cd819fe738bc577a572) 的 [Actions #52603206177](https://github.com/houjibo/knowledge-visual/actions/runs/52603206177) 七个作业全部成功，含桌面、移动、核心、汇总、构建、部署和部署后验证。 |
| 公开资源 | `release-version.json` revision 为 `a79be12f26dbb7f8a8c90cd819fe738bc577a572`，`site_files_modified=false`。公开 HTML 18,606 字节，SHA-256 `046971a5912cddad50a8394cf63f00fcf4c10cb9a3f6ac836ebff3120107fa53`；脚本 `network-assembly.js` 12,365 字节，SHA-256 `8286eab0340383582ad24466e193eb8cd3cbadad98d51f2c9232969d7955019e`。模型、进度脚本和学科 CSS 也逐字节匹配本地。 |
| 未覆盖范围 | 参数为教学示例。真实设备组网、完整屏幕阅读器听读、学习者试用与真实网络速度均未验证。 |

OpenSpec 已归档至 [`2026-12-30-high-network-assembly-task-first-challenge`](../../openspec/changes/archive/2026-12-30-high-network-assembly-task-first-challenge/)。归档提交 [`df8ae4ce`](https://github.com/houjibo/knowledge-visual/commit/df8ae4ceff0a52a3b96ab687d2ab8918689a9e4b) 的 [Actions #52608875475](https://github.com/houjibo/knowledge-visual/actions/runs/52608875475) 七个作业全部成功。公开 manifest revision 已推进到 `df8ae4ceff0a52a3b96ab687d2ab8918689a9e4b`，`site_files_modified=false`。归档后 `npm run check:static` 通过，`openspec validate --all --strict` 为 545 项通过，Markdown 检查核验 3,490 个文件和 4,497 个本地链接，`git diff --check` 无问题。公开 HTML、模型、控制器、进度脚本和学科 CSS 与 `a79be12f` 对应提交字节一致。

当前 C 类队列首项已变为[高中指数与对数页](../plans/interaction-redesign/checks/queue-2026-12-30-round68.csv)，其 320px 首态可见字符为 1,637，最长段落或列表项为 103 字符。最终页面数据保存在轮次扫描；实现样式微调前的首轮扫描保留为 `scan-results-2026-12-30-round68-pre-layout.json`。
