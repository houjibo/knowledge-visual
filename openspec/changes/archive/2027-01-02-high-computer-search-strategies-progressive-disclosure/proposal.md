## Why

查找策略页将四个参数、完整比较说明和全部挑战任务同时展开，首次操作前需要读过较多文字。将默认视图收敛到一个可立即作答和推进的任务，让参数与挑战细目按需出现，能在保留算法解释的同时降低入门负担。

## What Changes

- 首屏展示当前数据条件、预测选择和单步/连续操作，将规模、顺序、目标、重置和示例选项收进默认折叠区。
- 将五项挑战清单和保存说明收进原生折叠区，摘要显示实时完成数。
- 保留二分有序前提、实际比较次数、四组挑战资格、失败重试和离线能力。
- 增加首屏发现、条件摘要、折叠区键盘操作和挑战进度的桌面/窄屏回归。

## Capabilities

### New Capabilities

### Modified Capabilities
- `high-computer-search-strategies`: 定义初次进入时的任务优先布局、参数与挑战细目展开行为及键盘可达性。

## Impact

- 影响 `computer/high/search-strategies.html`、`computer/high/assets/search-strategies.js` 和 `tests/browser/high-computer-search-strategies.spec.js`。
- 不改搜索模型、学科进度格式、外部依赖或算法挑战判定。
