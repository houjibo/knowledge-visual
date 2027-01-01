# 初中交流方式选择实验室渐进式任务复核

## 变更范围

页面把四种条件改成逐步完成的互动任务。初始状态保留当前题干、参与时间摘要、两个原生选择框和核对按钮。完整地点、网络、A/B 时间线及手动改变时间入口收在原生折叠区。三种交流方式的完整条件卡片默认折叠，提交判断后展开。答错时保留当前情境，答对后显示“继续下一情境”。四种条件全部答对后才显示结论题，并将焦点移到结论标题。

保留了条件模型、四个情境、结论判断、课程进度键、首次完成规则、写入失败重试、手动情境选择、目录搜索和课程导航。交互没有增加账号、网络通信或学习者数据采集。

变更由[已归档 OpenSpec 方案](../../openspec/changes/archive/2027-01-01-middle-online-learning-modes-progressive-flow/proposal.md)、[设计](../../openspec/changes/archive/2027-01-01-middle-online-learning-modes-progressive-flow/design.md)和[任务表](../../openspec/changes/archive/2027-01-01-middle-online-learning-modes-progressive-flow/tasks.md)记录。

## 首态测量

同一 Chromium 158.0.8127.18、320×800 本地发布服务器测量，修改前后均等待页面加载和两帧，未滚动、展开或作答。指标包括导航和控件文字，统计可见文本中的非空白字符。测量说明和完整 396 页结果见[第 102 轮扫描](../plans/interaction-redesign/checks/scan-results-2027-01-01-round102.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 878 | 321 |
| 可见段落或列表最长项 | 79 | 28 |
| 页面高度 | 3406px | 1376px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

修改后同一视口下第一个方式选择框完整位于视口内。全站 396 个主题页面扫描结果为零根级横向溢出、零未标记自制控件。目标页由 C 阅读复核转入 E 轮换抽查，见[最新队列](../plans/interaction-redesign/checks/queue-2027-01-01-round102.csv)。

## 自动化验证

- `npx playwright test tests/browser/middle-online-learning-modes.spec.js --reporter=line`，桌面和移动 16 项通过。
- `node tests/online-learning-modes-model.test.js`，5 项模型测试通过。
- `node tests/release-browser-groups.test.js`，发布分组配置通过。
- 新增行为覆盖初始折叠、错答不推进、答对后的下一步、Enter/Space 键盘操作、四情境进度、末题开放总结和焦点移动。
- 既有专项继续覆盖时间条件变化、保存失败重试、目录发现、320px、`file://` 与发布子路径。

完整 `npm run check` 通过，包含静态检查、桌面与移动浏览器回归、430 页加载冒烟和六组发布浏览器检查。Actions [#53145153267](https://github.com/houjibo/knowledge-visual/actions/runs/53145153267) 七个作业全部成功，桌面、移动、核心检查、发布构建、部署与 `verify-deployment` 均为成功。

公开 `release-version.json` revision 与提交 `4269e63771851c1c55c7c6a68eab318c05f35bcc` 相同，`site_files_modified=false`。公开页面、控制器和模型脚本的 SHA-256 均与本地一致。

| 公开资源 | SHA-256 |
| --- | --- |
| `computer/middle/online-learning-modes.html` | `b201476bf6900089893df18915d1474fe814f054efbd83abfc0daa90003735a0` |
| `computer/middle/assets/online-learning-modes.js` | `b0e81ed0c4e03bf42e412c9112f8c02ce558b7fc059a5f655ad51b261b8ba338` |
| `computer/middle/assets/online-learning-modes-model.js` | `b5c084861086047a160bca3a100e05bc574fd65e175b201d5d1a34b710773a9a` |

`KV_PUBLISHED_BASE_URL=https://houjibo.github.io/knowledge-visual/ npx playwright test tests/browser/middle-online-learning-modes.spec.js --reporter=line` 公网 10 项通过，6 项按本地存储、脚本延迟和站内发现的环境限制跳过。GitHub Actions 的 `verify-deployment` 也已成功运行仓库发布站点验收器。当前工作站直接调用 Python `urllib` 时多次遇到 TLS 握手超时，公开 manifest、资源哈希和 Chromium 公网专项均通过，远端完整验收作业成功。

## 未验收边界

自动化浏览器未替代真实手机和平板、完整屏幕阅读器听读和目标学习者试用。虚构情境只用于比较给定条件，不代表现实平台可用性或现实交流效果。
