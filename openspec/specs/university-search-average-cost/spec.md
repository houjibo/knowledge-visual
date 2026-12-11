# university-search-average-cost Specification

## Purpose
Teach exact expected lookup cost for an explicitly supplied finite event distribution. Preserve rational probabilities, event contributions, zero-mass conditional groups and full-domain versus positive-support bounds. Require active learner predictions and two distinct normalized distributions before recording bounded local completion, with accessible static navigation and honest historical-state boundaries.

## Requirements

### Requirement: 明示完整分布与基本操作
系统 SHALL 沿用指定顺序/二分算法及数据项检查口径，在0—8项数组的全部2n+1个目标代表上展示非负整数权重与归一化；总质量必须为正，不自动补概率或假定代表等概率。

#### Scenario: 权重为零或部分事件漏失
- **WHEN** 权重数量不完整、出现非法权重或总质量为零
- **THEN** 不生成平均成本或练习确认，旧预测失效且说明输入原因

### Requirement: 精确均值与条件范围分离
系统 SHALL 用精确有理数计算每事件贡献、全部/成功/缺失条件均值及其质量，分开完整域与正权重支持集极值，比例相同的权重不得算不同分布。

#### Scenario: 成功质量为零或数组为空
- **WHEN** 所选条件组没有正质量
- **THEN** 条件均值未定义，不以0冒充；空数组全部/缺失域均值仍为0，成功域不产生见证

#### Scenario: 改变分布的支持集
- **WHEN** 只保留某些事件的正权重
- **THEN** 期望与支持集极值按该分布核算，完整输入域最坏成本保持其原定义，两个范围标签清楚

### Requirement: 原生预测与有限练习诚实确认
系统 SHALL 要求学习者主动提交两方法的有理数预测并核对贡献，编辑分布清除旧确认；参考不代填、不自动保存，等价分数可正确评分，有限练习与课程达成分开。

#### Scenario: 空白答案、旧结果或只查看参考
- **WHEN** 尚未给出当前有效答案或只查看参考
- **THEN** 不确认新练习，也不把无效格式或零分母当作数值0

### Requirement: 既有路径与交付门禁保持有效
系统 SHALL 保留旧栈/成本主题及进度，在新任务接入目录/搜索时同步实际数量，并核桌面/移动/键盘/窄屏/file/发布子路径、缺依赖/存储失败和实际公开版本。

#### Scenario: 新依赖或存储不可用
- **WHEN** 当前任务无法计算或保存
- **THEN** 明确区分历史记录、当前未核验与保存失败，保留旧导航/记录，不产生虚假新完成
