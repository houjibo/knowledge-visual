# Design

## Current behavior

页面顶部的四个模式入口使用 `div.tab`。它们没有原生按钮语义、页签角色和键盘 Tab 停靠点。鼠标点击会重绘模式，但没有可由辅助技术读取的当前模式及面板关系。

## Chosen behavior

- 使用原生 `button`，每个入口有稳定 id、`role=tab`、`aria-controls` 和 `aria-selected`。
- 页签容器有可访问名称。共享展示区域作为唯一 `tabpanel`，`aria-labelledby` 随当前模式更新。
- 当前页签保留唯一 `tabindex=0`，其余页签为 `-1`。左右方向键循环切换，Home/End 移至首尾并同步焦点与模式。
- 点击沿用既有模式初始化逻辑。矩阵参数、Canvas 绘制、测验和进度代码保持原样。
- 触控目标至少 44px 高，焦点使用高对比描边。320px 视口无页面根级横向溢出。

## Verification

桌面与移动项目都验证四个页签、初始及切换选中状态、方向键和 Home/End、动态面板名称关联、触控目标高度及 320px 页面宽度。既有小行列式、连续滑块、file 和发布子路径回归继续通过。

真实读屏听读、原生 Safari、Firefox 和真实手机使用另行记录，不由自动化浏览器断言代替。
