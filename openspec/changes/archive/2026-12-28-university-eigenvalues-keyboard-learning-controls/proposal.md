## Why

特征值页的四个学习主题依靠可点击的 `div` 切换，动态测验答案也依靠不可聚焦的 `div`，键盘学习者无法完成整条探索路径。答题后 1.8 秒自动换题还会在学习者查看反馈前移走内容，需要让导航、作答与反馈都由学习者可控。

## What Changes

- 将四个学习主题改为有名称、选中状态和面板关联的键盘页签。
- 将测验选项改为原生按钮，显示并播报作答结果。
- 答题反馈保持可见，学习者主动选择下一题后才继续。
- 增加桌面和窄屏的页签、答题、反馈保留及触控尺寸回归，并更新交互证据与优先队列。

## Capabilities

### New Capabilities
- `university-eigenvalues-interactive-controls`: 约束特征值学习主题导航和互动测验的键盘可达性、状态反馈与题间进度。

### Modified Capabilities
无

## Impact

影响 `math/uni/eigenvalues.html`、新增浏览器专项测试、浏览器发布测试登记、交互证据、页面覆盖说明与 `docs/plans/interaction-redesign/queue.csv`。特征值计算、对角化模型、题目和课程进度门槛保持不变。
