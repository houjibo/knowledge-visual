# 大学傅里叶级数先预测后观察与控件复核

本轮处理 `math/uni/fourier-analysis.html`。先让学生预测方波频谱，再调波形与谐波参数观察时域和频域。展开公式细节或概念卡片由学生决定。

## 页面变化

- 学习、练习和测验三个入口改为语义页签，支持方向键、Home 和 End。
- 学习区新增方波奇次谐波短预测。错选后可重试，答对后锁定该题。
- 系数积分和六张概念卡默认折叠，练习提示按需展开。
- 波形选择按钮具备选中状态。N、速度滑杆有显式名称、可读单位值和同步 Canvas 摘要。
- 波形、频谱和练习画布具备动态文字替代。误差和频谱只在输入变化时重算，波形动画只在学习页签可见且文档处于前台时运行。
- 练习保留四关与两关完成门槛，但同一关只计一次。测验四题改为原生按钮，每题首选后锁定，保留 3/4 通过门槛和重做入口。
- 保留现有傅里叶解析式和 `fourier-analysis` 进度键。
- 320px 下先显示任务及其控制，再显示画布，交互目标至少 44px 高。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前基线 | 七个专项场景在桌面/移动共运行 14 项，14 项全部失败。入口缺少页签语义，任务和画布名称缺失，滑杆没有关联标签，重复检查同一练习可重复计分，测验选择区不能用键盘作答，手机画布排在任务前。 |
| 专项浏览器 | 14 项通过。覆盖键盘页签、错后重试、波形选择状态、参数名称/单位值、画布摘要、练习关卡去重、测验首答锁定和重做、动画离开学习页签后停止、默认折叠及 320px 顺序。 |
| 320px 首态 | 根宽 320px，无横向溢出。预测卡在画布前，波形和参数控制同处面板，按钮与滑杆至少 44px 高。 |
| 初态变化 | 首态字符 591→294，减少约 50.3%；最长段落或列表项 21→24 字；页面高度 1,538→1,630px，增加 92px。字符减少来自概念卡与练习提示折叠，页面高度增加来自预测卡和可操作控件。 |
| 全站扫描 | 396 个主题，根级横向溢出为 0。未标记控件 9→6，相关页 3→2。建议队列 B3/C56/D63/E274 调整为 B2/C56/D63/E275，本页由 B 类操作复核转入 E 类轮换抽查。 |
| 浏览器项目收集 | 桌面/移动各 2,865 项，总计 5,730 项，指纹 `b365a35b9ef8ce4947b0f84dcfc0cd8357c15ecee04b4cf21facf05a3656b715`。收集覆盖检查不表示所有用例均已执行。 |
| 本地静态门禁 | `npm run check:static` 通过。严格 OpenSpec 557 项通过，3,557 个 Markdown 文件和 4,612 条本地链接通过。 |
| 发布验收 | Actions [#52678161503](https://github.com/houjibo/knowledge-visual/actions/runs/52678161503) 发布傅里叶页，[#52688317478](https://github.com/houjibo/knowledge-visual/actions/runs/52688317478) 发布 DOM 读序修复。最终累积发布 [#52692051455](https://github.com/houjibo/knowledge-visual/actions/runs/52692051455) 全部作业成功，manifest revision `e764258307098ed2ebf64fda0b95544a51605c9b`，`site_files_modified=false`。公开傅里叶页 36,612 字节、SHA-256 `3390b0443a04e328fe7338fab7949a88900be49c7a7f92def384d33407a24090`，与该提交逐字节一致。 |
| DOM 读序补充 | 后续检查发现纯 CSS 前移不能保证虚拟浏览顺序。控制面板现已重排到 DOM 中对应 Canvas 之前，独立断言纳入三页共用专项，40 项通过；完整屏幕阅读器听读仍未验收。 |
| 验收边界 | 已核对本地 Chromium 桌面、移动截图和窄屏行为。真实手机、完整屏幕阅读器听读和学习者试用仍未验收。 |

截图见[320px 学习页](../plans/interaction-redesign/images/university-fourier-320-2026-12-30.png)、[320px 练习页](../plans/interaction-redesign/images/university-fourier-practice-320-2026-12-30.png)和[1280px](../plans/interaction-redesign/images/university-fourier-1280-2026-12-30.png)。专项用例见[浏览器测试](../../tests/browser/university-fourier-task-first-controls.spec.js)。全站观察见[第八十轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round80.json)和[队列快照](../plans/interaction-redesign/checks/queue-2026-12-30-round80.csv)。最终累积发布 #52692051455 的静态、浏览器、构建、部署与公开核验均通过。真实设备、完整屏幕阅读器听读和学习者试用仍待验收。
