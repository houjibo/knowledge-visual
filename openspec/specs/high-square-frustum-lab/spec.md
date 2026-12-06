# high-square-frustum-lab Specification

## Purpose
Provide parameter-consistent square frustum meshes, orthographic views and six-face nets together with a same-scale similarity section and finite self-calculation feedback, while preserving the existing solids, quiz progress and static learning paths.

## Requirements

### Requirement: 正四棱台同源几何
系统 SHALL 按正参数与平行截面生成实际正四棱台、同尺度三视图、真实六面展开及解析量。

#### Scenario: 当前参数对应
- **WHEN** 调B、q或h并跨探索/三视图/展开查看
- **THEN** 上底边等于qB、实际顶点/梯形/面积体积同步且默认视窗完整，俯视保留上下底及对应边线

#### Scenario: 展开面片
- **WHEN** 查看展开或调逐面进度
- **THEN** 两正方形与四梯形共享正确边长，梯形高为s而非h或侧棱，进度不拉伸部件

### Requirement: 相似截面与主动自算
系统 SHALL 提供同尺度补全截面、明确推导与量纲，并让学习者主动核算有限参数的量。

#### Scenario: 默认自算
- **WHEN** B=2、q=0.5、h=3，在未揭示状态自行填值并核对
- **THEN** H=6、小锥高3、s=√37/2、V=7、侧面积3√37及表面积5+3√37作为参考；核对体积差与立方单位，只反馈有限任务

#### Scenario: 修改后重新核验
- **WHEN** 改参数或修改作答
- **THEN** 旧正确判定失效，参数变化后参考隐藏；跨模式不丢同参数的填值，原进度不由本题写入

### Requirement: 旧行为与可用性
系统 SHALL 保持旧五形状/四模式/十题进度与静态路径，新增任务能在窄屏用键盘操作。

#### Scenario: 键盘和路径
- **WHEN** 在320px使用键盘或文件/发布子路径进入
- **THEN** 参数、自算、查看参考与复位可见可操作，图形等比例且不横向溢出，原十题与完成规则可用
