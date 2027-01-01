# 高中查找策略任务优先与按需展开复核

## 变更范围

首屏现在先呈现当前查找条件、预测选择和单步/连续操作。规模、顺序、目标、重置及恢复示例放在默认关闭的原生条件区。五项挑战、列表和进度保存说明放入默认关闭的挑战区，摘要动态显示完成数。暂停按钮只在连续运行期间出现。

顺序查找、二分查找、预测结果、挑战门槛、存储格式、直接文件使用方式和数据模型均保持原样。本轮没有新增计分或学习成效声明。

设计与验收见已归档的 [OpenSpec 提案](../../openspec/changes/archive/2027-01-02-high-computer-search-strategies-progressive-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-high-computer-search-strategies-progressive-disclosure/design.md)及[任务表](../../openspec/changes/archive/2027-01-02-high-computer-search-strategies-progressive-disclosure/tasks.md)。

## 320px 首态测量

使用 Chromium 158.0.8127.18，在 320×800 本地发布包中逐页测量。每个主题使用新的 zh-CN 浏览器上下文，阻断站外请求，加载后等待两帧，不滚动、不交互。数据包含导航和可见控件文字，完整结果见[第 108 轮扫描](../plans/interaction-redesign/checks/scan-results-2027-01-02-round108.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 810 | 518 |
| 可见段落或列表最长项 | 55 | 31 |
| 页面高度 | 2882px | 2021px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

本页首态字符减少 36.0%，最长项减少 43.6%，页面高度减少 29.9%。全站 396 个主题仍为零根级横向溢出、零未标记自制控件。队列由 C33 / D63 / E300 变为 C32 / D63 / E301，本页由 C 阅读复核转入 E 轮换抽查；下一项是模拟世界工业流水线。队列见[第 108 轮快照](../plans/interaction-redesign/checks/queue-2027-01-02-round108.csv)。

## 自动化验证

- 查找策略桌面/移动专项 23 项通过，1 项发布包子路径测试按移动项目条件跳过。
- 专项验证首态折叠、条件摘要、键盘展开、挑战摘要 0/5 至 5/5 更新、预测与比较轨迹、计时暂停、存储拒写重试、320px 横溢、离线直开及桌面发布包子路径。
- `node tests/search-strategies-model.test.js` 通过，`python3 scripts/check_site.py` 检查 430 个 HTML 文件通过。
- 本地全库 `npm run check` 通过，覆盖静态门禁、完整桌面/移动浏览器矩阵、430 个 HTML 页面冒烟和五组发布浏览器回归。首次公开验收 [Actions #53194954166](https://github.com/houjibo/knowledge-visual/actions/runs/53194954166) 暴露既有公网 smoke 脚本未展开参数区便直接更换顺序，导致首个场景超时。已在 `88b8eb17` 增加展开动作和精确历史复原检查，修正版专项 18.5 秒通过。
- 修正版全量 [Actions #53199037737](https://github.com/houjibo/knowledge-visual/actions/runs/53199037737) 七个作业全部成功，严格 OpenSpec、发布构建、部署与线上验收通过。公开 manifest revision 为 `88b8eb170c9bee90340aff8ffe81ab8c969aa13d`，`site_files_modified` 为 `false`。部署检查核对 147 项公开资源，查找策略 HTML、控制器及模型的公开 SHA-256 与本地字节一致。补充本地资源复核时遇到一次 TLS 握手超时，Actions 检查和直接资源哈希核对均通过。

## 未验收边界

首态扫描不代表学生实际阅读量或学习效果。自动化检查不能替代真实手机、完整屏幕阅读器听读和目标学段学习者试用。该页仍以有限输入演示比较次数，不用于推断真实设备运行时长。
