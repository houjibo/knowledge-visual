# 小学条件分支机器人提示按需查看复核

## 变更范围

首态保留地图、三个规则控件、判断快照、单步操作和清楚的挑战目标。默认路线、另一条可行规则及重置说明改为默认关闭的原生详情，原有条件概念来源说明继续单独保留。

挑战目标仍是同一规则下无碰撞抵达目标，并让成立与不成立分支都执行过。地图、规则、碰撞、最近快照、学习进度、完成判定和文件离线能力没有变化。

设计见[OpenSpec 提案](../../openspec/changes/archive/2027-01-02-primary-condition-robot-guidance-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-primary-condition-robot-guidance-disclosure/design.md)及[任务表](../../openspec/changes/archive/2027-01-02-primary-condition-robot-guidance-disclosure/tasks.md)。原功能记录见[小学条件分支机器人核查](condition-branches-2026-11-12.md)。

## 首态测量

使用 Chromium 158.0.8127.18，在 320×800 本地发布服务器测量。每个主题使用新的 zh-CN 浏览器上下文，阻断站外请求，等页面加载和两帧，不滚动、不交互。测量包含导航和控件文字，完整数据见[第 106 轮扫描](../plans/interaction-redesign/checks/scan-results-2027-01-02-round106.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 832 | 663 |
| 可见段落或列表最长项 | 85 | 44 |
| 页面高度 | 2554px | 2343px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

全站 396 个主题根级溢出与未标记自制控件均为零。队列为 C34 / D63 / E299，本页从 C 阅读复核进入 E 轮换抽查，见[第 106 轮队列](../plans/interaction-redesign/checks/queue-2027-01-02-round106.csv)。

## 自动化验证

- `npx playwright test tests/browser/primary-computer-condition-branches.spec.js tests/browser/primary-condition-robot-progressive-guidance.spec.js --reporter=line`，桌面与移动共 38 项通过。
- 新增覆盖首态挑战目标、默认收起、键盘 Enter/Space 开合、44px 摘要、320px 无溢出、详情展开后继续单步，以及文件直开后完成原挑战。
- 页面模型、控制器、持久化逻辑和两个现有可行路线均未更改，既有机器人回归在上述 38 项中全部通过。
- 全库 `npm run check` 通过。桌面/移动 Playwright 5,846 项通过、16 项按环境跳过，430 页冒烟通过，十个发布浏览器组全部通过，组内数量为 2,035/22/2/4/3/8/4/5/5/4。
- `openspec validate --all --strict` 通过，568 项通过。Markdown 链接检查覆盖 3,712 个文件及 4,857 条本地链接；交互覆盖索引、发布组和 `git diff --check` 均通过。
- Actions [#53169404730](https://github.com/houjibo/knowledge-visual/actions/runs/53169404730) 核心、桌面、移动、构建、部署和部署校验全部成功。公开 manifest revision 为 `e4b2edfca55a6a6b32fb00d702e0fd5104f113eb`，`site_files_modified=false`。目标 HTML SHA-256 `51bde35e68d2f2f3b76a93c67de1d6096ce45620afd160d476faffe9161d60f3` 与本地一致，公网专项8项通过。

## 未验收边界

自动化不能替代真实手机与平板、完整屏幕阅读器听读和学习者试用。操作区首屏位置可能因设备字体、缩放和浏览器栏变化，仍应在真实设备上观察。
