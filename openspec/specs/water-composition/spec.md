# water-composition Specification

## Purpose
帮助初中学习者记录模拟水组成探究的两次读数，结合独立气体鉴别解释组成，判断证据不足的情形并区分水的物理变化。

## Requirements

### Requirement: 记录和解释

页面 SHALL 允许学习者记录两次模拟读数，判断体积比、身份依据和组成结论。

#### Scenario: 读数和判断正确

- **WHEN** 学习者正确记录两次读数并完成全部判断
- **THEN** 页面显示组成解释及体积比的适用边界

### Requirement: 证据边界

页面 SHALL 拒绝仅凭体积比确定气体身份，并在输入修改后撤销旧结果。

#### Scenario: 缺少鉴别

- **WHEN** 学习者认为只有体积记录即可确定气体身份
- **THEN** 页面标出需要订正的判断
