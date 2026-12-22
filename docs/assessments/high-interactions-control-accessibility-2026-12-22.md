# 高中相互作用模式与练习控件

## 范围

本记录覆盖 `physics/high/interactions.html` 的主模式、力类型、分解方式、练习答案与题目导航控件。滑块名称关联和全页读屏体验仍未全面复核。

## 复现与处理

页面使用不可聚焦的 `div` 作为主模式、力类型、分解方式、答案和题目导航。练习反馈没有辅助技术状态语义，切题会重建面板并丢失导航焦点。力类型与力分解还共用一个状态变量，跨模式切换会覆盖各自选择。

实现将这些操作改为具名原生按钮和具名分组，通过 `aria-pressed` 呈现当前选择。答题反馈使用 `role="status"` 和 `aria-live="polite"`。切题后恢复触发按钮焦点，并为分类、分解模式分别保留状态。原有受力模型、题目答案和三题完成阈值保持不变。

## 验证

- `tests/browser/high-interactions-control-accessibility.spec.js` 桌面与移动各 3 项通过，`tests/browser/interactions-reliability.spec.js` 桌面与移动各 4 项通过，合计 14 项。
- 覆盖五种主模式、力类型、分解方式、Enter/空格激活、选择状态、练习反馈、导航焦点、原完成记录恢复，以及 320px 无横向溢出。
- 320px 首态可见非空白字符为 178，最长可见段落为 23，页面根元素高度为 1,039px，横向溢出为 0px。主模式、力类型、答案和导航按钮高度至少为 44px。
- 本地浏览器画面见[320px 相互作用控件首态](../plans/interaction-redesign/images/high-interactions-controls-320-2026-12-22.png)，SHA-256 为 `b42a8724470a36cb600cba02e8842c22160270b8df3cde48599f6f177df28e15`。
- 页面 SHA-256 为 `a1798f3e7178cdc8a155b26cb028f6106ac4fc5d419216541d647e1356915089`。
- 专项测试 SHA-256 为 `eb8f842f3902e866a698597333734c7e856e33ec9ce466422a57e098979bbc4c`，既有交互回归 SHA-256 为 `799caad4e1b13e04845dabb551700b9a0e057ad1d4c87c8c5f868fe6036633cb`。
- 主线提交 [`99834519`](https://github.com/houjibo/knowledge-visual/commit/998345191a2be7b04b778e0c5acbbe1318a337b0) 的 [Actions](https://github.com/houjibo/knowledge-visual/actions/runs/51058010720) 全部成功，发布 revision 匹配，`site_files_modified` 为 `false`。
- 直接访问 GitHub Pages 的桌面与移动模拟浏览器在 320px/390px 合计 16 项断言通过。公开页为 40,489 字节，SHA-256 与本地一致。

## 边界

未修改课程映射或学习成效判断。页面保留 B 类，因为滑块与标签的程序化关联及全页屏幕阅读器体验尚未完整验收。
