# 高中 AI 分类阈值页面的试点挑战按需展开

## 目标与改动

分类阈值主实验保留先预测、后揭晓和阈值 9/4 对比。独立的试点部署判断和模型边界/来源依据现在各自位于原生折叠区，首态仍显示明确入口。折叠不改变主实验完成条件，也不将独立试点练习计入原主题进度。

## 320px 复核

| 项目 | 第 89 轮基线 | 本轮 | 变化 |
| --- | ---: | ---: | ---: |
| 首态可见字符 | 1,119 | 497 | 减少 55.6% |
| 最长段落或列表项 | 100 字 | 73 字 | 减少 27.0% |
| 页面高度 | 4,323px | 2,240px | 减少 48.2% |
| 根级横向溢出 | 0px | 0px | 无 |

试点挑战仍可在首态明确找到，模型边界和指标来源也可单独展开。桌面与 320px 全页首态截图已查看：

- [桌面 1280px](evidence/high-ai-threshold-disclosure-1280.png)
- [移动 320px](evidence/high-ai-threshold-disclosure-320.png)

## 自动化验证

- `npx playwright test tests/browser/high-ai-threshold-errors.spec.js tests/browser/high-ai-judgment-tradeoffs.spec.js`，桌面与移动共 24 项通过。
- 阈值模型的 3 项单元测试和试点决策模型的 2 项测试通过。
- 历史指南证据摘要和生成目录历史检查通过。
- `npm run check` 全部阶段完成，含静态门禁、完整浏览器矩阵、页面冒烟和发布套件；发布子路径专项 3 项通过。

浏览器回归覆盖默认折叠、核心任务仍可见、Enter/Space 开合、320px 无横溢、主实验阈值结果、试点题反馈订正、存储不写入边界、文件和发布子路径。本地截图与自动化结果不替代真实设备、完整屏幕阅读器听读和学习者试用。

## 全站扫描

干净 revision 的[第九十轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-31-round90.json)覆盖 396 个主题，根级横向溢出和未标记控件均为 0。建议队列为 C50/D63/E283；本页从 C 队列首位转入 E 队列第 49 位。扫描记录绑定 `94576c3c67112dfd2ee616df8d86f2d1d6ef323f`，`site_files_modified=false`。

## 发布状态

代码与检查材料提交为 `94576c3c67112dfd2ee616df8d86f2d1d6ef323f`，扫描与队列记录提交为 `741185744e86475cdd0098cbb83ae7df6ea9f01c`。Actions [#52855043825](https://github.com/houjibo/knowledge-visual/actions/runs/52855043825) 八个作业全部成功。公开 manifest revision 为 `741185744e86475cdd0098cbb83ae7df6ea9f01c`，`site_files_modified=false`；147 个代表资源核验通过，阈值页面及六个关联 CSS/脚本逐字节匹配本地 SHA-256。公开 Chromium 320px 路径验证默认折叠、Enter/Space 展开收起、核心阈值预测 75% 精确率和零横向溢出。
