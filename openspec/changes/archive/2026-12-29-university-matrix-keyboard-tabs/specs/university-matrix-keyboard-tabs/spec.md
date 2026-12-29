# university-matrix-keyboard-tabs Specification

## Purpose

规范大学矩阵页四个学习模式页签的键盘操作、选中状态和面板关联，让键盘及辅助技术用户能够定位和切换矩阵实验模式。

## ADDED Requirements

### Requirement: 矩阵模式页签可由键盘操作

页面 MUST 以带可访问名称的页签列表呈现四个矩阵模式。每个页签 MUST 与共享面板关联，只有当前页签可进入顺序 Tab 导航。

#### Scenario: 默认模式与面板关联

- **WHEN** 页面首次加载
- **THEN** 行列式几何意义页签被选中，唯一页签具有 `tabindex=0`，共享面板通过 `aria-labelledby` 关联当前页签

#### Scenario: 键盘切换模式

- **WHEN** 用户聚焦一个模式页签并按左右方向键、Home 或 End
- **THEN** 焦点和当前选中状态同步移动，方向键可循环，且面板名称关系更新

#### Scenario: 鼠标或触屏切换模式

- **WHEN** 用户激活其他模式页签
- **THEN** 对应矩阵视图显示，`aria-selected`、Tab 停靠点和共享面板关系同步更新

### Requirement: 窄屏页签目标可见且可触控

四个模式页签 MUST 有清晰焦点指示且最小高度为 44 CSS 像素。320px 窄屏 MUST 保持页面根元素无横向溢出。

#### Scenario: 320px 窄屏键盘与触控

- **WHEN** 用户在 320px 视口操作模式页签
- **THEN** 所有页签高度至少 44px，焦点可见，页面根元素宽度不超过视口
