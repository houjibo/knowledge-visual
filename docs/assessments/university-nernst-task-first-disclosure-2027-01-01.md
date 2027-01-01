# 大学能斯特预测任务优先与说明按需展开

核查日期为 2027-01-01。改动针对[大学电化学页](../../chemistry/uni/electrochem.html)的能斯特预测入口。四种浓度情境、答案模型、反馈、页面进度键和课程完成规则保持不变。

## 交互调整

- 首态先呈现预测任务、锌铜反应、25 °C 理想溶液假设、标准电势、Q 与 E 关系，以及情境选择和填写控件。
- 活度约定、自由能关系、模型边界与 MIT 参考链接收入默认关闭的“查看计算约定与参考资料”。
- 学习模式的方程和四张电极、能斯特与法拉第解释卡收入默认关闭的“查看方程与电极原理”。浓度、温度滑杆与动态读数留在折叠区外。
- 两个原生摘要保留浏览器自带的键盘开合；摘要触控高度至少 44px。折叠说明不会禁用预测控件或重置情境。

## 320px 首态测量

采用第九十八轮相同的本地 Chromium、zh-CN、320×800 CSS 像素、加载后两帧、未交互测量口径。首态字符包括导航和控件文字，最长项为可见 p/li 去空白后的最大码点数。截图已实际查看。

| 指标 | 第九十八轮改前 | 本轮改后 | 变化 |
|---|---:|---:|---:|
| 首态可见字符 | 887 | 512 | 减少 42.3% |
| 最长可见段落或列表项 | 101 | 73 | 减少 27.7% |
| 页面总高度 | 2,791px | 2,072px | 减少 719px |
| 根级横向溢出 | 0px | 0px | 无 |

测量包括首屏以下内容，不等同于必读字数或学习时间。截图可查看[320px 初态](../plans/interaction-redesign/images/university-nernst-task-first-320-2027-01-01.png)、[1280px 初态](../plans/interaction-redesign/images/university-nernst-task-first-1280-2027-01-01.png)和[320px 两项说明展开](../plans/interaction-redesign/images/university-nernst-task-first-details-320-2027-01-01.png)。

## 当前验证

- 能斯特专项桌面/移动共 8 项通过，覆盖四种浓度情境、模型缺失回退、文件直开与发布子路径、来源和原理按需展开、摘要 Enter/Space 开合、44px 触控高度及展开后继续预测。
- `node tests/nernst-prediction-model.test.js` 检查 16 组浓度组合和来源示例通过。
- `python3 scripts/check_nernst_prediction.py` 验证 MIT 来源记录、项目边界和资源指纹通过。
- `npm run check:browser-projects` 覆盖桌面 2916 项、移动 2916 项，共 5832 项，指纹为 `31193bdea174d7c8fa9659670a77d19ca9568716f7159d61a1164044ee7a357e`。
- 仓库全量 `npm run check` 通过，覆盖静态检查、桌面/移动主矩阵、整站加载冒烟和五组发布浏览器测试。Playwright 最后运行状态为 passed，失败项为零。
- GitHub Actions [#1077](https://github.com/houjibo/knowledge-visual/actions/runs/53115447213) 的七个作业全部成功，公开 manifest revision 为 `2bcfe92dd27c5aa999b4dbab499289281ae912f1`，`site_files_modified=false`。
- `python3 scripts/verify_published_site.py --base-url https://houjibo.github.io/knowledge-visual/ --expected-revision 2bcfe92dd27c5aa999b4dbab499289281ae912f1` 核验 147 项公开资源通过。
- 公网能斯特桌面/移动专项 4 项通过、4 项按配置跳过。目标 HTML、模型、交互控制器和 CSS 均与提交逐字节一致，SHA-256 分别为 `01c3d5d5c3cba80a84cc0a1dda1bfbff4a43167b997508e3a963353868e85929`、`2b3d35c4ef62006e977c5e494c11662b3862ce3f854175f6bb1fab13551d1ad8`、`e1c9b61a4a6db3f2e48756839c59f607059e7cf6e597bd31b016785cf98ef8a6`、`458dd54fa5edbe4061ac171d871ebcc9a4b908266dc4d98eb98b43bc603a1f9e`。

## 范围与限制

本轮复测能斯特单页。其余 395 个主题沿用第九十八轮同环境扫描数据，没有生成新的全站扫描快照。浏览器自动化不代表真实手机、完整屏幕阅读器听读或学习者试用结果。
