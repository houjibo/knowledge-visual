# 高中化学终体积偏差与浓度关系

本轮在[物质的量页面](../../chemistry/high/mole-concept.html)的目标浓度计算后，加入三个配液终体积情景。学习者在固定 `n = 0.100 mol NaCl` 下，先判断实际浓度相对 `0.20 mol/L` 目标值的高低，再独立计算 `c = n / V`。每条记录的输入与核对结果相互独立；计算和判断都正确后才显示推导。

## 课程来源与范围

2025 日常修订版高中化学课标的必修主题 1.3 要求初步学会溶液配制等实验基础知识与技能，主题 1.4 要求树立实验安全与环保意识，主题 1.5 将配制一定物质的量浓度的溶液列为学生必做实验。主题 1 学业要求第 5 条包含物质的量、摩尔质量与物质的量浓度关系的简单计算。来源文本与页码见[课标范围账本](high-chemistry-required-scope-hs25-2026-12-12.json)；公开副本 SHA-256 为 `f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f`。

人教版必修第一册印刷页 65–66 的配液案例把计算、称量、溶解、转移、洗涤和定容连在一起；该地区/出版社范围及版次限制见[教材定位](../plans/pep-high-chemistry-books.md)。本轮只用简化数值说明体积变化时的浓度关系，没有模拟器材、读数或实验操作，也不把屏幕作答当作必做实验完成证据。

## 教学模型

| 目标总体积 | 固定物质的量 | 实际总体积 | 实际浓度 | 与目标比较 |
| ---: | ---: | ---: | ---: | --- |
| 500 mL | 0.100 mol | 400 mL | 0.25 mol/L | 高于 0.20 mol/L |
| 500 mL | 0.100 mol | 500 mL | 0.20 mol/L | 等于 0.20 mol/L |
| 500 mL | 0.100 mol | 625 mL | 0.16 mol/L | 低于 0.20 mol/L |

模型明确假设溶质全部保留、没有损失或反应，只改变配好的溶液总体积。400 mL 和 625 mL 是为了便于手算的教学情景，不是实验测量数据、容差或可接受偏差。该练习仍不覆盖真实称量、溶解、定量转移、洗涤、定容操作、安全判断、原始实验记录、误差分析或学习者迁移。

## 交叉表状态

本任务新增有限的 `c = n / V` 应用材料，补入 HS25 必修主题 1.1 与主题 1 学业要求第 5 条的证据引用；两项仍为 `partial`。主题 1.3 和必做实验 1.5 仍为 `unmapped`，不因计算模型或浏览器回归升级状态；必做实验的真实操作和记录仍需单独补证。

## 本地验证

- `node tests/solution-concentration-model.test.js`：324 组独立输入组合、36 项目标计算边界及三个终体积情景通过。
- `npx playwright test tests/browser/high-chemistry-solution-concentration.spec.js --project=desktop --project=mobile`：桌面和移动各 9/9 通过；覆盖三个情景、错误反馈、分数输入、草稿和 320 px 键盘操作。
- `npm run check`：退出码 0。静态及严格 OpenSpec 427 项通过；完整桌面/移动主回归 4,305 通过、15 项按既有配置跳过、0 失败；开发页和发布页各 424 项加载通过，发布站交互契约 22 项通过，96 个逐功能发布回归组、共 827 项通过。
- 归档后再次运行 `npm run check:static`：退出码 0，严格 OpenSpec 426 项、424 个 HTML 页面、2625 个 Markdown 文件和 3430 个本地链接通过。
- 1280 px 与 320 px 页面截图已人工复核：字段、结果和边界说明可读，320 px 下无横向溢出。

![1280 像素下的终体积偏差练习](evidence/high-chemistry-volume-endpoint-1280.png)

![320 像素下的终体积偏差练习](evidence/high-chemistry-volume-endpoint-320.png)

实现提交：[86ee1f9](https://github.com/houjibo/knowledge-visual/commit/86ee1f918f817e02f9783b8b99da6bfba1eb52bc) 的主线 Actions [49319367929](https://github.com/houjibo/knowledge-visual/actions/runs/49319367929) 全部通过并部署成功。`scripts/verify_published_site.py` 确认发布 revision 匹配且 141 项资源检查通过；公网桌面/移动各 9/9 通过。页面和两份脚本与本地 SHA-256 逐字节一致，发布 `site_files_modified` 为 `false`；具体指纹见[材料收据](high-chemistry-volume-endpoint-error-materials-2026-12-14.json)。[归档 OpenSpec 变更](../../openspec/changes/archive/2026-12-14-high-chemistry-volume-endpoint-error/proposal.md)。

## 接续差距

按教材和标准直接补真实配液操作与原始记录：确认实际器材/试剂和条件，记录操作选择及可观察数据，再审安全、偏差来源和结果解释；同时逐地区核教材版次。页面模拟、案例数值或测试通过数均不表示真实学习者达成或全站课程覆盖。
