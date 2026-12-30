# university-crystal-interactions Specification

## Purpose
规定大学晶体结构学习页的语义导航、先预测后观察任务、可访问实验读数、Canvas 摘要与四主题完成状态。

## Requirements

### Requirement: 晶体主题支持语义键盘导航
The four crystal topics SHALL be associated semantic tabs with a single selected tab and a linked visible panel.

#### Scenario: 用户使用键盘切换晶体主题
- **WHEN** 用户使用方向键或 Home/End 切换主题
- **THEN** 当前主题、可见面板和 `aria-selected` 状态同步

### Requirement: 结构探索先预测后观察
The lattice, crystal-model, lattice-energy and property experiences SHALL offer a short prediction with retry feedback before extended explanation.

#### Scenario: 用户猜测晶体结构或性质
- **WHEN** 用户选择错误结果
- **THEN** 页面给简短线索并允许重答
- **WHEN** 用户选择正确结果
- **THEN** 页面简短反馈并标记当前预测完成

### Requirement: 参数与模型摘要可访问
The energy controls SHALL expose their names, units and synchronized values. Canvas summaries SHALL reflect the selected model and its current parameters.

#### Scenario: 用户调整电荷或半径
- **WHEN** 用户移动能量参数滑杆
- **THEN** 可见读数、相对晶格能结果和 Canvas 摘要同步更新

### Requirement: 四主题只完成一次
The page SHALL preserve the `05-crystal` progress key and mark completion only after all four topics have been visited.

#### Scenario: 用户访问并重复进入全部主题
- **WHEN** 用户首次访问全部四个主题后再次切换主题
- **THEN** 页面完成状态保留，进度键只记录一次

### Requirement: 移动端优先显示任务和控件
At 320px width, the current prediction and its controls SHALL appear before Canvas without horizontal overflow or fixed-navigation overlap.

#### Scenario: 用户在窄屏打开晶体结构页
- **WHEN** 页面加载晶格主题
- **THEN** 用户先看到预测和选择控件，标题避开导航，页面没有横向溢出
