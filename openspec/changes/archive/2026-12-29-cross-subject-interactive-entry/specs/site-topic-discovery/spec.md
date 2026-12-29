## MODIFIED Requirements

### Requirement: 首页可查找并直接进入学习任务
首页 SHALL 支持查找被显式登记的互动学习任务，并在搜索结果中与普通主题区分。任务结果 SHALL 保留其学科和学段筛选信息，并链接到目标主题页内对应的 `section` 或 `details` 任务片段。打开任务 SHALL 展示对应的互动区域，且不自动写入课程完成记录。

#### Scenario: 搜索二次函数描点任务
- **WHEN** 学习者在首页输入“二次函数描点”
- **THEN** 搜索结果显示“二次函数描点与对称轴”并标记为学习任务，链接到 `math/middle/quadratic-function.html#quadraticPlot`

#### Scenario: 按学科筛选任务
- **WHEN** 学习者搜索“二次函数描点”并筛选初中数学
- **THEN** 结果保留该任务并显示初中数学分类；若切换到计算机则显示无结果

#### Scenario: 直达高中统计抽样任务
- **WHEN** 学习者在首页搜索“抽样方案”并打开登记任务
- **THEN** 统计页切换到抽样方法面板、展开目标任务并保留空白作答状态

#### Scenario: 直达大学平均成本实验
- **WHEN** 学习者搜索“平均查找成本”并打开学习任务
- **THEN** 大学计算机页定位到权重设置实验，不替学习者填入预测或记录完成

#### Scenario: 直达小学科学沉浮实验
- **WHEN** 学习者在首页选择科学、小学并搜索“沉浮实验”
- **THEN** 结果显示可操作的沉浮任务，链接到 `science/sink-float.html#sink-float-experiment`；观察默认状态不改变实验答案或科学学习进度

#### Scenario: 直达初中人工智能回答核验
- **WHEN** 学习者在首页选择人工智能、初中并搜索“证据不足”
- **THEN** 结果显示回答核验任务，链接到 `ai/middle/output-verification.html#claim-verification`；页面呈现待判断的陈述，不代选分类或记录完成

### Requirement: 登记任务的目标片段需与页面同步
已登记任务 SHALL 指向站点内可用的主题页面片段。片段所在的 `section` 或 `details` SHALL 恰有一个与登记标题一致的标题。静态检查 SHALL 验证任务片段存在、登记标题与页面标题相符，并发现重复任务地址或无效路径。

#### Scenario: 任务锚点过期
- **WHEN** 登记任务的片段不存在
- **THEN** 任务目录检查以非零状态退出并指出失配记录

#### Scenario: 重复地址或标题失配
- **WHEN** 登记任务出现重复地址，或片段标题已改变
- **THEN** 任务目录检查以非零状态退出并指出失配记录
