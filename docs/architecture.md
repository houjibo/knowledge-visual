# 项目架构与目标

本项目是面向学习者的学科知识可视化站：通过图示、动画和交互帮助理解概念，而非仅展示工程流程。未来可借鉴 [AI Agent Handbook](https://aliyun.github.io/ai-agent-handbook/) 的主题组织、阅读路径和易于浏览的导航，但具体内容仍服务于可视化学习；不预设必须变成智能体手册。

## 产品与运营目标

建设有独立公开入口的可视化学习站，让学习者无需了解代码即可发现、操作并持续学习。站点应有可验证的发布流程、稳定导航、质量反馈和可持续维护机制；域名及托管选择可随实际需求演进。当前目标与实施顺序见 [站点发布与专业化运营计划](plans/site-operations.md)。

## 当前结构

- `index.html`：六个学科入口，以及不计入学科进度的模拟世界入口；首页提供动手体验入口并支持本地生成目录查找。
- `simulation-world/`：不按学段或知识点进度组织的十个交互场景：太阳系、齿轮、皮带、曲柄滑块、二维机械臂、工业流水线、仓储分拣、凸轮送料、共享传动轴工坊和单缸蒸汽机。各场景以本地模型描述运动或有限流程；太阳系的 Three.js 固定版本随 `assets/vendor/` 一起发布。后续主题规划见[模拟世界设计](plans/simulation-world-curriculum.md)。
- `computer/`：小学指令、循环、条件、查找与排序，初中二进制表示、消息传输、网络路径、网页编辑与模拟发布、身份保密、练习文件备份恢复及虚构传感反馈，高中查找策略、数据编码与分析、虚构借阅信息系统，以及大学栈与队列、查找最好最坏成本及明示分布的平均成本。相关纯模型、控制器和课程边界见[计算机课程设计](plans/computer-curriculum.md)。
- `ai/`：小学特征线索分类、初中数据标签质量、样本覆盖、阈值训练对照、固定回答核验与信息最小化、高中分类器与训练/测试评价、大学神经元与智能体环境判断已实现；课程地图见[人工智能课程设计](plans/ai-curriculum.md)。
- `computer-ai/`：旧学科入口与主题的兼容页面，旧书签会进入新学科页面或拆分后的学科选择页。
- `assets/css/subject-learning.css` 和 `assets/js/subject-progress.js`：计算机与人工智能主题共用的样式和进度逻辑；旧 `kv-computer-ai-*` 记录会在读取时合并进新学科记录，且仍可备份。
- `math/index.html` 是小学数学知识地图，支持基于现有名称、描述和 G1–G6 标签的本地查找；`math/topics/<主题>/index.html` 是主题页；其余学段通常是 `学科/学段/index.html` 和同目录主题 HTML。
- 主题页面采用静态 HTML、CSS 和 JavaScript；一些目录下 `assets/` 保存共享资源，具体依赖以各页面为准。页面之间也存在自包含实现，不假设已经统一。
- `assets/math-quiz.js` 为八个同构的初高中数学页面提供逐题计分；题目、学段进度和页面布局仍由调用页面维护，变更需回归全部调用页及直接打开文件。
- 首页主题查找数据 `assets/topic-catalog.js` 从主题标题和导航文字生成；内容变更后运行 `python3 scripts/build_topic_catalog.py`。显式登记的互动任务由 `docs/plans/interaction-redesign/task-index.json` 生成到 `assets/task-catalog.js`，构建器同时验证页面片段与标题。`npm run check:static` 检查两个目录是否过期。数据随站点提供，浏览器使用时无需构建或联网。
- 无仓库级构建系统或服务端。直接用浏览器打开 `index.html`，也可在仓库根目录运行 `python3 -m http.server 8000`，访问 `http://localhost:8000/`。
- 初中、高中和大学数学目录通过 `math/assets/js/stage-directory-progress.js` 刷新完成徽章并提示存储不可读；小学目录另有学习路线与汇总。
- 数学新学习进度以学段与主题为标识写入 `kv-math-progress-v2`；旧记录兼容和不可判定情况见 [进度说明](assessments/math-progress-2026-11-07.md)。
- `docs/` 保存当前工程知识，`openspec/specs/` 保存已归档能力契约，`openspec/changes/` 保存进行中及归档变更；源码是实际行为的最终依据，发现冲突时先核实并更新文档。

## 已知基线

当前[静态页面清单](assessments/page-inventory.json)列出 427 个 HTML 文件（含首页、目录和兼容入口），其中 383 个学科主题、10 个模拟场景。它描述当前工作树供给，不表示平均成本片已完成公开交付；数量不作为课程覆盖率或功能承诺，全站交互、教学内容与无障碍仍未全面验证。
