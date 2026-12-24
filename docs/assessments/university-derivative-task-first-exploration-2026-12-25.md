# 大学导数与微分五模式任务优先

## 范围

为 `math/uni/derivative.html` 的导数定义、公式推导、高阶导数、微分和互动练习增加短任务。公式推导例题、高阶导数几何解释与微分应用说明默认收起。范围滑杆和练习导航按钮拥有至少 44px 的实际命中高度。

不改公式、函数、参数范围、题目答案、五题正确门槛或 `uni:derivative` 进度键。

## 基线

改前 320px 默认模式有 279 个非空白可见字符、1,367px 页面高度、24 字符最长可见文字块，没有横向溢出。范围滑杆的实际高度为 16px。高阶导数和微分模式分别有 440 和 401 个非空白可见字符，长解释直接出现在首态。新专项改前桌面 5 项按预期失败，现有误差反馈检查 1 项通过。

## 改造

- 五个模式先给一条与控件和画布反馈一致的短任务，并把重复的顶部模式目录替换为简短引导。
- 例题、几何解释和微分应用改为原生折叠说明，原内容保留。
- 范围滑杆使用 44px 高的命中区，并保留原生细轨道。练习导航目标也扩至 44px。
- 键盘焦点、`aria-valuetext`、公式、读数、题目和五题完成门槛继续由既有页面行为负责。

## 320px 与 390px 测量

可见字符采用 Chromium 中 `document.body.innerText` 的非空白字符数，包含页面标题、导航和控件标签。页面高度指完整页面的 `document.documentElement.scrollHeight`。这些数值描述静态初态，不代表阅读时长或学习成效。

| 模式 | 320px 字符改前→改后 | 减少 | 320px 高度改前→改后 | 390px 字符 | 390px 高度 | 溢出 | 最小控件目标 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 导数定义 | 279→264 | 5.4% | 1,367→1,391px | 264 | 1,347px | 0px | 44px |
| 公式推导 | 225→207 | 8.0% | 1,310→1,352px | 207 | 1,343px | 0px | 44px |
| 高阶导数 | 440→331 | 24.8% | 1,398→1,360px | 331 | 1,407px | 0px | 44px |
| 微分 | 401→259 | 35.4% | 1,429→1,391px | 259 | 1,340px | 0px | 44px |
| 互动练习 | 194→182 | 6.2% | 1,192→1,223px | 182 | 1,240px | 0px | 44px |

定义、公式推导和练习首态高度增加，原因是新增任务提示以及扩大滑杆或练习导航触控区。高阶导数和微分在 320px 下分别减少 38px；微分在 390px 下减少 93px。五种模式均没有横向溢出。

五种 390px 实际截图已查看，分别见[定义](../plans/interaction-redesign/images/university-derivative-task-first-definition-390-2026-12-25.png)、[公式推导](../plans/interaction-redesign/images/university-derivative-task-first-derive-390-2026-12-25.png)、[高阶导数](../plans/interaction-redesign/images/university-derivative-task-first-higher-390-2026-12-25.png)、[微分](../plans/interaction-redesign/images/university-derivative-task-first-differential-390-2026-12-25.png)和[互动练习](../plans/interaction-redesign/images/university-derivative-task-first-quiz-390-2026-12-25.png)。

## 测试和剩余范围

新专项涵盖五模式提示、补充说明收起与键盘展开、320px/390px 控件尺寸和溢出、微分误差同步以及练习 5/8 门槛。与既有定义、参数、公式推导和练习专项桌面/移动共 38 项已通过。完整项目检查通过，桌面 2,634/2,636、移动 2,623/2,636 项通过，15 项按既有配置跳过；430 项页面冒烟与发布分组 1,747、22、2、4 项通过。严格 OpenSpec 530 项和全量项目检查时 3,280 个 Markdown 文件、4,272 条本地链接通过。最终文档与截图索引补齐后再次检查，3,281 个 Markdown 文件和 4,280 条本地链接通过。首次远端 Actions #51666100622 在相对论页面的旧移动端控件断言中遇到 `43.9999847px` 测量值，导数专项未失败。将该测试的布局测量按 0.01 CSS 像素规范化后，提交 `c3989d09` 的 [Actions #51669910271](https://github.com/houjibo/knowledge-visual/actions/runs/51669910271) 核心检查、桌面/移动浏览器矩阵、构建、部署和部署后验证七项全部成功。公开 `release-version.json` revision 为 `c3989d0949e8e39755bcfa9c020c6da4e19f32cb`，`site_files_modified:false`。公开导数页面 HTTP 200、48,032 字节，SHA-256 为 `30740e078f85ca358c0c64df7d7e647f11f73443c0e88f2671c533bafa4de1d5`，与本地文件逐字节相同。 OpenSpec 已归档，归档后静态检查和严格 OpenSpec 530 项通过，3,282 个 Markdown 文件和 4,280 条本地链接通过。

真实手机触控、完整屏幕阅读器和学习者试用未覆盖。没有根据屏幕截图推断实际阅读或学习效果。
