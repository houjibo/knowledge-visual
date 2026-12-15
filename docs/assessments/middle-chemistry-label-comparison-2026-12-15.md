# 初中化学模拟食品标签含量比较

## 范围与依据

[学校公开修订版附件核验](middle-chemistry-ce25-full-source-2026-12-15.md)记录完整文件指纹和实际核读页。主题三印刷页 23–25 的内容要求 3.2.3 和学业要求第 2 段与组成计算、标签含量比较有关。学校附件与教育部原始发布文件的字节同一性仍待核验。

[化学式学习页](../../chemistry/middle/05-formula.html)新增标签含量比较。两张食品钙片标签均为教学模拟，题设假定其他成分不含钙，不提供服用建议。

## 计算与比较

| 模拟标签 | 每片总质量 | 每片碳酸钙 | 碳酸钙质量分数 | 每片钙质量 |
| --- | --- | --- | --- | --- |
| A | 1.5 g | 0.9 g | 60% | 0.36 g |
| B | 2.0 g | 1.1 g | 55% | 0.44 g |

按相对原子质量 Ca=40、C=12、O=16，碳酸钙中钙的质量分数为 40/100。等质量食品中 A 的碳酸钙更多，每片所含钙质量则是 B 更大。学习者识别含钙成分，分别计算并选择比较结果，提交后逐项订正。修改答案会清除旧反馈，重置清空输入。该练习不授予原测验进度。

## 验证与边界

独立模型测试和[浏览器回归](../../tests/browser/middle-chemistry-label-comparison.spec.js)覆盖计算、空输入、错误比较、订正、重置、键盘及 320 像素布局。桌面和移动项目共 4 项通过。已查看[桌面截图](evidence/middle-chemistry-labels-1280.png)和[窄屏截图](evidence/middle-chemistry-labels-320.png)，检查标签、输入和反馈的可读性。资源指纹与观察记录见[结构化证据](middle-chemistry-label-comparison-2026-12-15.json)。

[内容映射](../plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json)与[学业映射](../plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json)仍分别为八项中四项部分、四段中两段部分。标签诊断点增加了模拟活动证据。真实标签辨认、实际学习者表现及其余主题仍待核查，不计算课程覆盖率。

完整本地 `npm run check` 已通过。交互回归 4,325 项通过、15 项配置跳过，开发站与发布包页面加载各 424 项通过。主线提交 `acbf1a342314c4de4b0ab3f9dbd30b2ffb4612b5` 的 [Actions 七项检查](https://github.com/houjibo/knowledge-visual/actions/runs/49433817147)均成功。公网 revision 一致且 `site_files_modified:false`，四个相关资源的 SHA-256 与本地一致。桌面和移动公网回归 4 项通过，0 项跳过。

本轮变更已归档至[OpenSpec](../../openspec/changes/archive/2026-12-15-middle-chemistry-label-comparison/proposal.md)。归档提交 `7eb849e1d4b6626c1427b7f83a19201fc7dc25e5` 的 [Actions 七项检查](https://github.com/houjibo/knowledge-visual/actions/runs/49437607529)均成功，公网版本匹配。8 份归档与报告文件已与 GitHub 原始字节核对。
