# university-complex-analysis-interactions Specification

## Purpose
本规格规定大学复变函数页的模式键盘导航、映射预测、参数化练习判定、可访问画布摘要和四题测验首答门槛，并保留既有映射模型与进度键。

## Requirements

### Requirement: 复变函数模式使用键盘语义导航
学习、练习和测验 MUST 以具名且互相关联的语义页签呈现。方向键 MUST 循环切换焦点和活动面板，Home 与 End MUST 选择首尾面板。

#### Scenario: 键盘切换模式
- **WHEN** 学习者聚焦任一模式页签并按方向键、Home 或 End
- **THEN** 页签选中状态、焦点和关联面板同步更新
- **AND** 非活动面板不可见

### Requirement: 映射练习先预测再观察
学习模式 MUST 提供关于 `z²` 辐角加倍的简短预测，答错后可重试，答对后锁定。较长概念说明 MUST 可按需展开。

#### Scenario: 预测平方映射
- **WHEN** 学习者预测 `z²` 将输入辐角 30° 映到 60°
- **THEN** 正确答案显示基于映射规则的反馈并锁住该题
- **AND** 错误答案显示提示并允许再次选择

#### Scenario: 调整三个练习目标
- **WHEN** 学习者切换平方、倒数或指数映射练习并调整其参数
- **THEN** 达成反馈基于当前映射的真实条件
- **AND** 指数映射状态不得在未满足目标时自动显示达成

### Requirement: 映射控件和 Canvas 状态可辨
函数按钮 MUST 暴露选中状态。网格、视角及练习滑杆 MUST 具有关联名称和同步单位值。对应控制面板在 DOM 顺序中 MUST 先于 Canvas。学习与练习 Canvas MUST 描述当前映射及关键参数。

#### Scenario: 在窄屏调整映射参数
- **WHEN** 学习者使用 320px 视口查看页面并调整函数或练习参数
- **THEN** 任务和控件先于 Canvas 呈现
- **AND** 根页面无横向溢出，动态名称与当前映射和参数同步

### Requirement: 四题测验记录首答
四题测验 MUST 使用原生键盘按钮，每题首次选择后 MUST 锁定该题。仅在全部题目已作答且至少答对三题时 MUST 写入既有 `complex-analysis` 进度键。

#### Scenario: 全部作答且答对至少三题
- **WHEN** 学习者完成四题且首答正确不少于三题
- **THEN** 页面显示成绩并标记 `complex-analysis` 完成

#### Scenario: 未答完或未达到门槛
- **WHEN** 至少一题尚未作答
- **THEN** 提交不可用
- **WHEN** 全部作答但首答正确少于三题
- **THEN** 页面显示成绩且不记录完成，学习者可重新开始
