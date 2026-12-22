# 相平衡、胶体与 RLC 窄屏布局试点

## 结果

交接包队列记录这三页在 320px 视口均横向溢出 97px。失败回归中，各活动画布右边界实际到达 402px。修复让 Grid 子项与原生画布随容器收缩，并在窄屏下让滑块标签单独换行。

三页模式选择现在是原生按钮组，键盘 Enter 可以切换，`aria-pressed` 跟随当前模式。相平衡温度、胶体粒径和 RLC 频率仍更新各自读数。没有更改模型、公式、默认值和教学说明。

## 验证

- 新增 `tests/browser/responsive-canvas-layout-round2.spec.js`。三个独立场景各检查 320px 和 390px、页面宽度、活动画布边界、实际参数更新和练习模式。
- 原页面下三个 320px 画布边界断言均失败。相平衡、胶体与 RLC 右边界均为 402px。
- 修复后新专项桌面/移动共 6 项通过。
- 新测试已登记到浏览器项目、发布浏览器组和主题交互证据索引，页面目录与优先级队列已更新。
- `npm run check:static`、`npm run check:browser-projects` 和 `npm run test:release` 通过。浏览器项目覆盖桌面/移动各 2451 项，发布套件四组共 1586 项。

## 发布核验

Round 2 已包含在 `ec910caba39d1619920671fa6dbc9f5ab3b9dfa4` 部署中。GitHub Actions 工作流运行 [50975082628](https://github.com/houjibo/knowledge-visual/actions/runs/50975082628) 对该精确 revision 的全部检查、Pages 部署和公开版本核验均通过。

## 边界

这轮没有量测首屏文字变化，也没有核实三页全部教学内容和整页屏幕阅读器体验。没有进行真实手机或学生试用。测试通过仅覆盖所列的页面边界、温度/粒径/频率输入和模式切换。
