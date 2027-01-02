# 高中统计三种抽样任务优先与方法按需查看

## 调整范围

高中数学统计页首卡改为短实验任务。学习者可依次运行简单随机、系统与分层抽样，观察选中编号和分层配额，并重新抽样。每种方法的解释移到默认收起的原生详情。抽样动画、随机过程、重置、样本数量、动态配额及其他统计入口没有改动。

设计见[OpenSpec 提案](../../openspec/changes/archive/2027-01-02-high-statistics-sampling-task-first-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-high-statistics-sampling-task-first-disclosure/design.md)和[任务表](../../openspec/changes/archive/2027-01-02-high-statistics-sampling-task-first-disclosure/tasks.md)。

## 320px 首态测量

使用全站扫描相同的 Chromium、320×800 视口、新的 zh-CN 上下文和站外请求阻断。页面 load 后等待两帧，不滚动、不交互。修改前数据取第111轮队列，修改后来自本地发布预览。发布清单标记 `site_files_modified: true`，本地测量不能作为公网部署证据。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 可见非空白字符 | 782 | 610 |
| 可见段落或列表最长项 | 87 | 79 |
| 页面高度 | 2485px | 2364px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

首态字符减少 22.0%，最长项减少 9.2%，页面高度减少 4.9%。第112轮重扫覆盖396个主题，根级溢出和未标记自制控件均为零。队列仍为 C30 / D63 / E303，本页留在 C 阅读复核并移至第19位；目前首位是小学 AI 特征分类。详见[扫描快照](../plans/interaction-redesign/checks/scan-results-2027-01-02-round112.json)与[队列快照](../plans/interaction-redesign/checks/queue-2027-01-02-round112.csv)。

首态见[320px 截图](evidence/high-statistics-sampling-round112-320.png)和[1280px 截图](evidence/high-statistics-sampling-round112-1280.png)。

## 自动化验证

- 新增默认折叠、任务可见、Enter/Space 和保留抽样状态专项。桌面与移动共4项通过。
- 高中统计既有专项、相关统计解释与大学统计交互合计138项通过。覆盖分层配额、三种抽样重置、候选耗尽与续批、数据分组、来源任务、百分位数、样本方差、回归图表、窄屏、文件直开和发布子路径。
- 全量 `npm run check` 已通过，包含静态检查、浏览器项目覆盖、5880 项桌面/移动浏览器检查（5864 通过、16 项按配置跳过）、430 页冒烟和 11/11 发布回归组。
- 全站 396 项扫描、优先队列交叉核对、互动覆盖、Markdown 链接及 OpenSpec 严格校验通过。
- 代码提交 `539159541f388e7fb7a6c7823d8fb8c36f113f17` 的 Actions [#53232002066](https://github.com/houjibo/knowledge-visual/actions/runs/53232002066) 七项作业全部成功，含部署、公网资源标记和已发布页面检查。公开 manifest revision 匹配提交，`site_files_modified` 为 `false`，147 项资源核验通过。
- 公网桌面/移动专项共4项通过。公开统计页长53,006字节，SHA-256 `3e846d077d485e65f00db08bfcf31db3a9919f32fad41badca3c5503033cc2de`，与本地完全一致。
- OpenSpec 已归档到 `openspec/changes/archive/2027-01-02-high-statistics-sampling-task-first-disclosure/`；全仓 567 项严格 OpenSpec 校验通过。归档文档提交 `63e36ff28fe7a1ae1dea02d2addf289c1f8be13e` 的 Actions [#53236265191](https://github.com/houjibo/knowledge-visual/actions/runs/53236265191) 七项全部成功。公开 manifest revision 匹配，`site_files_modified` 为 `false`，147 项资源通过部署后核验。本机重复拉取资源时遇到 TLS 握手超时，未把本机重试作为发布证据。
- 初始归档提交 `2537621f` 的静态门禁发现变更规格漏写用途并生成 `Purpose TBD` 占位；修正用途后，`63e36ff2` 的静态检查、完整 Actions 和部署后核验全部成功。
- 修改抽样首态后，历史样本方差来源检查增加了页面回退归一化，继续验证其原始课程内容和既有公开资源记录。历史来源记录与发布数据未改。

## 验收边界

单次抽样结果不证明某种方法总是更好，也不证明样本一定代表总体。页面的虚构教学材料和有限模拟不表示已完成真实调查或学习迁移验证。真实设备、完整屏幕阅读器听读与学习者试用仍待人工核验。
