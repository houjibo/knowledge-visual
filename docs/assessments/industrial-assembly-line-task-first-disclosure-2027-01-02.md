# 工业流水线首态任务优先与按需展开复核

## 变更范围

首态先显示当前三站时间、瓶颈/均衡示例、单步和运行按钮。三站自定义时间改为默认收起，两个预设以 `aria-pressed` 标出是否匹配当前条件。批次对照和产能解释改为默认收起的复盘区，摘要显示完整运行数。队列、计时、生产边界、有限批次结果和无学科进度保持原样。

本轮不更改模拟模型、每 500ms 的运行速度、零件加工顺序、产能公式或学习状态。设计见已归档的 [OpenSpec 提案](../../openspec/changes/archive/2027-01-02-industrial-assembly-line-task-first-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-industrial-assembly-line-task-first-disclosure/design.md)及[任务表](../../openspec/changes/archive/2027-01-02-industrial-assembly-line-task-first-disclosure/tasks.md)。

## 320px 首态测量

本地构建预览使用 Chromium，在 320×800 视口为 396 个主题建立独立 zh-CN 上下文，阻断站外请求，加载后等待两帧，不滚动、不交互。首态字符包括导航和可见控件，完整测量见[第 109 轮扫描](../plans/interaction-redesign/checks/scan-results-2027-01-02-round109.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 810 | 474 |
| 可见段落或列表最长项 | 44 | 26 |
| 页面高度 | 2771px | 2049px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

本页首态字符减少 41.5%，最长项减少 40.9%，页面高度减少 26.1%。全站仍为零根级横向溢出和零未标记自制控件。队列从 C31 / D63 / E301 变为 C31 / D63 / E302，本页从 C 阅读复核转入 E 轮换抽查。下一项为大学人工智能“智能体与环境判断”。快照见[第 109 轮队列](../plans/interaction-redesign/checks/queue-2027-01-02-round109.csv)。

## 自动化验证

- `node tests/assembly-line-model.test.js` 的 6 项测试通过，覆盖 216 组站点时间组合。
- 工业流水线桌面/移动专项 24 项通过，覆盖默认折叠、条件与批次数摘要、预设选中状态、键盘展开、单步/运行、队列守恒、计时器、减少动态、320px、file 协议和两批次比较。
- `npm run check` 通过，浏览器矩阵 5,856 项通过、16 项按发布条件跳过，430 页冒烟通过，11/11 发布浏览器回归组通过。
- 互动证据完整性、静态检查、站点检查、Markdown 链接和 OpenSpec 严格验证均通过。
- 提交 `0841dbd7c498a7cfb1c6ab7e742f1faacaf19659` 推送后，[Actions #53209556914](https://github.com/houjibo/knowledge-visual/actions/runs/53209556914) 七个作业全部成功，含发布、部署和公开站点验证。归档提交 `a768414ee06152acb3b611b67c7c44bd184d2e90` 的 [Actions #53213559118](https://github.com/houjibo/knowledge-visual/actions/runs/53213559118) 也七项全部成功。最新公开 `release-version.json` revision 为 `a768414e`，`site_files_modified` 为 `false`；147 项资源标记由 Actions 发布验证通过。
- 公开目标页、控制器和模型与本地 SHA-256 一致。页面 `26c18a35d3e1bbf0942c719e003b7fe0239051e2181d5f3a1e0cc7fbebe742ec`，控制器 `b04201dcac4fa5a526274a8be47ddb418b19b34f9da0fc3821f2801d40610894`，模型 `232a38ba0a90a75ee58acf1cdee2bfc30abc34c26b08b55781998e9c6d33ca45`。
- 本机再次直接运行 147 项发布验证脚本时遇 TLS 握手超时，停止了后续重试。两个 Actions 运行中的相同验证步骤成功，最新公开 revision 和三个目标资源的直接下载哈希均核对通过。真实读屏听读与学习者试用尚未进行。

## 未验收边界

首态扫描不代表学生实际阅读量或学习效果。自动化检查不能替代真实手机、完整屏幕阅读器听读、真实产线适用性或学习者试用。8 件零件和固定工时仅是已说明边界的教学模型。
