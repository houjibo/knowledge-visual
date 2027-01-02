# 小学 AI 特征分类规则解释按需查看

## 调整范围

保留六张带标签的训练卡、用户判断、颜色或形状线索、四张复习图的预测及真实标签核对。规则说明收进原生折叠详情，首屏仍提示虚构样例和简单投票边界。分类投票、预测、标签揭示、学习进度和完成逻辑没有改动。

设计见[OpenSpec 提案](../../openspec/changes/archive/2027-01-02-primary-ai-feature-classification-explanation-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-primary-ai-feature-classification-explanation-disclosure/design.md)和[任务表](../../openspec/changes/archive/2027-01-02-primary-ai-feature-classification-explanation-disclosure/tasks.md)。

## 320px 首态测量

使用全站扫描相同的 Chromium、320×800 视口、新的 zh-CN 上下文并阻断站外请求。页面 load 后等待两帧，不滚动、不交互。修改前取第112轮队列，修改后来自本地发布预览。发布清单标记 `site_files_modified: true`，本地测量不能代替公网验收。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 可见非空白字符 | 773 | 650 |
| 可见段落或列表最长项 | 91 | 37 |
| 页面高度 | 3524px | 3333px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

首态字符减少 15.9%，最长项减少 59.3%，页面高度减少 5.4%。全站重扫 396 个主题，根级溢出与未标记自制控件均为零。队列为 C27 / D63 / E306；本页由 C 阅读复核转入 E 轮换抽查并排第111位，下一项为模拟世界机械臂。详见[扫描快照](../plans/interaction-redesign/checks/scan-results-2027-01-02-round113.json)和[队列快照](../plans/interaction-redesign/checks/queue-2027-01-02-round113.csv)。

页面初态见[320px 截图](evidence/primary-ai-feature-classification-disclosure-round113-320.png)和[1280px 截图](evidence/primary-ai-feature-classification-disclosure-round113-1280.png)。

## 自动化验证

- 小学 AI 分类页桌面与移动既有专项共 14 项通过，覆盖类别票数、用户判断、标签核对、进度存储、文件直开、发布子路径与窄屏。
- 新回归检查规则详情默认收起、虚构数据边界可见、Enter/Space 展开和收起后预测不变、320px 下 summary 高度不低于 44px。
- 全量 `npm run check` 通过，包含静态检查、浏览器项目覆盖、5,880 项桌面/移动浏览器检查（5,864 通过、16 项按配置跳过）、430 页冒烟和 11/11 发布回归组。全站互动覆盖和历史来源校验通过；Markdown 检查覆盖 3,749 个文件、4,932 条本地链接，全仓 OpenSpec 严格校验 567 项通过。
- 代码提交 `ed9788f3384b366201694f4218a17bb4fc78a9ba` 的 Actions [#53241587469](https://github.com/houjibo/knowledge-visual/actions/runs/53241587469) 七项作业全部成功，包含部署后核验。公开 manifest revision 匹配，`site_files_modified` 为 `false`，147 项资源通过。
- 公开页面 20,434 字节，SHA-256 `4cbf9ea29ea704ddb3020143fcd7d02c3343bf1d314980518ac415a536c5f8f0`，与本地完全一致；公开地址桌面/移动专项14项通过。
- OpenSpec 已归档；归档后全仓 567 项严格校验、3,750 个 Markdown 文件和 4,933 条本地链接检查通过。
- 归档后的首次静态门禁发现变更规格缺少 `Purpose`，导致 CLI 生成基础规格占位文字。已在归档变更和基础规格补上用途，并重跑 `npm run check:static` 通过。

## 验收边界

页面仍是虚构水果和简单多数规则的教学练习。增加按需查看不会证明模型理解水果，也不能据此推断真实人工智能性能或学习迁移。
