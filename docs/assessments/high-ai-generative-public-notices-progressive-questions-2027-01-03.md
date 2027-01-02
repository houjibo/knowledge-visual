# 高中生成式 AI 与公共通知逐题审核

## 本轮目标

把“比较通知样例、核对事实与影响”做成短回合练习。首屏先给虚构来源卡和两份固定样例，扩展技术与应用背景默认收起；样例看完后一次只呈现一道判断题。

## 交互与质量边界

- 两份样例都查看后才可答题。四项依次检查生成特点、无来源细节、审核要求和乘客影响。
- 错答保留当前题并给出短提示，答对后才进入下一题。四项全部答对后沿用原本机完成记录键。
- 保存失败保留重试入口。重新开始只清当次状态，不删除已有本机完成记录。
- 来源卡、模型边界和虚构材料范围保留。页面不连接真实模型或公共服务，也不会发布通知。
- 扩展背景可用原生 `<details>` 键盘展开与收起。当前题用 `fieldset`/`legend` 呈现，答对后焦点移至下一题。

## 测量与验证

| 320px 初态测量 | 调整前 | 调整后 | 变化 |
|---|---:|---:|---:|
| 可见非空白字符 | 748 | 427 | -42.9% |
| 最长可见段落或列表项 | 83 | 41 | -50.6% |
| 页面高度 | 2857px | 1981px | -30.7% |

全站扫描覆盖 396 个主题，根级溢出、未标记自制控件均为零。桌面/移动专项 10 项通过，包括首态、样例门槛、逐题订正、键盘焦点、窄屏、目录入口、存储失败重试、文件直开和脚本故障。模型 16 种答案组合通过，历史课程证据检查 2 项通过。

本地截图已检查，记录的是看完样例后进入第一题的状态，避免只展示答完的页面。见[320px](evidence/generative-notices-round115-320.png)和[1280px](evidence/generative-notices-round115-1280.png)。全量 `npm run check` 通过，桌面/移动 Playwright 项目各收集 2,943 项，430 页加载冒烟和 11/11 发布浏览器组完成；严格 OpenSpec 568/568 通过。提交 `a3cab1fcbd42bb127754efed276b5df625c44e13` 的 [GitHub Actions #53333753645](https://github.com/houjibo/knowledge-visual/actions/runs/53333753645) 7 项作业全部成功。公开 `release-version.json` revision 与提交一致，`site_files_modified:false`；目标 HTML、控制器、模型、共享样式和进度脚本共 5 项 SHA-256 与本地匹配。公网桌面/移动专项 10/10 通过。未进行真实设备、完整读屏听读或学生试用。

## 相关记录

- [本轮全站扫描](../plans/interaction-redesign/checks/scan-results-2027-01-03-round115.json)
- [本轮优先队列](../plans/interaction-redesign/checks/queue-2027-01-03-round115.csv)
- [OpenSpec 变更方案](../../openspec/changes/archive/2027-01-03-high-ai-generative-public-notices-progressive-questions/proposal.md)
