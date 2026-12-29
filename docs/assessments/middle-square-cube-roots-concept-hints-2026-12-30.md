# 初中平方与立方开方概念提示按需展开复核

本轮处理 `math/middle/square-cube-roots.html`。页面原有边长网格、立方分层、预测、理由选择、计算器验算和六类学习进度保持不变。平方根与立方根的两段概念说明改为默认收起的原生 disclosure，让首态优先呈现模型和挑战。

## 页面变化

- “根号、平方根与立方根”摘要支持原生 Enter、Space 键盘切换，摘要最小高度为 44px。
- 概念段落完整保留。题目答案独立于 disclosure 显示，原有负数几何边界说明仍然可见。
- 没有新增状态、计分或持久化数据。

## 复核结果

| 范围 | 结果 |
|---|---|
| 浏览器专项与既有回归 | 桌面/移动共 16 项通过。覆盖键盘展开、320px 无横向溢出、提示收起时预测/理由/验算，以及既有六类完成、负数边界、进度保存与失败重试。 |
| 320px 首态 | 全站扫描可见字符 840→740，减少 11.9%；根页面高度 2,943px→2,762px，减少 181px（6.1%）；最长可见段落维持 64。 |
| 全站扫描 | 396 个主题，零根级横向溢出。未标记自制控件 41 个，分布于 11 页。优先队列 B11/C56/D63/E266；本页由 C 阅读复核转入 E 轮换抽查。 |
| 视觉边界 | 自动化浏览器覆盖 320px 视口。尚未用真实设备、完整屏幕阅读器或学习者试用验证。 |

扫描快照和队列见[第七十一轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round71.json)与[第七十一轮队列](../plans/interaction-redesign/checks/queue-2026-12-30-round71.csv)。全量静态检查通过，严格 OpenSpec 校验 548 项通过，3,506 个 Markdown 文件和 4,517 条本地链接通过。推送后 [Actions #52627075794](https://github.com/houjibo/knowledge-visual/actions/runs/52627075794) 全部成功。公开清单 revision 为 `39a16777b669cfb18ffc0fc62cc847fdceda2316`，`site_files_modified` 为 `false`；线上根号页 17,145 字节，SHA-256 `cf180999762ec06ec9ece1af04f872936f00da970d1189b6959733a4ea1b303d`，与提交 `e9603923` 内容一致。

归档后复查中，`openspec validate --all --strict` 为 549 项通过，Markdown 检查为 3,513 个文件与 4,523 条本地链接，全量 `npm run check:static` 通过。为避开本机 bash 将 `python3` 指向 Python 3.9（该版本不支持检查脚本使用的 `zip(strict=True)`），全量静态检查通过时将 Python 3.14 放在 `PATH` 首位。CI 的完整发布工作流也已通过。
