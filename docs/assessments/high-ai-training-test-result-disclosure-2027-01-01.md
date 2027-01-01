# 高中人工智能训练/测试结果按需查看复核

## 变更范围

训练与测试实验保留图表、阈值、训练指标和查看留出测试结果的操作。八条训练样本、测试逐项结果以及结果解释分别放入默认关闭的原生详情。首次明确查看测试集后，逐项样本详情自动打开，便于对照预测和真实标签。测试真实标签与测试指标仍只由原有查看按钮揭示。

样本、分类算法、准确率、学习进度和完成条件保持不变。改动只影响 `ai/high/train-test-generalization.html` 的呈现方式和相应浏览器回归。完整设计见[已归档 OpenSpec 提案](../../openspec/changes/archive/2027-01-02-high-ai-training-test-result-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-high-ai-training-test-result-disclosure/design.md)和[任务表](../../openspec/changes/archive/2027-01-02-high-ai-training-test-result-disclosure/tasks.md)。

## 首态测量

使用 Chromium 158.0.8127.18，在 320×800 本地发布服务器测量。每个主题使用新的 zh-CN 浏览器上下文，阻断站外请求，等页面加载及两帧，不滚动、不交互。测量含导航和控件文字，完整结果见[第 105 轮全站扫描](../plans/interaction-redesign/checks/scan-results-2027-01-01-round105.json)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 初态非空白字符 | 813 | 388 |
| 可见段落或列表最长项 | 87 | 58 |
| 页面高度 | 2647px | 1655px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

全站 396 个主题根级溢出和未标记自制控件均为零。队列为 C35 / D63 / E298，本页由 C 阅读复核进入 E 轮换抽查，详见[第 105 轮队列](../plans/interaction-redesign/checks/queue-2027-01-01-round105.csv)。

## 自动化验证

- `npx playwright test tests/browser/high-ai-train-test-visualization.spec.js tests/browser/high-ai-train-test-progressive-disclosure.spec.js --reporter=line`，桌面和移动共 16 项通过。
- 覆盖默认收起、手动查看训练样本、测试标签和指标边界、揭示后自动展开、再次调参警示、Enter/Space 开合、44px 摘要目标、320px 无溢出和本地文件直开。
- `python3 scripts/check_high_ai_judgment_evidence.py` 通过。历史评估校验在比对资源哈希前，将本轮页面包装还原为历史呈现，没有改写既有评估材料。
- `node tests/release-browser-groups.test.js`、交互覆盖索引生成与检查通过。专项已加入移动发布浏览器回归。
- 本地全量 `npm run check` 通过。桌面/移动 Playwright 5,838 项通过、16 项按环境跳过，430 页发布包冒烟通过，九个发布浏览器组均通过，组内数量为 2,035/22/2/4/3/8/4/5/5。
- `openspec validate --all --strict` 通过，567 项通过。Markdown 链接检查覆盖 3,707 个文件及 4,845 个本地链接。交互覆盖索引、页面盘点和 `git diff --check` 均通过。
- Actions [#53164932816](https://github.com/houjibo/knowledge-visual/actions/runs/53164932816) 的核心检查、桌面/移动回归、构建、部署和部署核验全部成功。公开 manifest revision 为 `68789e4d95ccc6f5a0e4488b8188d84eca988cd2`，`site_files_modified:false`。
- 公开专项 `KV_PUBLISHED_BASE_URL=https://houjibo.github.io/knowledge-visual/ npx playwright test tests/browser/high-ai-train-test-progressive-disclosure.spec.js --reporter=line` 桌面与移动 10 项全部通过。与智慧社会专项组合执行时共 14 项通过、6 项按环境跳过。
- 训练/测试页及共享依赖的本地/公网 SHA-256 完全一致。训练/测试页为 `eb6a67b0609d779693acaeaae96a8ba4601dc1564d1bfafab35ae8b55b85c4ac`，`assets/js/subject-progress.js` 为 `47c513e8288190a4058eb4155118b0de438dae8fd5c45a207b2b04c47a620307`，`assets/css/subject-learning.css` 为 `8274e77992fa19caf8750d9402e2af30f90f7f87da3ea8fd71372e149e926781`。

## 未验收边界

自动化浏览器不能替代真实手机和平板、完整屏幕阅读器听读及目标学习者试用。详情摘要在常见桌面和移动浏览器中的语义与键盘操作已覆盖，实际读屏器表现仍需人工验证。
