## Purpose
Defines a short, restartable reachability challenge and concise on-demand observations for the existing planar robot-arm model while preserving free exploration, geometry, and progress boundaries.

## ADDED Requirements

### Requirement: 提供可重玩的机械臂目标挑战
页面 SHALL 提供一个按 `(120,40)`、`(180,0)`、`(0,10)` mm 顺序推进的三目标挑战。开始挑战 SHALL 恢复页面默认参数并选中第一目标。每关必须先检验学习者的可达性判断，错误时允许重试，正确后才允许进入下一关。完成最后一关后 SHALL 显示挑战完成。改变杆长 SHALL 清除当前判断并允许基于新可达范围重新作答。挑战状态不得写入学科进度。

#### Scenario: 正确回答才解锁下一目标
- **WHEN** 学习者开始挑战，先提交错误判断，再修正为正确判断
- **THEN** 下一关在错误时保持不可用
- **AND** 正确判断后下一关可用，目标按顺序更新

#### Scenario: 杆长变化要求重新判断当前目标
- **WHEN** 学习者在第二关调整杆长
- **THEN** 原预测被清除
- **AND** 挑战仍停留在第二关，依据更新后的内外边界重新核验

#### Scenario: 学习者完成并重开挑战
- **WHEN** 三个目标均已正确判断
- **THEN** 页面显示挑战完成
- **AND** 学习者可重新开始，且不会写入学科进度

### Requirement: 保留不打断的自由探索并减少首态说明
页面 SHALL 在简短挑战提示外保留目标坐标、预设目标、关节控制和逆解操作。手动改变目标或恢复默认 SHALL 退出当前挑战并保留自由探索。模型的理想二维范围和真实设备边界 SHALL 仍然可见。三条规律复习 SHALL 使用默认关闭的键盘可操作原生详情。

#### Scenario: 从挑战进入自由探索
- **WHEN** 学习者在挑战中手动移动目标或选择原有目标预设
- **THEN** 当前挑战结束并给出简短状态说明
- **AND** 目标、预测和逆解控件继续可用

#### Scenario: 键盘查看复习规律
- **WHEN** 学习者聚焦复习详情并用 Enter 或 Space 操作
- **THEN** 三条规律可展开和收起
- **AND** 默认首态不展开，320px 页面无横向溢出
