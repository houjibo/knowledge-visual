# 大学复变函数先预测后观察与控件复核

本轮处理 `math/uni/complex-analysis.html`。学习者先预测平方映射的辐角，再选择函数观察复平面网格，最后进入三项短练习和四题测验。

## 页面变化

- 学习、练习和测验改为语义页签，支持方向键、Home 和 End。
- 学习入口新增 `z²` 辐角加倍预测，错误后可重试，答对后锁定。
- 五类映射函数和三项练习目标按钮公开选中状态。指数映射练习不再无条件显示达成，并改为读出中心像的辐角。
- 网格密度、视角和练习滑杆有明确标签与单位读数，四个 Canvas 根据当前映射和参数提供动态摘要。扇形中心输入点和像点以标记突出。
- 四张概念卡默认折叠，320px 下先显示任务和控件，再显示复平面画布。交互目标至少 44px。
- 测验选项改为原生按钮，每题首答锁定，全部作答后才能提交，维持 3/4 完成门槛和 `complex-analysis` 进度键。
- 保留现有复数运算、五类映射函数和题库。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前基线 | 六个专项场景在桌面/移动共运行 12 项，12 项全部失败。缺少语义页签、预测任务和控件名称；指数映射练习恒报达成；测验答案为不可键盘聚焦的 div；手机先显示画布。 |
| 专项浏览器 | 12 项通过。覆盖键盘页签、预测重试、函数选中状态、复平面样例读数、滑杆名称和值、三个练习边界、测验首答锁定、3/4 完成门槛及 320px 任务顺序。 |
| 320px 首态 | 根宽 320px，无横向溢出。任务和函数控制在画布前，按钮与滑杆至少 44px 高。指数映射练习截图明确显示中心输入点和像点均落在实轴。 |
| 初态变化 | 首态字符 584→317，减少约 45.7%；最长段落或列表项保持 27 字；页面高度 2,448→2,047px，减少 401px。概念卡折叠减少持续阅读和页面高度，新预测卡补入简短操作。 |
| 全站扫描 | 396 个主题，根级横向溢出为 0。未标记控件 6→3，相关页 2→1。队列 B2/C56/D63/E275 调整为 B1/C56/D63/E276，本页由 B 类操作复核转入 E 类轮换抽查。 |
| 浏览器项目收集 | 桌面/移动各 2,871 项，总计 5,742 项，指纹 `0877fe499dd42c04bcf1cb2a05aadfe0d5f77e74acf6ea99e45b3c5a74e0c4bd`。该检查验证收集清单，不表示所有用例均已执行。 |
| 本地静态门禁 | `npm run check:static` 通过。严格 OpenSpec 558 项、3,562 个 Markdown 文件和 4,622 条本地链接通过。数学复数运算模型和浏览器专项 12/12 通过。 |
| 发布验收 | Actions [#52684428342](https://github.com/houjibo/knowledge-visual/actions/runs/52684428342) 发布复变函数页，[#52688317478](https://github.com/houjibo/knowledge-visual/actions/runs/52688317478) 发布 DOM 读序修复。最终累积发布 [#52692051455](https://github.com/houjibo/knowledge-visual/actions/runs/52692051455) 全部作业成功，manifest revision `e764258307098ed2ebf64fda0b95544a51605c9b`，`site_files_modified=false`。公开页面 41,925 字节、SHA-256 `084a5ef7968308b9082f6b81e0b390606ce9656cd688e882eaa34c984b085c98`，与该提交逐字节一致。 |
| DOM 读序补充 | 后续检查发现纯 CSS 前移不能保证虚拟浏览顺序。控制面板现已重排到 DOM 中对应 Canvas 之前，独立断言纳入三页共用专项，40 项通过；完整屏幕阅读器听读仍未验收。 |
| 验收边界 | 已核对本地 Chromium 桌面与 320px 截图。真实手机、完整屏幕阅读器听读和学习者试用尚未验收。 |

截图见[320px 学习页](../plans/interaction-redesign/images/university-complex-analysis-320-2026-12-30.png)、[320px 指数映射练习](../plans/interaction-redesign/images/university-complex-analysis-practice-320-2026-12-30.png)和[1280px](../plans/interaction-redesign/images/university-complex-analysis-1280-2026-12-30.png)。专项用例见[浏览器测试](../../tests/browser/university-complex-analysis-task-first-controls.spec.js)。全站观察见[第八十一轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round81.json)和[队列快照](../plans/interaction-redesign/checks/queue-2026-12-30-round81.csv)。
