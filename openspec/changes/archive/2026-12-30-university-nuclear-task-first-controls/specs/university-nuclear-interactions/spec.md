# university-nuclear-interactions Specification

## ADDED Requirements

### Requirement: 核物理模式提供语义键盘导航
学习、练习和测验 MUST 以互相关联的语义页签呈现。方向键 MUST 循环切换焦点与面板，Home 和 End MUST 分别切换至首尾面板。

#### Scenario: 键盘切换模式
- **WHEN** 学习者聚焦任一模式页签并按方向键、Home 或 End
- **THEN** 活动页签、焦点及其关联面板同步更新
- **AND** 非活动面板不可见

### Requirement: 衰变活动先预测后观察
学习面板 MUST 提供经过三个半衰期后剩余比例的简短预测。错误答案可重试，正确答案显示公式依据并锁定。较长核物理概念 MUST 可按需展开。

#### Scenario: 预测三个半衰期后的核数
- **WHEN** 学习者选择 `N₀/8`
- **THEN** 页面说明三个半衰期后的剩余比例为八分之一并锁定预测
- **WHEN** 学习者选择其他比例
- **THEN** 页面提示继续尝试并保留改答机会

### Requirement: 练习时间可直接控制
练习模式 MUST 允许直接调整经过时间，并提供播放与暂停。剩余核数和活度 MUST 基于当前半衰期、初始核数和经过时间更新。

#### Scenario: 设置半衰期和八分之一目标
- **WHEN** 学习者设置 `t=T½` 或 `t=3T½`
- **THEN** 练习分别显示约 `N₀/2` 或 `N₀/8` 并按目标条件更新达成状态
- **AND** 手动调整时间时自动播放停止

#### Scenario: 播放后暂停
- **WHEN** 学习者开始衰变播放再按暂停
- **THEN** 时间持续推进直到暂停
- **AND** 暂停后时间和计算结果保持稳定

### Requirement: 核物理控件和 Canvas 状态可辨
所有滑杆 MUST 有关联名称和单位值。三个 Canvas MUST 通过动态名称描述当前核衰变或练习参数。移动端 MUST 先显示任务和控件。

#### Scenario: 在 320px 视口调整衰变参数
- **WHEN** 学习者以 320px 视口访问页面
- **THEN** 任务和控件位于 Canvas 前
- **AND** 页面无横向溢出，操作目标至少 44px

### Requirement: 四题测验记录首答
测验选项 MUST 是原生键盘按钮，每题首次答题后锁定。四题全部作答且首答至少答对三题时 MUST 写入既有 `nuclear` 进度键。

#### Scenario: 答题后达到合格线
- **WHEN** 学习者完成四题且答对至少三题
- **THEN** 页面显示分数并标记 `nuclear` 完成

#### Scenario: 题目未答完或未达到合格线
- **WHEN** 至少一题尚未作答
- **THEN** 提交不可用
- **WHEN** 四题已作答但答对少于三题
- **THEN** 显示成绩但不标记完成，并允许重试
