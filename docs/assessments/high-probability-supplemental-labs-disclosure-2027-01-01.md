# 高中概率补充实验按需展开复核

## 变更范围

高中概率页保留五个主题入口及首个随机事件实验。事件独立性和概率法则两个补充实验移入原生详情区，首态显示可直接进入的实验链接和短摘要。原有片段 ID 保留，链接与直接片段地址均会打开对应实验。通过页内链接进入时焦点落在详情摘要，摘要可用 Enter 和 Space 开合。

概率模型、样本空间、计算题和课程完成行为未改。折叠只控制呈现，不清除实验答案或记录。

详细方案见[已归档 OpenSpec 变更](../../openspec/changes/archive/2027-01-01-high-probability-supplemental-labs-disclosure/proposal.md)、[设计](../../openspec/changes/archive/2027-01-01-high-probability-supplemental-labs-disclosure/design.md)和[任务表](../../openspec/changes/archive/2027-01-01-high-probability-supplemental-labs-disclosure/tasks.md)。

## 首态测量

使用 Chromium 158.0.8127.18，在 320×800 本地发布服务器测量，等待页面加载和两帧，不滚动、不展开、不作答。测量包括导航和控件文本。完整扫描口径见[第 103 轮结果](../plans/interaction-redesign/checks/scan-results-2027-01-01-round103.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 847 | 263 |
| 可见段落或列表最长项 | 66 | 19 |
| 页面高度 | 3539px | 1432px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

第 103 轮扫描覆盖 396 个主题页，根级横向溢出为零，未标记自制控件为零。目标页由 C 阅读复核进入 E 轮换抽查，见[队列快照](../plans/interaction-redesign/checks/queue-2027-01-01-round103.csv)。

## 自动化验证

- `npx playwright test tests/browser/high-probability-laws.spec.js tests/browser/high-event-independence.spec.js tests/browser/high-probability-experiment.spec.js --reporter=line`，桌面和移动共 20 项通过。
- 覆盖两个详情默认关闭、五个主题保留、44px 入口与摘要、原链接键盘进入、Enter/Space、焦点样式、两个原片段直接进入、不写入本地进度、320px 无横向溢出。
- 原事件独立性、概率法则、骰子和摸球实验回归继续运行。
- 发布浏览器分组增加本专项移动检查，配置测试通过。
- `openspec validate --all --strict`，566 项通过。
- 完整 `npm run check` 通过，包含静态检查、桌面和移动浏览器回归、430 页加载冒烟及七组发布浏览器检查。
- `git diff --check`、Markdown 链接检查通过。
- Markdown 链接扫描共检查 3,697 个文件和 4,825 个本地链接。
- Actions [#53153170009](https://github.com/houjibo/knowledge-visual/actions/runs/53153170009) 的七个作业成功。公开 manifest revision 为 `90d06625263fdb09f12b7ccc3cf7e2b9b7bc17e5`，概率 HTML 与本地 SHA-256 均为 `b79b3ae6feafd082207a0c5dc7461dbe9901a9cc988e90b0bf6ceb4ad70b6b8d`，公网专项桌面和移动 8 项通过；已完成归档。

## 未验收边界

浏览器自动化未替代真实手机和平板、完整屏幕阅读器听读与目标学习者试用。折叠结构由原生 `details` 提供，复杂辅助技术组合仍需实际设备验证。
