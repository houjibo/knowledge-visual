## Why

初中代数推理实验室同时显示四位数整除性和末位为 5 的平方两条完整推理链。首次进入时要连续阅读两套预测、拆解和理由步骤。保留第一条代数推理作为首个可操作任务，把第二条面积证明作为可发现的后续挑战，减轻初态纵向负担。

## What Changes

- 四位数与各位数字和的整除性推理链保持首态可见和可操作。
- 末位为 5 的平方面积实验收进默认关闭的原生挑战。
- 页头提供跳转到平方挑战入口的链接，锚点落在可见摘要上。
- 既有数学模型、两类判题流程、四类独立完成条件与存储键保持不变。
- 新增首态、键盘开合、主任务可用、进度不变和 320px 无横溢专项。

## Capabilities

### New Capabilities

- `middle-algebraic-reasoning-progressive-disclosure`: 定义四位数整除主任务与平方面积挑战的首态分层。

### Modified Capabilities

无。

## Impact

- `math/middle/algebraic-reasoning.html`
- 更新 `tests/browser/middle-algebraic-reasoning.spec.js` 以先展开平方挑战
- 新增代数推理挑战 disclosure 浏览器专项
- 交互证据索引、扫描队列与本轮验收文档
