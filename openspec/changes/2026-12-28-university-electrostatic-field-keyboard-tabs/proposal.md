# Proposal

## Why

大学静电场页的五个主题入口目前是可点击的 `div`，键盘无法聚焦和切换主题。仓库已有的静电场能力规格已经要求语义页签与键盘导航，本轮把该要求补到大学静电场页。

## What Changes

- 将电场分布、高斯定理、电势等势面、电容器和练习五个入口改为原生页签按钮，并关联各自面板。
- 增加左右方向键循环、Home/End 导航、选中状态、唯一 Tab 停靠点和 44px 最小触控高度。
- 保持物理模型、Canvas 动画、参数和测验逻辑不变，并增加桌面与移动回归。

## Capabilities

### New Capabilities

无。本变更不引入新能力。

### Modified Capabilities

无。现有 `electrostatic-field-learning` 已覆盖语义页签、选中状态、面板关联和键盘导航，本轮为大学静电场页落实现有要求，不新增规范行为。

## Impact

- 页面 `physics/uni/electrostatic-field.html`。
- 新增浏览器专项并登记到 `test:browser`、交互证据索引和页面清单。
- 不增加依赖或更改课程数据、进度键和发布配置。
