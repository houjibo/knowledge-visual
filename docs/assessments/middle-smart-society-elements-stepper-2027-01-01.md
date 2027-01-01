# 初中智慧社会系统六要素逐项匹配复核

## 变更范围

六要素首步改为一次显示一个当前要素和六个候选环节。正确确认后自动进入下一项，状态区播报当前进度，已通过的映射可在原生详情中回看。错答后保留当前项并将焦点送回所选项。六项全部正确后才打开系统边界判断并将焦点移至下一步标题。

系统映射模型、后续五个边界案例、自主可控判断、课程完成键、存储重试和本地合成数据边界保持不变。没有保存逐项答案或新增进度键。

设计记录见[已归档 OpenSpec 变更](../../openspec/changes/archive/2027-01-02-middle-smart-society-element-stepper/proposal.md)、[设计](../../openspec/changes/archive/2027-01-02-middle-smart-society-element-stepper/design.md)和[任务表](../../openspec/changes/archive/2027-01-02-middle-smart-society-element-stepper/tasks.md)。

## 首态测量

使用 Chromium 158.0.8127.18，在 320×800 本地发布服务器测量，等待页面加载和两帧，不滚动、不交互。测量含导航与控件文本。完整扫描见[第 104 轮结果](../plans/interaction-redesign/checks/scan-results-2027-01-01-round104.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 844 | 517 |
| 可见段落或列表最长项 | 79 | 79 |
| 页面高度 | 3463px | 2020px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

第 104 轮覆盖 396 个主题页，根级横向溢出为零，未标记自制控件为零。目标页由 C 阅读复核进入 E 轮换抽查，见[队列快照](../plans/interaction-redesign/checks/queue-2027-01-01-round104.csv)。

## 自动化验证

- `npx playwright test tests/browser/middle-ai-smart-society-system.spec.js --reporter=line`，桌面和移动共 10 项通过。
- `node tests/smart-society-system-model.test.js`，六要素、系统边界和自主可控模型检查通过。
- `node tests/release-browser-groups.test.js` 通过，专项移动回归加入发布检查分组。
- 浏览器覆盖首态单项和六选项、无选择反馈、错答不推进、进度和已匹配清单、全对后开放下一步、键盘确认、窄屏、存储失败重试和文件直开。
- 与图书智能体共用页面的回归 18 项通过；全量 `npm run check` 通过，浏览器 5,828 项通过、16 项因本机条件跳过，430 页冒烟及八组发布回归全部通过，分组结果为 2,035/22/2/4/3/8/4/5 项。
- OpenSpec 严格校验 567 项通过。Markdown 链接检查覆盖 3,702 个文件和 4,834 个本地链接。交互覆盖索引与页面盘点均保持同步。
- 页面和专项测试被较早的学习历史评估按哈希留档。校验器在比对历史时先撤销本轮页面与测试改动，以继续验证历史原值；历史评估没有改写。

提交 `523e79fc` 的 Actions [#53160081408](https://github.com/houjibo/knowledge-visual/actions/runs/53160081408) 中核心检查、桌面和移动回归均成功。该提交部署任务因 main 已前进到 `68789e4d` 而跳过。公开 manifest 现为 `68789e4d95ccc6f5a0e4488b8188d84eca988cd2`，`site_files_modified:false`。智慧社会页、共享模型和进度/样式依赖均与本地 SHA-256 匹配。它与第 105 轮训练/测试页合并执行的公网专项共 14 项通过、6 项按条件跳过，其中本页专项为 4 项通过、6 项跳过。具体发布和哈希记录见[第 105 轮评估](high-ai-training-test-result-disclosure-2027-01-01.md)。

## 未验收边界

自动化浏览器未替代真实手机和平板、完整屏幕阅读器听读和目标学习者试用。实际学习者能否通过连续六项更好理解系统数据闭环，仍待可用性观察。
