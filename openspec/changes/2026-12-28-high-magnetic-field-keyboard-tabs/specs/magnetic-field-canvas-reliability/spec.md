## ADDED Requirements

### Requirement: 磁场主题使用可键盘操作的语义页签

五个学习主题入口 SHALL 使用具名的原生按钮，并位于具名 `tablist` 中。当前页签 SHALL 用 `aria-selected` 与唯一的 Tab 停靠点表达。每个 `tabpanel` SHALL 与对应页签互相关联，仅显示当前主题。水平箭头键 SHALL 在页签间循环移动和激活，Home/End SHALL 选择首尾页签，Enter/Space SHALL 激活当前聚焦页签。可见页签触控目标高度 SHALL 至少 44px。

#### Scenario: 通过键盘切换主题

- **WHEN** 学习者在主题页签上按左右方向键、Home 或 End
- **THEN** 焦点和选中状态移动到相应页签，对应面板可见，其他面板隐藏

#### Scenario: 通过指针或原生激活键切换

- **WHEN** 学习者点击页签或按 Enter/Space
- **THEN** 对应主题面板显示，已选状态同步，已有画布绘制与动画生命周期继续工作

#### Scenario: 在 320px 窄屏操作

- **WHEN** 学习者在 320px 视口浏览五个主题页签
- **THEN** 页签可换行显示，无水平溢出，每个页签高度至少 44px
