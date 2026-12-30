# university-fourier-interactions Specification

## Purpose
本规格规定大学傅里叶级数学习页的语义键盘导航、先预测后观察、按需展开、练习去重和测验首答规则，并保留既有傅里叶计算、四关任务与完成门槛。

## Requirements

### Requirement: 傅里叶主题支持语义键盘导航
The three Fourier learning topics SHALL be associated semantic tabs with one selected tab and a linked visible panel.

#### Scenario: 用户使用键盘切换主题
- **WHEN** 用户使用方向键或 Home/End 切换主题
- **THEN** 当前主题、面板可见状态和 `aria-selected` 同步

### Requirement: 傅里叶概念先预测后观察
The learning view SHALL provide a retryable short prediction, and extended concept text and practice hints SHALL be collapsed by default.

#### Scenario: 用户预测方波谐波
- **WHEN** 用户选择错误结果
- **THEN** 页面给出简短线索并允许重答
- **WHEN** 用户选择正确结果
- **THEN** 页面显示简短反馈并完成该预测

### Requirement: 练习首次记录不同关卡
The practice view SHALL retain the existing four tasks and complete after two distinct tasks pass, counting each task at most once.

#### Scenario: 用户重复检查同一练习
- **WHEN** 用户反复通过同一关
- **THEN** 该关只计一次，达到两关门槛前不写入进度

### Requirement: 测验选项保留首答
The quiz SHALL keep the four-question, three-correct threshold and use accessible answer buttons that lock after the first selection.

#### Scenario: 用户选择并复查测验答案
- **WHEN** 用户提交本题首选答案并浏览其他题目
- **THEN** 选项状态保持且本题不可改选，重做后允许新一轮作答

### Requirement: 画布与参数提供可访问摘要
Waveform, speed and harmonic controls SHALL have labels and synchronized values, and Canvas names SHALL describe selected models and meaningful parameters.

#### Scenario: 用户调整谐波项数或波形
- **WHEN** 用户改变波形或谐波项数
- **THEN** 可见读数、模型误差与画布摘要同步

### Requirement: 窄屏优先显示操作
At 320px width, practice tasks and controls SHALL precede the Canvas without horizontal overflow, and touch targets SHALL be at least 44px high. The source DOM order SHALL place the control panel before its Canvas.

#### Scenario: 用户在窄屏打开练习
- **WHEN** 用户选择练习主题
- **THEN** 任务和输入控件显示在画布前且页面没有根级横向溢出
