# high-interactions-control-accessibility Specification

## Purpose
本规格规范高中相互作用可视化的模式、子模式与选择题控件；所有可操作选项必须可聚焦、可由键盘激活并暴露当前状态，题目切换必须保留导航焦点。

## ADDED Requirements

### Requirement: 相互作用学习模式可通过键盘操作
高中相互作用页面 SHALL 以具名原生按钮提供模式、力类型、力分解方式、答案和题目导航；互斥选择 SHALL 暴露当前选择，练习反馈 SHALL 通过状态区域播报；切换题目后 SHALL 恢复导航控件焦点。

#### Scenario: 选择力类型和分解方式
- **WHEN** 学习者选择一种力类型或分解方式
- **THEN** 对应按钮显示选中状态，另一主模式中的选择保持不变

#### Scenario: 键盘回答练习
- **WHEN** 学习者通过 Enter 或空格键选择答案
- **THEN** 页面显示答案反馈并将其播报，答案按钮暴露所选状态

#### Scenario: 切换练习题目
- **WHEN** 学习者使用上一题或下一题按钮
- **THEN** 页面显示相应题目并将焦点恢复到触发的导航按钮
