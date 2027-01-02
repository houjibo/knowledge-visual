# 初中人工智能手写阈值实验任务优先与方法按需查看

## 调整范围

把页面入口改成“先写一个阈值，再看程序从训练卡里选出的阈值”。首屏先提示选卡、调阈值和训练。训练/预测定义、手写规则与阈值枚举解释放入默认收起的原生详情。虚构数据提示仍常显，训练后仍显示候选阈值错分和并列取最小规则，查看留出结果前仍提示固定公开数据及重复使用的评估边界。训练模型、样本、完成和保存逻辑没有改动。

实现设计见[OpenSpec 提案](../../openspec/changes/archive/2027-01-02-middle-ai-rule-learned-task-first-disclosure/proposal.md)、[设计记录](../../openspec/changes/archive/2027-01-02-middle-ai-rule-learned-task-first-disclosure/design.md)和[任务表](../../openspec/changes/archive/2027-01-02-middle-ai-rule-learned-task-first-disclosure/tasks.md)。

## 320px 首态测量

Chromium 使用 320×800 视口、新的 zh-CN 上下文并阻断站外请求。页面 load 后等待两帧，不滚动、不交互。字符数包括导航、控件及页面内全部可见文字，不代表用户必须阅读的文字。扫描基于本地发布预览，manifest 标记 `site_files_modified: true`，不能用作公开部署证据。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 可见非空白字符 | 792 | 505 |
| 可见段落或列表最长项 | 98 | 55 |
| 页面高度 | 2863px | 2470px |
| 根级宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

字符数减少 36.2%，最长项减少 43.9%，页面高度减少 13.7%。第 111 轮扫描涵盖 396 个主题，零根级横向溢出、零未标记自制控件。队列为 C30 / D63 / E303；目标页缩短后仍留在 C 阅读复核，排在可见文字量更高的页面之后。下一项为高中数学“统计”。详见[扫描快照](../plans/interaction-redesign/checks/scan-results-2027-01-02-round111.json)与[队列快照](../plans/interaction-redesign/checks/queue-2027-01-02-round111.csv)。

页面初态见[320px 截图](evidence/middle-ai-rule-learned-round111-320.png)和[1280px 截图](evidence/middle-ai-rule-learned-round111-1280.png)。

## 自动化验证

- 浏览器专项在桌面与移动各运行 8 项，合计 16 项通过。覆盖训练和留出结果、样本重选、测试集重复使用警示、保存失败重试、默认折叠、Enter/Space、320px、文件直开和发布子路径。
- 训练模型的全子集、并列阈值和留出结果测试通过。
- `npm run check` 通过：全量浏览器 5,860 项通过、16 项按配置跳过；430 页冒烟和 11/11 发布回归组通过。回归组计数为 2037 / 22 / 2 / 4 / 3 / 8 / 4 / 5 / 5 / 4 / 5。
- 归档前仓库严格 OpenSpec 校验 566 项通过，当前 Round111 change 单独严格校验通过；归档后的全量静态、互动覆盖、Markdown 链接与 OpenSpec 校验退出码均为 0。
- 修改浏览器专项后，三份历史课程记录中的派生测试计数指纹需要同步。已按各自历史计数归一化规则重新绑定，并通过小学 AI 数据采集、大学图灵测试与高中生成式通知三项独立来源校验。
- 代码提交 `eb802fad5ce7c16c9288b71038ed4f7a5e3a382b` 的 Actions [#53224862026](https://github.com/houjibo/knowledge-visual/actions/runs/53224862026) 七项作业全部成功，含公开部署与 147 项资源标记核验。公开 manifest revision 与提交一致，`site_files_modified` 为 `false`。
- 公开页面、训练控制器、模型和共享进度脚本 SHA-256 与提交一致。页面 `a4edd44456d575dea8d9cdaedb0e91a0b15f382b40bb89bbf72c9753ba8cc98a`，控制器 `83c2759b8533dd640c1c3764ee0788beb32506a78995ab5b6406f5ee78f24474`，模型 `f5d9817d18303b80f03ba10ec2292d9458493cbc23414143ba1c64963326bf9b`，共享进度脚本 `47c513e8288190a4058eb4155118b0de438dae8fd5c45a207b2b04c47a620307`。
- 公网专项桌面与移动共 8 项通过、8 项按测试配置跳过。跳过项是存储故障注入、文件直开、本地子路径故障检查及外部请求拦截等本机条件测试。
- OpenSpec 规格已合并到基线并归档。归档文档提交 `2d823a9f` 的 Actions [#53227832804](https://github.com/houjibo/knowledge-visual/actions/runs/53227832804) 七项作业全部成功，公开 revision 与归档提交一致，`site_files_modified` 为 `false`。147 项资源核验与已发布页面浏览器检查通过。本机再次运行 Python 直连时受 TLS 握手/读取超时影响，远端正式发布核验已通过。
- 真实数据、学习迁移、真实设备和完整屏幕阅读器听读没有测试。

## 验收边界

页面仍只是单特征、有限整数阈值和合成数据的教学示例。任务阅读顺序的调整不代表模型性能提高或学习效果已经得到证明。
