## Why

大学力学页初次打开时同时呈现多组公式、说明和后续实验。学生可以先试运动参数，但挑战目标不够突出，页面下方还连续排列多个专题实验。需要给运动学首屏一个可操作目标，并将其他实验改为按需展开。

## What Changes

- 在运动学首屏增加“反向侦探”任务，让学生调加速度与时刻，观察先向右后向左的运动。
- 将运动学方程和适用说明收进原生折叠区，保留参数、图形和实时读数。
- 将独立的接触力、势能图、滑轮约束、线性阻力与恒力做功实验改为原生折叠区，并保留片段直达。
- 增加首页任务入口和桌面/移动回归，保留物理记录规则及课程证据边界。

## Capabilities

### New Capabilities
- `university-mechanics-task-first`: 大学力学页首屏包含可操作的运动反向挑战，解释与补充实验按需展开。

### Modified Capabilities
- `site-topic-discovery`: 首页任务目录新增大学运动反向挑战入口。
- `university-physics-course-evidence`: 更新所选大学力学材料快照并继续保留有限的课程覆盖结论。

## Impact

影响 `physics/uni/mechanics.html`、`physics/uni/assets/mechanics-kinematics.js`、首页任务索引与生成目录、相关浏览器测试、交互证据和大学物理课程证据快照。页面的其余运动模式、练习、进度存储与锚点地址保持原行为。
