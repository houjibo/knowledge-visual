# paper-trial Specification

## Purpose
帮助小学学习者在教师指导下记录纸盒实物试装、发现不足、改进和复测的过程，向同伴展示测量与观察依据，并保留需要课堂人工核验的学习边界。

## Requirements

### Requirement: 实物试装记录

页面 SHALL 接受两次尺寸、试装结果、观察、改进和反思，并显示相对积木尺寸的余量。

#### Scenario: 记录完整

- **WHEN** 学习者填写两次测量和观察改进记录
- **THEN** 页面显示尺寸余量并提示向教师展示实物

### Requirement: 记录失效

页面 SHALL 在更换积木时清空旧记录，修改记录时撤销旧结果。

#### Scenario: 更换积木

- **WHEN** 学习者选择另一种积木
- **THEN** 页面清空旧测量与试装结果
