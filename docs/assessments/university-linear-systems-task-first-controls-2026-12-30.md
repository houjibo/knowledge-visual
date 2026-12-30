# 大学线性方程组任务优先与控件复核

本轮处理 `math/uni/linear-systems.html`，先给短预测再查看高斯消元、三平面关系和解空间。长说明默认折叠，窄屏先显示任务与控件。

## 页面变化

- 四个主题入口改为语义页签，支持方向键、Home、End。几何与解空间模式改为原生按钮。
- 高斯消元调整为独立跟踪主元行和主元列，允许跳过零主元列、换行和存在自由变量。按当前有效增广矩阵预测唯一解、无穷多解或无解，错后可重试；反馈显示 `rank(A)` 与 `rank([A|b])`，改系数后预测和步骤重置。
- 几何模式增加“旋转视角是否改变解集”短任务，解空间模式增加“参数是否改变维数”短任务。较长定义和秩关系可按需展开。
- 三个教学 Canvas、四个角度/参数滑杆及几何模式增加名称、单位值和同步摘要。320px 下教学面板先于 Canvas，页头避开固定导航。
- 五题测验改为原生按钮。每题首答后锁定，切题保留答案，逐题答完后显示本轮总结。保留原 `linear-systems` 进度键与全题答对门槛，可重开一轮挑战。
- 修正一道测验中把等价通解列作两个答案的问题。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前基线 | 新增桌面/移动 10 项均失败，覆盖语义页签、高斯预测、任务面板、Canvas 状态、测验和 320px 顺序。 |
| 浏览器专项 | 新增用例桌面/移动共 10 项通过；已有有符号输入与无效输入回归 6 项通过。分类覆盖唯一解、无穷解、矛盾行、跳过主元列及行交换。测验检查 4/5 不完成、首答锁定与 5/5 后原进度键生效。 |
| 320px 初态 | 任务卡位于 Canvas 前，卡片底部约 504px，页头低于固定导航，根级宽度为 320px。全站扫描字符为 265，较原 251 增加 14；最长段由 21 增至 27；页面高从 1,276px 增至 1,518px。增加任务、控件标签和短状态反馈后页面更长，长解释已折叠。 |
| 全站扫描 | 396 个主题，根级横向溢出为零，未标记自制控件由 25 降至 21，涉及页由 7 降至 6。建议队列 B6/C56/D63/E271，本页从 B 移入 E。 |
| 全站本地验证 | `npm run check:static` 退出码为 0；严格 OpenSpec 553 项通过；Markdown 检查 3,537 个文件、4,565 条链接通过。浏览器项目收集桌面/移动各 2,837 项，总计 5,674 项，指纹 `2c9df29c03803eddb87b280f075782b9c70c33164f188401303099d7c81d5c67`。 |
| 发布验证 | Actions [#52766428265](https://github.com/houjibo/knowledge-visual/actions/runs/52766428265) 七个作业全部成功。公开 manifest revision `7d56d06af658054c4c4415f543a294aabf00c7ec` 且 `site_files_modified=false`。线性方程组页公开 SHA-256 `da7aa48f5088e2d7e94cb2a358073752e4f48d13466b0b4cb3cf20a65fc109bb`，与本地完全一致。 |
| 验收边界 | 未测真实设备、完整屏幕阅读器或学习者试用。 |

浏览器实拍见[320px](../plans/interaction-redesign/images/university-linear-systems-320-2026-12-30.png)和[1280px](../plans/interaction-redesign/images/university-linear-systems-1280-2026-12-30.png)。扫描与队列见[第七十六轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round76.json)和[第七十六轮队列](../plans/interaction-redesign/checks/queue-2026-12-30-round76.csv)。专项回归见[浏览器测试](../../tests/browser/university-linear-systems-task-first-controls.spec.js)及[有符号输入回归](../../tests/browser/university-linear-system-signed-input.spec.js)。
