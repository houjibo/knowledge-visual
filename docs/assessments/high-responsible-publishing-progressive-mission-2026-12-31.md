# 高中负责任发布侦查任务分层复核

## 交付内容

页面首态现在只呈现“选择哪个平台”任务、三个虚构平台选项、任务进度和本地模拟安全提示。平台判断正确后才出现发布前检查，四项来源、隐私、授权和权限证据通过后才开放撤回判断。错答保留重试反馈但不增加进度。后续阶段开放时键盘焦点移到新阶段标题，整页继续使用原来的本机课程进度键和 3/3 完成门槛。

平台卡片整块可点选，保留受众、权限协作和撤回范围差异。示例数据仍为虚构，页面不发起站外请求、不执行真实发布，也不接收真实个人信息。课程来源、模型范围和平台政策边界仍可按需查看。

## 视口和首态测量

同一发布包扫描口径为 Chromium 桌面浏览器、320×800 初态、加载两帧后且尚未交互。改前数据为 973 个可见字符、最长段 90 字、文档高 3,530px。改后为 237 个可见字符、最长段 31 字、文档高 942px，根宽和视口均为 320px。

| 项目 | 改前 | 改后 | 变化 |
|---|---:|---:|---:|
| 可见字符 | 973 | 237 | 减少 75.6% |
| 最长段落或列表项 | 90 | 31 | 减少 65.6% |
| 页面高度 | 3,530px | 942px | 减少 73.3% |
| 根级横向溢出 | 0px | 0px | 保持无溢出 |

另在 320×640 检查三个选项卡片均在首屏可见。320px 和 1280px 初态截图分别见[移动截图](evidence/responsible-publishing-mission-320.png)与[桌面截图](evidence/responsible-publishing-mission-1280.png)。两张截图用于视觉记录，扫描数值来自 320×800 的自动化视口，因此截图高度和扫描文档高度不可直接等同。

## 验证

- 新增渐进任务专项测试。实现前桌面与移动的 6 个用例均按预期失败，实现后新旧专项共 16 项通过。
- 覆盖初始阶段隐藏关系、正确解锁顺序、错答不前进、修正后保存进度、键盘焦点、Enter/Space、320px 布局、原进度阈值、存储重试、文件直开与发布子路径。
- `tests/responsible-publishing-model.test.js` 通过。
- 新专项已加入显式浏览器测试清单、发布回归组和交互证据索引。
- `npm run check` 通过。全量 Playwright 5,794 项通过、16 项按既有环境条件跳过，430 页冒烟通过；发布回归五组分别通过 2,011、22、2、4、3 项。

提交 `59de0c803124451bed6a1355ad312d8ecab55e1b` 的全站快照覆盖 396 个主题，根级溢出 0 页、未标记控件 0 页，`site_files_modified=false`。建议队列为 C44/D63/E289，本页进入 E 轮换抽查第 179 位。扫描和队列见[第九十六轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-31-round96.json)与[队列](../plans/interaction-redesign/checks/queue-2026-12-31-round96.csv)。

提交 `56358b4d7bbdcc2975f186721644707e3cf1d596` 的 GitHub Actions [#52983982001](https://github.com/houjibo/knowledge-visual/actions/runs/52983982001) 七个作业全部成功。公开 manifest revision 与提交一致，`site_files_modified=false`；[147 项代表资源核验](https://houjibo.github.io/knowledge-visual/release-version.json)通过。页面与依赖逐字节比较如下。

| 公共资源 | SHA-256 |
|---|---|
| `computer/high/responsible-publishing.html` | `ac3aaf514a4470eb1c642b4cdf36add06d9b95748d7889bc3f93049ba271114f` |
| `computer/high/assets/responsible-publishing-model.js` | `29ab64ed361e82201c160498d635004c7879cbd667738d5c4c454b7523a08cfa` |
| `computer/high/assets/responsible-publishing.js` | `cc3d282fc080ea41474c6c905a952dbab9366b4138e06a141a46310c49a89e5e` |
| `assets/css/subject-learning.css` | `8274e77992fa19caf8750d9402e2af30f90f7f87da3ea8fd71372e149e926781` |
| `assets/js/subject-progress.js` | `47c513e8288190a4058eb4155118b0de438dae8fd5c45a207b2b04c47a620307` |

公网 Chromium 在 320px 和 1280px 均完成三阶段，计数从 0/3 到 3/3，保存到原进度键且没有页面异常；320px 还确认未发起外部请求、没有横向溢出。Actions 的 `verify-deployment` 成功，OpenSpec 已归档至[本轮变更记录](../../openspec/changes/archive/2026-12-31-high-responsible-publishing-progressive-mission/proposal.md)。

## 未覆盖范围

未使用真实手机进行实机检查，未完成人工屏幕阅读器整页听读，也未进行学生或教师试用。平台交互是固定脚本情境，不能代表现实平台在所有账户、学校策略和版本下的实际政策。首态阅读量变化是页面长度指标，不构成学习效果证据。
