# university-series-interaction Specification

## ADDED Requirements

### Requirement: 级数主题使用键盘语义导航
数项级数、幂级数、傅里叶级数和互动练习 MUST 以互相关联的语义页签和面板呈现。方向键 MUST 循环移动焦点与选中状态，Home 和 End MUST 选择首尾主题。

#### Scenario: 键盘切换主题
- **WHEN** 学习者聚焦任一主题并按方向键、Home 或 End
- **THEN** 相应页签、面板和 aria-selected 状态同步更新
- **AND** 非活动面板不可见

### Requirement: 三种级数实验先预测后观察
数项级数、幂级数和傅里叶级数 MUST 各提供简短预测任务，答错可重试，答对反馈基于当前模型。较长推导和判别法说明 MUST 可按需展开。

#### Scenario: 更换数项级数类型
- **WHEN** 学习者切换收敛或发散的数项级数类型
- **THEN** 预测状态重置，反馈与当前级数类型和极限一致

#### Scenario: 观察收敛半径与吉布斯现象
- **WHEN** 学习者调节展开阶数、视图范围或傅里叶谐波数
- **THEN** Canvas 与读数同步，幂级数说明收敛半径边界，方波/锯齿波在间断附近保留过冲特征

### Requirement: 实验控件和 Canvas 状态可辨
选择器和滑杆 MUST 具有关联标签与可读单位值。三个 Canvas MUST 使用当前类型、函数或波形与实验参数描述内容。

#### Scenario: 在窄屏调节级数实验
- **WHEN** 学习者以 320px 视口使用类型选择器和滑杆
- **THEN** 任务和控件先于画布呈现，页面无横向溢出，Canvas 摘要与读数同步

### Requirement: 五题测验记录首答
五题测验 MUST 使用原生键盘按钮并在每题首次作答后锁定答案。只在五题全部作答且至少三题首答正确时 MUST 写入既有 `series` 进度键。

#### Scenario: 答完五题且答对至少三题
- **WHEN** 学习者完成本轮五题且首答正确数不少于三题
- **THEN** 页面显示本轮成绩并标记 `series` 完成

#### Scenario: 答对少于三题
- **WHEN** 学习者完成本轮五题且首答正确数小于三题
- **THEN** 页面显示成绩但不记录完成
- **AND** 学习者可以重新抽题开始新一轮
