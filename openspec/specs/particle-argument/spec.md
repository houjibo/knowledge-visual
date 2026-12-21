# particle-argument Specification

## Purpose
帮助学习者结合列车研究范围选择质点模型，比较站间行驶与完全通过路段所需的距离，使用题设证据形成书面理由并检查模型的适用边界。

## Requirements

### Requirement: 质点模型论证

页面 SHALL 核对模型判断和证据选项，并在学习者填写理由后展示对照解释。

#### Scenario: 完全通过站台

- **WHEN** 学习者选择完全通过站台并提交模型判断与证据
- **THEN** 页面提示需要考虑车尾离开时的列车长度

#### Scenario: 切换研究任务

- **WHEN** 学习者切换研究任务
- **THEN** 页面清除旧判断、证据和理由

#### Scenario: 模型加载失败

- **WHEN** 模型无法加载
- **THEN** 页面显示故障并禁止提交
