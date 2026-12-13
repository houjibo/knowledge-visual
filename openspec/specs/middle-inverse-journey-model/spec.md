# middle-inverse-journey-model Specification

## Purpose

Let learners derive and enter an inverse time model from a fixed-route observation, restrict the speed to its real context, predict the duration, check both distances and compare the journey times.

## Requirements

### Requirement: 从观测记录确定时间表达式和速度范围

九年级反比例函数页 SHALL 提供至少两条固定路程的出行记录，要求学生根据给出的速度和用时输入以速度为自变量的时间表达式并选择现实范围。

#### Scenario: 使用等价表达式

- **WHEN** 学生用路程常量或原记录中的乘积除以速度，且选择正速度
- **THEN** 页面认可等价的乘除表达式并保留学生原始输入

#### Scenario: 区分代数定义域与出行范围

- **WHEN** 学生选择负速度也可以取到的范围，或只写出恰好在一个速度处成立的常数
- **THEN** 页面说明该项需要订正，并允许修改同一次作答

#### Scenario: 从目录进入时模型尚未准备

- **WHEN** 新页面已显示但行程资源或事件处理尚未就绪
- **THEN** 模式按钮保持禁用并显示正在准备，安装完成后才启用；行程模型缺失时该模式禁用、其他四项可用，早期操作不被静默丢失

### Requirement: 预测另一速度下的用时并回代

页面 SHALL 让学生先填写新预测，再用两次速度与用时的乘积检验同一路程，并以相同比例尺比较两次用时。

#### Scenario: 更新新速度

- **WHEN** 学生在同一路线改变新速度
- **THEN** 已写的模型和范围保留，新用时及上一组回代结果等待重新作答

#### Scenario: 切换路线再回看

- **WHEN** 学生改用另一条路线并回到原路线
- **THEN** 两条路线各自保留本次打开时输入的模型、范围与当前预测，反馈对应当前题目
