# middle-lever-progress-retry Specification

## Purpose
确保初中简单机械旧练习在本地存储暂时拒绝写入后提供可用的重试路径，并且只在完成记录真实写入时宣称保存成功，同时维持原有答题门槛和进度键。

## Requirements

### Requirement: 杠杆练习保存失败后可重试并确认实际写入

初中简单机械页的旧练习 SHALL 在达标记录无法写入时通过状态播报明确显示未保存状态，并将至少 44 × 44 CSS 像素的重试操作滚动到可视区。重试 SHALL 支持键盘激活并调用页面现有进度接口。界面 SHALL 只在 `kv-physics-middle-progress` 实际包含 `simple-machines` 记录后宣称保存成功。

#### Scenario: 存储恢复后重试成功

- **WHEN** 学习者达到现有练习门槛，首次保存因存储拒写失败，随后存储恢复并选择重试
- **THEN** 页面 SHALL 将记录写入原进度键，并显示完成记录已保存

#### Scenario: 存储继续拒写

- **WHEN** 学习者在存储仍拒绝写入时选择重试
- **THEN** 页面 SHALL 保留未保存提示和可再次使用的重试操作
