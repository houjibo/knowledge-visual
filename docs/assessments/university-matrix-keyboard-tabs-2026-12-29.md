# 大学矩阵页签键盘与面板关联复核

## 复核范围

页面为[大学矩阵互动页](../../math/uni/matrix.html)。本轮只处理行列式几何意义、矩阵变换、逆矩阵与秩、互动练习四个模式入口的语义和键盘操作，原矩阵计算与教学内容保持不变。

## 改动

- 四个模式入口改为原生按钮页签，使用具名页签列表、选中状态和共享面板关联。
- 左右方向键循环切换，Home/End 前往首尾页签。当前项是唯一顺序 Tab 停靠点，焦点与面板名称同步。
- 补充可见焦点样式。页签最小高度 44px，320px 视口不发生根级横向溢出。

## 自动验证

旧页面上的新回归在桌面和移动项目各失败一次，原因是入口没有暴露为可访问页签。完成改动后，`npx playwright test tests/browser/university-matrix-small-determinant-correctness.spec.js` 桌面与移动共 8 项通过。新用例覆盖初始语义、方向键双向循环、Home/End、点击切换、面板关联、320px 根级宽度和触控高度；原有小行列式、键盘调节、文件直开与发布子路径回归仍通过。

新的 396 主题窄屏扫描显示 0 个根级溢出页面、13 个仍含未标记控件的页面和 49 个未标记控件。矩阵页本身的四个未标记入口已归零，首态可见字符为 314，页面高度为 1,305px。此前扫描为 14 个页面和 53 个控件，矩阵页有 4 个未标记入口。

2026-12-29 发布扫描绑定 revision `5ed4cce0a549e4a65fb3c37d953ad67d773ed991`，`site_files_modified` 为 `false`。同步重生成了[扫描快照](../plans/interaction-redesign/checks/scan-results-2026-12-29.json)和[优先队列](../plans/interaction-redesign/checks/queue-2026-12-29.csv)，矩阵页已从 B 类操作复核转入 E 类轮换抽查。

代表性路径脚本在 1280px 和 320px Chromium 视口均运行完成，未出现页面异常。为适应首页搜索同时返回主题页与任务深链接、以及杠杆页现有交互结构，路径探针同步更新了唯一结果选择和控件定位。探针同时核对了勾股题反馈、杠杆自由实验、答题状态和窄屏宽度。

本地 `npm run check:static`、`npm run check:browser-projects`、严格 OpenSpec、Markdown 链接和 `git diff --check` 通过。浏览器项目收集为桌面与移动各 2,778 项。提交 `ab8a7672` 的 [Actions #1007](https://github.com/houjibo/knowledge-visual/actions/runs/52550425719) 七个任务全部成功，桌面 2,776 项通过并按配置跳过 2 项，移动 2,765 项通过并按配置跳过 13 项。公网定向 Playwright 6 项通过，2 项本地文件路径测试按条件跳过。公开 manifest revision 为完整提交 `ab8a767233e78ad7f88216d8f867323ca1b07666`，矩阵页及 `common.js`、`nav.js` 的 SHA-256 与本地一致。

OpenSpec 归档后完整静态检查、严格验证 542 项、浏览器项目收集和 Markdown 3,472 个文件 / 4,476 条本地链接复核通过。归档提交 `5ed4cce0` 的 [Actions #1008](https://github.com/houjibo/knowledge-visual/actions/runs/52555619392) 七个任务全部成功，公开 manifest revision 匹配，`site_files_modified` 为 `false`。

## 未验证项

自动化结果不代表完整屏幕阅读器听读、实体手机触控或学习成效已验收。本轮没有人工设备和学习者试用，也没有重审整页教学内容。上述项目仍需人工复核。
