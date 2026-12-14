# 高中化学安全环保情境判断

本轮在[高中化学实验页](../../chemistry/high/12-experiment.html)新增安全环保页签，练习三种不确定情境中的暂停、核实、分类求助与报告决定。所有题目都是固定屏幕情境；页面没有读取实物、识别真实标签或连接学校处置流程。

## 来源核对

2025 年[普通高中化学课程标准](https://qn1-next.xuetangonline.com/17742336741798.pdf#page=15)主题 1.4（印刷页 12）要求了解实验室安全规则和操作规范、化学品安全标识、常见废弃物处理及突发事件应对，并形成实验工作习惯。主题 1 学业要求第 2 条（印刷页 14）还要求安全环保地实施方案、依据实验事实分析推理、合作交流、反思并表达成果。核对 PDF 与登记版 SHA-256 一致；来源及版本范围见[范围审查](high-chemistry-required-scope-2026-12-12.md)。

教育部令第 23 号[《中小学幼儿园安全管理办法》](https://www.moe.gov.cn/jyb_xxgk/xxgk/zhengce/guizhang/202112/t20211206_585036.html)第二十二条要求学校建立实验室安全制度并在显著位置张贴操作规程；教育部[中小学实验教学意见](https://www.moe.gov.cn/srcsite/A06/s3321/201911/t20191128_409958.html)要求落实危化品使用、回收管理与师生安全教育。现行[高中化学教学装备标准 JY/T 0655—2025](https://www.moe.gov.cn/srcsite/A06/s3732/202507/W020250701322477393561.pdf#page=24)表 1 列有废水预处理装置和废液分类回收桶。该标准说明有分类回收与预处理设备，不提供每一种废液的全国通用处理路线，因此题目要求先请教师确认类别和本校规程。

“不把鼻孔凑到容器口闻药品”另以[沪教版义务教育化学教材附录](https://r3-ndr.ykt.cbern.com.cn/edu_product/esp/assets_document/9de79cbd-e8e0-454d-a318-a5db99f2dcbe.pkg/pdf.pdf#page=129)交叉核查。它只作为基础安全提示，不外推为高中必修教材版本或地方/学校规程。

## 情境范围

| 情境 | 屏幕练习的安全选择 | 明确保留的边界 |
| --- | --- | --- |
| 化学品标识不熟悉，实验说明未交代风险 | 暂停，不开封或操作；请教师核对标签/安全资料及校内规程 | 不根据颜色、气味或经验猜测；个人防护由教师按具体实验确定 |
| 剩余液体成分或回收类别不明 | 停止倾倒和混合；请教师确认类别，再按指定标识收集 | 不声称任何类别都能排入水槽、混合或自行中和 |
| 来源不明的液体泄漏 | 提醒同伴避免接触，立即报告教师并遵从本校应急安排 | 不指导学生自行擦拭、清理或加入药品 |

答错时显示理由并保留本题；答对后才能进入下一题，三题全对后显示屏幕练习完成。全页提示物质制备动画和其他模式均为屏幕模型；真实实验、个人防护、废液和突发事件按教师指导及本校规程执行。

## 课程映射

主题 1.4 从 `unmapped` 调整为 `partial`：现在可见三项安全环保屏幕判断，但没有真实实验行为、教师观察或持续习惯证据，也未覆盖求实、合作和创新等完整内涵。学业要求第 2 条仍为 `unmapped`：新增材料没有学生自主提出问题/假设、设计探究、实施实验、基于实验事实推理、合作交流、反思和表达成果。主题 1.3、必做实验 1.5 与学业要求第 3 条不因本轮变化。

来源指纹、场景定义和交叉表状态见[机器可读收据](high-chemistry-lab-safety-decisions-2026-12-15.json)。

## 本地验证

- `node tests/lab-safety-model.test.js`：三项情境所有选项、唯一安全答案、未知输入、反馈边界和数据不可变性通过。
- `npx playwright test tests/browser/high-chemistry-experiment-tabs-accessibility.spec.js --project=desktop --project=mobile`：10 项通过，桌面 5 项、移动 5 项；覆盖五页签键盘导航、旧模式交互、错答重试、三题完成、320 px 无横向溢出和四种定量屏宽。
- `npm run check:browser-projects`：收集清单 desktop=2,166、mobile=2,166、共 4,332，覆盖指纹 `39d4ad32eb06723c45a2cf777294edf78c2e7de291d6b6361ae43db3335a6813`。
- `npm run test:browser`：4,317 项通过，15 项按项目既有配置跳过，0 失败；共运行 4,332 项桌面/移动场景。
- `npm run test:browser:smoke`：424 个静态 HTML 页面全部通过桌面加载检查。
- 归档前后 `openspec validate --all --strict`：各 428 项通过；归档后 `python3 scripts/check_markdown_links.py` 检查 2,638 个 Markdown 文件和 3,451 个本地链接通过。
- 归档后 `npm run check:static`：通过（含模型、构建、交叉表、规格用途、覆盖清单及全站静态校验）；`git diff --check`：通过。
- [GitHub Actions #49385699765](https://github.com/houjibo/knowledge-visual/actions/runs/49385699765)：core、桌面/移动浏览器、checks、build-release、deploy 和 verify-deployment 均成功。
- 公开 `release-version.json` revision 为 `6164a1e20e9cbd7ffd5433d9cb2da88c199fcef3`，`site_files_modified: false`；实验页与模型文件 SHA-256 分别为 `cef2b95e0e02d4476b1c9e6f1933b9718d29734bfaac065efe88c94599c5f634` 和 `10a5e75e0f5525868be79008b3599e772d8031b36a7dcec324830e0dfa21464f`，均与提交内容相同。
- 使用公开站点运行同一桌面/移动 Playwright 专项：10 项通过，桌面 5 项、移动 5 项。

## 接续差距

要继续提高 1.4 和学业要求第 2 条证据，需要取得适用学校的脱敏实验室规程及教师指导下的观察材料，核对实际标识、防护、废液分类和应急路线，并收集合作探究与反思记录。屏幕练习完成不等于真实实验能力或学习者达成。
