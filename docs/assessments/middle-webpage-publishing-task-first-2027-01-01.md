# 初中网页编辑与发布任务优先复核

本轮复核 `computer/middle/webpage-publishing.html`，目标是让学习者先编辑虚构网页并观察两个不同版本，再进入理解检查，同时减少首态说明和自动显示的数据结构文本。

## 交互调整

- 结构化 JSON 收入默认关闭的原生 `details`，展开后仍由当前草稿字段实时更新。
- 两道理解题在首次打开和仅发布一个版本时隐藏。成功发布两个不同版本后显示测验，并把焦点移到标题，便于键盘用户继续操作。
- 再次发布相同版本不会满足第二个版本条件。编辑草稿不会修改已发布快照。
- 缩短首段和版本说明，继续明确内容仅在本页处理、不要填写个人信息，且模拟发布不会生成公网地址。
- 页面数据模型、完成条件、进度存储键和本机快照语义保持不变。

## 视觉证据

![320px 初态，编辑任务和草稿预览优先呈现](../plans/interaction-redesign/images/middle-webpage-publishing-task-first-320-2027-01-01.png)

![1280px 初态，编辑区与草稿预览并列](../plans/interaction-redesign/images/middle-webpage-publishing-task-first-1280-2027-01-01.png)

![发布两个不同版本后出现理解检查，标题获得键盘焦点](../plans/interaction-redesign/images/middle-webpage-publishing-task-first-quiz-320-2027-01-01.png)

## 测量与专项验证

| 检查 | 调整前 | 调整后 | 结果 |
|---|---:|---:|---|
| 320px 初态可见非空白字符 | 897 | 473 | 减少 47.3% |
| 320px 最长可见段落或列表项 | 79 | 34 | 减少 57.0% |
| 320px 页面高度 | 3,633px | 2,393px | 减少 34.1% |
| 根元素宽度 / 客户区 | 320 / 320px | 320 / 320px | 无横向溢出 |
| 初态原生按钮、输入等控件 | 13 | 5 | 测验隐藏后减少 |
| 专项桌面与移动测试 | — | 12 项 | 12 项通过 |

调整前数据取自第九十八轮 Chromium 扫描。同轮其他 395 页没有随本次改动；本行只对目标页复测，不能据此宣称完成了新的 396 页全站扫描。可见字符包含导航和控件文本，统计整页首态，不代表阅读时长或学习成效。页面高度包含页面主体和固定导航。

专项覆盖 JSON 默认折叠与展开、初态及单版本测验隐藏、重复版本拒绝、第二个不同版本后测验显示与标题聚焦、答错及答对反馈，以及桌面/移动布局。自动化验证了 Chromium 中的焦点和布局，没有覆盖真实设备、完整屏幕阅读器听读或目标学习者试用。

## 进度与发布边界

- `tests/browser/middle-webpage-publishing.spec.js` 桌面与移动共 12 项通过。
- `npm run check:static` 通过，含静态模型与课程证据检查、430 页检查、3671 个 Markdown 文件和 4790 条本地链接。严格 OpenSpec 检查包含本轮未归档变更，565 项通过。
- 完整 `npm run check` 退出 0，主浏览器矩阵、页面加载冒烟和发布浏览器组均通过。
- 提交 `efe4e054b14b5a22d824173287f0854293ea5590` 已推送至 `main`。GitHub Actions [#1075](https://github.com/houjibo/knowledge-visual/actions/runs/53105359783) 七项作业全部成功，包含桌面/移动主矩阵、构建、部署和 verify-deployment。
- 公开 `release-version.json` revision 为 `efe4e054b14b5a22d824173287f0854293ea5590`，`site_files_modified=false`。目标页与控制器、模型脚本的本地和公开 SHA-256 一致。

| 公开资源 | SHA-256 |
|---|---|
| `computer/middle/webpage-publishing.html` | `9fa77e7433578f3e990b42c19fd84dbe9c53fbe94f0f08dbd9381ebb6b75ed73` |
| `computer/middle/assets/webpage-publishing.js` | `d238fedfb7334dd81d453e673b29ef9f32d225201bcf9f8b17f1ba6506f5b956` |
| `computer/middle/assets/webpage-publishing-model.js` | `0f0fd6f51df12ad9f2b2f6bc74306e9368d886c586d4ae332c73334b0957bde1` |

- 公开桌面/移动专项 12 项中 6 项通过、6 项按发布环境跳过。跳过项覆盖本地文件访问、故障注入和本机课程目录，快照/测验路径均在公网运行。
