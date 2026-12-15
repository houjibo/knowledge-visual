# 初中化学元素守恒推断组成

[化学方程式页](../../chemistry/middle/06-equation.html)增加从反应物原子数推断产物化学式的任务。[修订版来源记录](middle-chemistry-ce25-full-source-2026-12-15.md)核读学校附件 PDF 第 27–28 页，对应印刷页 24–25。内容要求 3.3 涉及通过性质和反应研究组成，学业要求第 3 段涉及运用元素守恒推断组成。学校附件与教育部原始发布文件的字节同一性仍待核。

## 学习任务

题设给出 2H₂ + O₂ → 2X 和 C + O₂ → X，均只有一种产物。学习者先计算每个 X 中各元素的原子数，再选择 H₂O 或 CO₂ 等候选式及判断依据。页面在订正后展示原子总数除以产物系数的过程。给定的系数和单一产物是本题条件，原子计数不能单独确定一般物质的结构和性质。

## 映射边界

[内容映射](../plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json)为八项中五项 partial，[学业映射](../plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json)为四段中三段 partial。第 3 段仅增加组成推断诊断点，粒子关系和生活现象解释仍待核。结构研究史、性质证据和真实学习者表现仍待核，不计算课程覆盖率。

## 验证

模型检查两种反应、输入边界和错答。桌面与 320 像素窄屏六项专项通过，覆盖订正、草稿、重做、脚本故障和发布路径。已查看[桌面](evidence/reaction-composition-1280.png)与[窄屏](evidence/reaction-composition-320.png)画面。来源、历史页面和资源指纹见[结构化记录](middle-reaction-composition-2026-12-15.json)。

完整 `npm run check` 通过，浏览器 4413 项通过、15 项按配置跳过，开发站与发布包各加载 426 页。

## 发布核验

实现提交 [88e7ca11](https://github.com/houjibo/knowledge-visual/commit/88e7ca1135c4d162d51410ffcb09c10d8f05d39e) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49522633175)全部成功。公开版本与提交一致，143 个发布资源通过核验。活动五份资源的 SHA-256 与记录一致，桌面和移动端四项正常操作通过。
