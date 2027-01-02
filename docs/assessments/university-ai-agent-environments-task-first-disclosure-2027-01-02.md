# 大学人工智能智能体环境任务优先与按需展开复核

## 调整范围

把页面说明压缩为“看线索，判断环境与策略”，当前场景显示题号进度和三项判断提示。作答证据仍包括任务状态、传感读数、状态转移和决策规则。三个概念提示、一次状态转移例子，以及独立的目标最优/示例人选比较默认收起，需时用原生详情打开。已有的 `#rational-behavior` 片段链接会自动展开扩展练习。原四场景答案、反馈、完成保存和重试逻辑保持不变。

交互设计和要求见 [OpenSpec 提案](../../openspec/changes/archive/2027-01-02-university-ai-agent-environments-task-first-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-university-ai-agent-environments-task-first-disclosure/design.md)及[任务表](../../openspec/changes/archive/2027-01-02-university-ai-agent-environments-task-first-disclosure/tasks.md)。

## 320px 首态测量

本地发布包 Chromium 扫描使用 320×800 视口、新建 zh-CN 上下文并阻断站外请求，页面加载后等待两帧，不滚动、不交互。字符数包括导航和可见控件文字。完整结果见[第 110 轮扫描](../plans/interaction-redesign/checks/scan-results-2027-01-02-round110.json)和[队列快照](../plans/interaction-redesign/checks/queue-2027-01-02-round110.csv)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 首态非空白字符 | 809 | 310 |
| 可见段落或列表最长项 | 103 | 37 |
| 页面高度 | 3238px | 1711px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

首态字符减少 61.7%，最长项减少 64.1%，页面高度减少 47.2%。全站 396 个主题仍为零横向溢出和零未标记自制控件。队列从 C31 / D63 / E302 调整为 C30 / D63 / E303，本页从 C 阅读复核转入 E 轮换抽查。下一项为初中人工智能“手写规则与学习阈值”。本轮扫描基于本地未提交预览，manifest 标记 `site_files_modified: true`，不能用于公开部署结论。

初态和答题画面见[320px 初态截图](evidence/agent-environments-round110-initial-320.png)、[320px 作答截图](evidence/agent-environments-round110-320.png)和[1280px 作答截图](evidence/agent-environments-round110-1280.png)。

## 自动化验证

- 智能体环境与理性行为桌面/移动专项合计 18 项通过，覆盖四场景判定与保存、扩展练习、Enter/Space、片段定位、默认折叠、场景进度同步、320px、file 直开和发布子路径。
- 场景模型仍覆盖 48 组答案组合；CS2023 来源记录和行为比较资源指纹已同步更新。
- `npm run check` 通过：全量浏览器 5,860 项通过、16 项按配置跳过；430 页冒烟和 11/11 发布回归组通过。回归组计数为 2037 / 22 / 2 / 4 / 3 / 8 / 4 / 5 / 5 / 4 / 5。
- 静态门禁、互动覆盖、来源与资源指纹、Markdown 链接和严格 OpenSpec 566 项通过。
- 代码提交 `87c4db2095d46ecef7b71f0ea7fcd8d4ccaa63df` 的 Actions [#53217898054](https://github.com/houjibo/knowledge-visual/actions/runs/53217898054) 七个作业全部成功，含 147 项公开资源标记验证。公开 `release-version.json` revision 与代码提交一致，`site_files_modified` 为 `false`。
- OpenSpec 归档提交 `4884e8eb26cc89dd3f29663eca147b6b87faa474` 的 Actions [#53221479200](https://github.com/houjibo/knowledge-visual/actions/runs/53221479200) 七个作业全部成功。最新公开 manifest revision 为 `4884e8eb`，`site_files_modified` 为 `false`，147 项资源验证通过。目标页和六项直接依赖仍与代码提交 SHA-256 一致。
- 公开 HTML、控制器、模型和样式资源与提交 SHA-256 一致。HTML `6663cfb61b397ad733f23dd672685f8eb2a20adb0c555d94150673de3ef4226a`，样式 `5b17b2503d8298a51dd5bf17bd21ff87e4c91575db884293c6a794dff7d53158`，场景控制器 `033ed83883b3e20523aca998924a9b860dd0bb8d7b5d9db0a07262b16ca91ae6`，行为控制器 `57674b1606b29ac43529252f46646004c73237eaa6008598a332a5422eb2bae0`。两项模型哈希分别为 `7f202862cd4388ffaf467baaf4aea1d68ec36b1baa7df96657e6c032b1c85750` 与 `662b7c5dd750f6ec8e862a9c2ab29ae7c3d0cafc213e00a526314f24782ef893`，共享进度脚本为 `47c513e8288190a4058eb4155118b0de438dae8fd5c45a207b2b04c47a620307`。
- 真实学习者试用、真实设备检查与完整读屏听读尚未进行。

## 验收边界

进度条只显示四个场景中的当前位置，不表示掌握程度。场景是简化虚构任务。首态扫描只能描述可见文字和页面高度，不能推断实际阅读量、完成时间或学习效果。
