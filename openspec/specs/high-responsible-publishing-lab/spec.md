# high-responsible-publishing-lab Specification

## Purpose
通过一个虚构的校园成果发布任务，帮助高中学习者在不接触真实发布平台的前提下，练习按需求合理选用信息系统、在发布前核查来源与隐私等问题，并理解撤回的边界与信息传播后果。

## Requirements

### Requirement: 按需求合理选用信息系统

学习页面 MUST 让学习者在受众、权限范围和可撤回性不同的固定平台候选中，为一个明确的虚构发布任务选择合适的信息系统，并说明选择依据。候选 MUST 为合成数据，页面 MUST NOT 连接真实平台或发送网络请求。只有选择与任务受众、权限和撤回需求匹配的平台才可完成该环节，错误选择 MUST 保留重试并给出可核查解释。

#### Scenario: 为校内成果发布选择可控平台
- **WHEN** 任务要求向全校师生展示含同学反馈的成果，学习者在个人公开发布平台、班级协作空间和校内学习平台中选择
- **THEN** 选择受众可控、可撤回的校内学习平台被判正确，并显示其与任务需求匹配的依据

#### Scenario: 选择过度公开或受众过窄的平台
- **WHEN** 学习者选择面向公众、传播不可控的个人发布平台，或受众仅限小组的班级协作空间
- **THEN** 页面指出其在受众范围或撤回边界上的不匹配并允许重选，且不得记为正确完成

### Requirement: 发布前须通过来源隐私授权权限检查

页面 MUST 提供一份固定的虚构待发布稿，并要求学习者在发布前逐项完成来源、隐私、授权和权限四项检查；其中至少三项 MUST 设计为不通过（无来源结论、含真实姓名、配图未确认授权）。只有正确识别全部不通过项并阻止发布，才可完成该环节；漏判或误判 MUST 可重试并说明对应问题字段。

#### Scenario: 拦截含问题的待发布稿
- **WHEN** 待发布稿包含无来源的数据结论、可识别个人的真实姓名和未授权配图，而发布权限符合所选平台
- **THEN** 学习者把来源、隐私、授权判为不通过、权限判为通过后，页面确认问题稿被阻止发布并进入撤回环节

#### Scenario: 漏判隐私或来源问题
- **WHEN** 学习者认为含真实姓名或无来源结论的稿件可以直接发布
- **THEN** 页面指出具体问题字段并要求重新检查，且不得将该选择记为正确完成

### Requirement: 理解撤回边界与传播后果

页面 MUST 让学习者判断撤回操作对原件和已转发副本的不同影响。撤回 MUST 能移除原帖，但页面 MUST 明确平台不能保证删除他人已转发的副本；页面 MUST NOT 执行真实撤回、删除或任何外部系统写入。

#### Scenario: 撤回原件但已转发副本仍在
- **WHEN** 模拟发布后存在一个已转发副本，学习者判断撤回的效果
- **THEN** 正确判断为“原件可撤回、已传播副本不可由发布者完全召回”，页面显示传播不可逆的说明

### Requirement: 本地数据与学习进度边界

页面 MUST 使用固定、合成且不含真实身份信息的输入，不得收集自由文本、发送网络请求或调用外部服务。完成状态 MUST 仅在三个实践环节都正确后记录到本机；本机存储不可用或写入被拒绝时，页面 SHALL 保持学习交互可用并提供重试。

#### Scenario: 存储不可用时继续学习
- **WHEN** 浏览器学习进度存储被拒绝或内容损坏
- **THEN** 页面仍允许完成全部交互任务，明确进度未保存，并在存储恢复后提供重试

### Requirement: Reveal responsible-publishing checks in prerequisite order

The page MUST initially show the platform-selection challenge without exposing the draft-review or withdrawal panels. A correct platform choice MUST reveal the draft-review panel. Correctly identifying the source, privacy, authorization and permission results MUST reveal the withdrawal panel. Incorrect answers MUST keep later stages hidden and MUST preserve retry feedback.

#### Scenario: Learner selects the suitable platform

- **WHEN** the learner confirms the school platform that matches the task's controlled audience and withdrawal needs
- **THEN** the draft-review panel becomes visible
- **AND** the progress meter reports one of three stages complete
- **AND** keyboard focus moves to the newly revealed stage heading

#### Scenario: Learner misses a pre-publication blocker

- **WHEN** any source, privacy, authorization or permission result is incorrect
- **THEN** the withdrawal panel remains hidden
- **AND** the learner receives feedback and can correct the review
- **AND** the progress meter does not advance

#### Scenario: Learner completes the three stages

- **WHEN** all three judgments are correct
- **THEN** the progress meter reports three of three stages complete
- **AND** the existing local completion behavior remains unchanged

### Requirement: Keep the first task compact and accessible

At entry the page MUST provide a visible short task, a native progress meter with a text count, and a concise notice that the example runs locally and must not receive real personal information. The page MUST preserve the audience, permission and withdrawal distinctions for all three platform choices. At a 320px viewport it MUST NOT overflow horizontally.

#### Scenario: Learner starts on a narrow screen

- **WHEN** the page is opened at 320px before interaction
- **THEN** the platform-selection task and its three choices are available
- **AND** the progress meter reports zero of three stages complete
- **AND** the safety notice remains visible
- **AND** the page has no horizontal overflow
