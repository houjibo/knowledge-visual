# 大学级数任务优先与实验控件复核

本轮处理 `math/uni/series.html`。数项级数、幂级数和傅里叶实验先给短预测，测验和说明区减少连续阅读。

## 页面变化

- 四个主题改为具有关联面板的语义页签，支持方向键、Home、End、Enter 和 Space。
- 三组实验先呈现预测任务。错误可以重试，数项类型变化会清除旧预测。
- 收敛判别、幂级数边界和傅里叶说明收进默认关闭的原生折叠区。
- 选择器和滑杆补标签和单位化读数。三张 Canvas 名称随实验状态更新。
- 手机页头避让固定导航，任务和控制排在画布前。操作按钮和页签触控高度至少 44px。
- 五题练习使用原生按钮。首次选择后锁定整题答案并将焦点移到反馈；保留随机抽五题、3/5 首答门槛和 `series` 进度键。
- 吉布斯过冲百分比改为按波形跳幅计算，过冲搜索采用比绘图更密的采样。数项与傅里叶逐项动画可手动停止，切换主题时会清理计时器并同步按钮状态。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前基线 | 首批桌面/移动用例 12 项全部失败，分别暴露缺失的语义页签、短任务、具名控件、原生测验按钮和窄屏优先级。随后补入动画停止与切换清理用例。 |
| 专项浏览器 | 桌面/移动 14 项通过。覆盖四种数项级数的边界读数、R=1 幂级数、调节后的滑杆值、方波约 9% 跳幅过冲、三角波无跳变过冲、两种动画的显式停止和离开主题清理、测验首答锁定和 3/5 进度边界。 |
| 窄屏 | Chromium 320px 下根页面宽度 320px。页头在固定导航下方，预测按钮、类型选择和滑杆排在 Canvas 前，操作目标至少 44px。 |
| 桌面与离线 | Chromium 1280px 截图已查看。直接 `file://` 打开后完成傅里叶短任务，页面异常数为零。 |
| 全站扫描 | 396 个主题页无根级横向溢出。全站未标记控件为 17 个、涉及 5 页。级数页初态字符 248→199，最长段保持 19，页面高 1,120→1,175px，未标记控件 4→0。队列由 B6/C56/D63/E271 调整为 B5/C56/D63/E272，本页进入 E 类轮换抽查。 |
| 浏览器项目收集 | 桌面/移动各 2,844 项，总计 5,688 项；指纹 `97961b1082c93b4af4050e20bf090b94aa94c1811c8e4e820873dbfc33e7c915`。收集检查不代表整套用例执行。 |
| 完整门禁 | `npm run check:static` 通过，包含严格 OpenSpec、Markdown 链接、页面清单和交互索引检查。专项 Playwright 14 项通过，`npm run check:browser-projects` 通过，桌面/移动各 2,844 项。 |
| 发布验证 | Actions [#52766428265](https://github.com/houjibo/knowledge-visual/actions/runs/52766428265) 七个作业全部成功。公开 manifest revision `7d56d06af658054c4c4415f543a294aabf00c7ec` 且 `site_files_modified=false`。级数页公开 SHA-256 `7b5a6d03e624bafa8bfd7e2353acc3e4eadd02461769e715ac4d2b52562fc22e`，与本地完全一致。 |
| 验收边界 | 未测真实手机、完整屏幕阅读器听读和学习者试用。 |

浏览器实拍见[320px](../plans/interaction-redesign/images/university-series-320-2026-12-30.png)和[1280px](../plans/interaction-redesign/images/university-series-1280-2026-12-30.png)。专项用例见[浏览器测试](../../tests/browser/university-series-task-first-controls.spec.js)。扫描与队列见[第七十七轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round77.json)和[第七十七轮队列](../plans/interaction-redesign/checks/queue-2026-12-30-round77.csv)。
