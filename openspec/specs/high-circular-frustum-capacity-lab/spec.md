# high-circular-frustum-capacity-lab Specification

## Purpose
Provide consistent circular frustum geometry, annular-sector nets with real inner holes and matched circumferences, and finite self-calculation of ideal internal capacity and exposed surface area while preserving existing learning paths and progress.

## Requirements

### Requirement: 圆台同源几何与真实环形扇形
系统 SHALL 以严格正且不等的上下半径及垂直高生成直圆台，并统一网格、解析量、正投影和展开。

#### Scenario: 两弧配对
- **WHEN** 改圆台参数并查看展开
- **THEN** 环形扇形外/内弧长分别等于上下底圆周，环带宽为母线，两弧间区域正确填充且各方向同尺度，逐面进度不拉伸

#### Scenario: 选择上开口
- **WHEN** 从封闭切换为上开口
- **THEN** 上盖及上底展开圆被移除，容量仍由同一内尺寸求得，几何面积只含侧面及下底，旧作答判定失效

### Requirement: 理想内尺寸容量与开口面积任务
系统 SHALL 明示自编理想内尺寸、长度比例、薄壁限制与量纲，支持自主计算和有限反馈。

#### Scenario: 默认尺寸主动求解
- **WHEN** 上内半径10cm、下内半径5cm、内高15cm，填写容量/上开口面积及依据
- **THEN** 按875πmL和25π+75π√10cm²核计算及单位，先算后揭示，不用外径或封闭面积混算

#### Scenario: 参数变化与原进度
- **WHEN** 改尺寸或开口状态、跨模式查看或显式查看参考
- **THEN** 状态对应当前参数、原反馈失效且提示重算，同参数填值可回看，新任务不写主题完成

### Requirement: 兼容与可访问操作
系统 SHALL 保持原六图体、正四棱台自算、十题/进度和静态路径，并使圆台任务可在窄屏键盘操作。

#### Scenario: 回归和直达
- **WHEN** 使用320px键盘、首次片段直达、文件直开及发布子路径
- **THEN** 图形等比例、控件/焦点/反馈可见，动画和复位可用，原路径、旧作答隔离及6/10门槛可用
