## Why

高中概率页的补充实验已完成按需展开，本轮依据刷新后的 C 类队列继续复核初中智慧社会系统实验。首个任务同时显示六个要素和六组候选环节，320px 首态为 844 个非空白字符、3463px 高，学习者需要在一屏组间反复对照。

把首步改成逐项匹配，可以让学习者聚焦当前环节、获得明确进度和即时反馈，降低同时处理的选项数量。

## What Changes

- 将六要素匹配改成一次显示一个要素的连续小任务。
- 显示当前项与六项总进度，答对后允许进入下一项，答错时留在当前项重试。
- 保留已匹配要素供回看，六项全部正确后才开放第二步。
- 保持五个系统边界案例、自主可控判断、课程进度写入、存储重试与虚构数据边界。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `middle-smart-society-system-lab`: 六要素匹配改为逐项确认，明确进度与回看状态，全部匹配后才开放下一步。

## Impact

- 修改 `ai/middle/smart-society-system.html` 和 `ai/middle/assets/smart-society-system.js` 的首步呈现与控制。
- 扩展 `tests/browser/middle-ai-smart-society-system.spec.js` 的正确、错误、回看、窄屏和键盘回归。
- 更新交互证据、全站测量、队列快照和评估记录。
- 保持系统模型、课程完成键、存储重试及零外部请求行为。
