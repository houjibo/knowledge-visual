# 大学组合数学任务优先与交互复核

本轮继续按建议队列核对大学组合数学页，围绕排列组合、杨辉三角、鸽巢、容斥和练习五种模式，将入口改为短操作任务，减少首屏解释量，并补齐键盘、触屏和测验状态行为。

## 改动

- 五个模式使用原生按钮语义页签，支持方向键循环、Home 和 End。当前面板关联活动页签，画布提供当前任务和计算摘要。
- 移动端把操作面板排在画布前，并移除面板内层滚动。桌面端继续左侧画布、右侧面板。
- 四个探索模式先给简短任务。解释和扩展应用改为默认折叠的原生 `details`，可用键盘展开。
- 范围输入补齐可见标签和同步的 `aria-valuetext`。排列/组合切换暴露 `aria-pressed`，容斥交集动态限制在较小集合大小以内。
- 去掉排列、杨辉三角和容斥中无状态变化的持续帧循环。鸽巢随机分配才逐帧移动，系统减少动态效果开启时立刻显示完整分配和统计。
- 练习选项改成原生按钮。首答、反馈和得分跨模式切换保留，上一题、下一题和查看结果需学习者主动触发。八题均作答且至少六题首答正确、并查看结果后，才写入现有 `combinatorics` 进度键。

## 320px 与 390px 测量

使用同一 Chromium、静态服务和 800px 视口高度。字符数为 `document.body.innerText` 去除空白后的长度，包含标题、导航和控件文字。高度是 `document.documentElement.scrollHeight`，不代表阅读时长或学习效果。

| 模式 | 320px 字符 改前 → 改后 | 320px 高度 改前 → 改后 | 390px 字符 改前 → 改后 | 390px 高度 改前 → 改后 | 改后横溢 | 改后最小操作高度 |
|---|---:|---:|---:|---:|---:|---:|
| 排列组合 | 252 → 201 | 1232 → 1217px | 252 → 201 | 1263 → 1195px | 0px | 44px |
| 二项式定理 | 250 → 181 | 1232 → 1162px | 250 → 181 | 1263 → 1141px | 0px | 44px |
| 鸽巢原理 | 253 → 206 | 1232 → 1249px | 253 → 206 | 1263 → 1227px | 0px | 44px |
| 容斥原理 | 237 → 190 | 1229 → 1214px | 237 → 190 | 1260 → 1192px | 0px | 44px |
| 互动练习 | 117 → 129 | 977 → 1065px | 117 → 129 | 1009 → 1044px | 0px | 44px |

四个探索模式首态文本减少约 19% 至 28%。练习为显式导航和语义按钮增加了控件文字。鸽巢和练习因面板前置、内容完整显示而略增总页高。320px 改后最长可见任务/说明区块为 23 至 35 个无空白字符；解释内容默认收起。移动端面板无内层裁切，范围输入、页签和按钮均至少 44px。1280px 仍为左画布、右面板。

建议队列原值为 247 字符，本轮同环境改前 HTML 实测为 252，表格使用一致环境直接测量的值。

## 截图

基线图为改前 320px 截图。改后截图覆盖五种模式的 320px 和 390px 状态。

- 改前基线
  - [排列组合](evidence/university-combinatorics-perm-320-baseline-2026-12-28.png)
  - [二项式定理](evidence/university-combinatorics-binom-320-baseline-2026-12-28.png)
  - [鸽巢原理](evidence/university-combinatorics-pigeon-320-baseline-2026-12-28.png)
  - [容斥原理](evidence/university-combinatorics-incl-320-baseline-2026-12-28.png)
  - [互动练习](evidence/university-combinatorics-quiz-320-baseline-2026-12-28.png)
- 改后 320px
  - [排列组合](evidence/university-combinatorics-perm-320-2026-12-28.png)
  - [二项式定理](evidence/university-combinatorics-binom-320-2026-12-28.png)
  - [鸽巢原理](evidence/university-combinatorics-pigeon-320-2026-12-28.png)
  - [容斥原理](evidence/university-combinatorics-incl-320-2026-12-28.png)
  - [互动练习](evidence/university-combinatorics-quiz-320-2026-12-28.png)
- 改后 390px
  - [排列组合](evidence/university-combinatorics-perm-390-2026-12-28.png)
  - [二项式定理](evidence/university-combinatorics-binom-390-2026-12-28.png)
  - [鸽巢原理](evidence/university-combinatorics-pigeon-390-2026-12-28.png)
  - [容斥原理](evidence/university-combinatorics-incl-390-2026-12-28.png)
  - [互动练习](evidence/university-combinatorics-quiz-390-2026-12-28.png)

## 验收与边界

- 新增 9 个桌面/移动浏览器场景，覆盖页签、任务与解释、计算边界、鸽巢动画、减少动态效果、练习首答和完成门槛。
- 截图已人工查看。公开发布核验清单登记组合数学页标题，专用单测校验该登记。
- 重新核对 CS2023「算法策略」和「算法复杂度」两份材料映射。页面仍讲解排列/组合计数，没有新增排列搜索、递归执行栈或运行性能证据，因此原有未映射状态和范围边界保持不变，并刷新该相关材料的页面哈希。
- 真实手机、完整屏幕阅读器人工测试和学习者试用尚未完成。本轮没有由页面长度或自动化测试推断学习成效。

## 公开交付

当前主线 revision `e8f55645b45dfde4f34e3e728211f1df1c882de3` 的 Actions [#52309772601](https://github.com/houjibo/knowledge-visual/actions/runs/52309772601) 全部作业成功。公开 manifest 与当前 revision 一致，`site_files_modified=false`；组合数学页 SHA-256 为 `44bc9f2593aa7a909cb89df5a239f4b102db97ab2dacf85012b1f946427270fa`，共享 `common.js` 为 `167141fea42957484402291cbb8e1bc597050bf4c5b1da27549f10115bcbd11c`，均与本地相同。真实手机、完整屏幕阅读器人工测试和学习者试用仍待核验。
