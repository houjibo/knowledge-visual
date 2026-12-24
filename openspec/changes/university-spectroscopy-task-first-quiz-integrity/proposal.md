## Why

大学波谱页提供了 IR、NMR、MS 和综合鉴定操作，但较长原理说明与参考表先占据视线，结构鉴定练习的四个答案选项又是无键盘语义的 `div`。翻题会丢失提交状态，使错误首答返回后可能被误当作首次答对，削弱练习反馈和课程完成记录的可信度。

## What Changes

- 在四个主入口及 IR、NMR、MS 的各模式中先呈现短而可执行的观察或预测任务，原理说明与参考表改为默认收起、键盘可展开。
- 将结构鉴定选项改为可聚焦、可操作并暴露选中状态的原生按钮，增大选项、导航和滑杆的触控区域。
- 按题保留所选答案、提交反馈和首次提交结果。复做可继续练习，但后续正确答案不得改写首答或增加首次答对进度。
- 返回同一题时保留该题的光谱证据，避免重新生成随机图形造成题面变化。
- 保持现有题目与答案顺序、四个入口均访问后五题首答全对的完成门槛，以及 `09-spectroscopy` 进度键。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `university-spectroscopy-controls`: 增加先操作任务、说明按需展开、触控尺寸和练习选项可访问语义，并明确按题保存首答的行为。

## Impact

- 页面 `chemistry/uni/09-spectroscopy.html`。
- 既有浏览器回归 `tests/browser/university-spectroscopy-interactive-controls.spec.js`，以及新增桌面/移动练习与任务专项。
- `package.json`、发布浏览器分组、交互覆盖证据和课程评估记录。

不改变光谱参数范围、原理公式、现有题干与正确答案、`PageProgress` 接口或站点构建依赖。真实设备和屏幕阅读器仍须单独记录验证边界。
