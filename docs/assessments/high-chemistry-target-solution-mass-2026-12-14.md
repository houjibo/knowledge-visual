# 高中化学目标浓度反求溶质用量

本轮在高中化学“物质的量”页新增目标浓度计算：学习者先把给定的最终溶液体积换算为升，再自填物质的量和所需溶质质量。模型使用 `n = c × V`、`m = n × M`，在答案正确后显示步骤；不同案例保留各自草稿。[材料、来源定位和输入结果](high-chemistry-target-solution-mass-materials-2026-12-14.json) · [学习页面](../../chemistry/high/mole-concept.html) · [已归档 OpenSpec 变更](../../openspec/changes/archive/2026-12-14-high-chemistry-target-solution-mass/proposal.md)

## 课标与教材范围

现行 2025 版课标主题 1.1（印刷页 11）要求理解物质的量及相关物理量并认识定量研究；主题 1.5（印刷页 12）把“配制一定物质的量浓度的溶液”列为学生必做实验；主题 1 学业要求第 5 条（印刷页 14）要求运用物质的量、摩尔质量、气体摩尔体积和物质的量浓度关系作简单计算。[现行课标范围与文件指纹](high-chemistry-required-scope-hs25-2026-12-12.json)

人教版必修第一册的公开目录把“物质的量”与“实验活动1 配制一定物质的量浓度的溶液”相邻编排。印刷页 65 的实验先要求计算 100 mL、1.00 mol/L NaCl 溶液所需质量，接着安排称量、溶解、转移、洗涤和定容；来源和山西地区的教材选用边界见[高中化学教材范围定位](../plans/pep-high-chemistry-books.md)。

本站本轮只复现理论计算前置，不宣称完成真实配液或实验探究。没有称量、容量瓶、溶解、定量转移、洗涤、安全判断、真实实验误差或学生实际表现证据。人教版目录也只代表山西 2024 学年所列的一个地方/出版社示例，公开平台副本的 ISBN、印次和是否按 2025 课标重编尚未确认。

## 三个固定练习

| 溶质 | 目标浓度 | 最终溶液体积 | 给定摩尔质量 | 物质的量 | 所需质量 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NaCl | 0.20 mol/L | 500 mL | 58.5 g/mol | 0.100 mol | 5.85 g |
| C₆H₁₂O₆ | 0.10 mol/L | 250 mL | 180 g/mol | 0.025 mol | 4.50 g |
| C₁₂H₂₂O₁₁ | 0.05 mol/L | 400 mL | 342 g/mol | 0.020 mol | 6.84 g |

练习明确 `V` 是配好后的最终溶液总体积，不是加入水的体积。答案过程隐藏到 V、n、m 三项均通过；空白、格式问题和数量不符会把焦点移到对应字段。分数和有限小数可输入。

## 映射状态

现行高中化学内容要求 1.1 仍为 `partial`，主题 1 学业要求第 5 条仍为 `partial`：本活动仅新增有限算量证据，一般情境、开放推导和迁移仍待审。必做实验 1.5 保持 `unmapped`，因为屏幕上的理想计算不能证明真实实验操作。两项交叉表保留原编号与总数，不据此发布课程覆盖率或学习达成率。[内容对照](../plans/curriculum-crosswalks/high-chemistry-inquiry-hs25.json) · [学业对照](../plans/curriculum-crosswalks/high-chemistry-inquiry-hs25-academic.json)

## 本地验证

- `node tests/solution-concentration-model.test.js`：324 组前向独立作答组合和 36 项反向计算边界检查通过。
- 桌面 Chromium：`tests/browser/high-chemistry-solution-concentration.spec.js` 7/7 通过。
- 移动 Chromium：同一专项 7/7 通过，含 320 像素键盘提交、字段边界和横向溢出检查。
- `openspec validate high-chemistry-target-solution-mass --strict`：通过。
- `npm run check`：退出码 0；含静态与严格 OpenSpec 校验、桌面/移动完整浏览器回归、开发站全页和发布包全页加载，以及 98 组顺序执行的发布 Playwright 检查。当前清单 424 页；开发站和发布包页面加载均成功，Playwright 最近运行状态为 `passed` 且无失败项。
- 截图在 1280 与 320 像素下实际查看。

## 线上验收

- GitHub Actions [run #49261537396](https://github.com/houjibo/knowledge-visual/actions/runs/49261537396) 的 core checks、桌面/移动交互、构建、部署与部署后校验均成功。
- `scripts/verify_published_site.py` 确认公网 `release-version.json` revision 为 `320d53805795a08d60991da24d2df249cda0d975`，`site_files_modified` 为 `false`；141 项公开资源检查通过。
- 将 `tests/browser/high-chemistry-solution-concentration.spec.js` 的 base URL 指向线上站点，桌面和移动各 7/7 通过，包含 320 像素键盘操作、答案反馈和横向溢出检查。
- 公网页面 `chemistry/high/mole-concept.html` 与 `solution-concentration-model.js`、`solution-concentration.js` 均与该提交本地字节完全一致，SHA-256 分别为 `a70cf72930c9847e0478312da8fc83a357aff83c23d94b44a7a374b211b01569`、`951a818ca930aa5e3e57e7875b41776511ac13a5d705e567b631a70b99f5c4f2`、`0aff2a1b472bafd01759c19cd77788f891e17799b0e6658a78900aa15cea5220`。

下一步补真实配液操作与原始记录，明确使用器材、试剂、条件和误差来源；另继续核对不同地区的实际采用教材与高中化学其余主题，不能从单册目录推断整科覆盖。
