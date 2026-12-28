# 初中简单机械杠杆正式接入记录

日期为 2026-12-22。实现范围限于 `physics/middle/simple-machines.html` 的杠杆模式和配套回归，保留原页面地址、其他四种模式、原练习与进度键。

## 交付

- 先预测下沉方向，再调节左侧力臂，最后在新条件中选择位置和依据。错误后可以订正，完成页保留首答位置和依据。
- 自由探索与闯关互不改写对方状态。自由实验保留力、支点和两侧力臂的连续控制、精确力矩、三种平衡集星和重置。
- 自由实验默认左侧 50 N × 2.0 m、右侧 100 N × 1.0 m。调节支点时固定两侧力臂之和，滑块动态限定在两臂各自仍可达的 0.1 m 左臂位置。没有可移动位置时会禁用滑块并提示先改臂长。
- 互动和集星不写课程完成记录。旧练习仍按现有条件统计首次答案。存储拒写时明确显示未保存，并提供重试。
- 新增 SVG 直接拖动、刻度点击、键盘方向键、焦点保持和窄屏布局。资源缺失时保留题目单位、静态原理和返回首页链接。
- 杠杆改动位于原页唯一可逆标记块中。去掉新增块后旧页面字节摘要仍为 `c76ded7e6e42fbc32b75547522131b147b5491e21871e800c91609ad558830be`。历史课程来源检查没有因页面接入而重签。

## 校验

| 范围 | 结果 |
|---|---|
| 数值模型 | 54,756 组离散力臂与力值组合，验证力矩、转向、边界、支点重分配、0.1 m 输入和小数差值。 |
| 浏览器专项 | 22 项，桌面和移动 Chromium 各运行一遍。覆盖闯关订正、方向键焦点、触摸拖动及取消、竖向滚动、五个连续参数与可达支点边界、`15 × 0.7` 对 `10 × 1` 连续两次移动支点后的双臂和图示同步、极值力值与力臂、集星去重及模式隔离、四个原模式和原练习、拒写存储、本地 `file://` 打开、模型缺失回退、减少动态偏好、桌面缩放等效窄视口和移动端 2 倍页面缩放。 |
| 历史边界 | 还原脚本验证三个新增块各有且仅有一组标记，重建结果与历史页摘要一致。 |
| 小屏 | 320 × 640 首屏包含三种预测选择，无根页面水平滚动；390 × 844 运行触摸用例。 |
| 生产登记 | 模型、静态检查、浏览器清单、发布浏览器组和交互证据索引均已登记。 |
| 全仓库 | `npm run check` 通过。最终文件上的 `npm run check:static`、杠杆专项桌面与移动各 9 项、浏览器项目覆盖、OpenSpec、页面清单、交互覆盖与风险索引、主题目录和 Markdown 本地链接检查均通过。浏览器项目共收集 4,842 项。 |

## 浏览器实拍

![320 × 640 首屏，三种预测选择均可见](../plans/interaction-redesign/images/site-guided-320x640.png)

![390 × 844 保存暂时失败后，屏内可见状态提示与重试操作](../plans/interaction-redesign/images/site-save-retry-390x844.png)

![1280 × 900 调平挑战](../plans/interaction-redesign/images/site-balance-1280x900.png)

![1280 × 900 自由实验](../plans/interaction-redesign/images/site-free-1280x900.png)

## 边界与后续判断

- 触摸用例通过 Chromium 移动模拟上下文与 DevTools 输入事件，不等同于真实手机实测。
- Playwright WebKit 27.2 对本地与公开杠杆页均通过 24 项断言，覆盖 320、390、640 和 1280px 视口、触摸模拟和减少动态偏好。此结果不等同于原生 Safari 或真实 iPhone 验证。
- 原生 Safari、Firefox 和屏幕阅读器人工验证尚未进行。
- 尚未进行学生或教师试用。当前结果只证明自动化覆盖的操作、计算与保存边界。暂不扩展到其他页面，待真实试用后决定。
- 杆的倾角是方向提示，课程不把它当作动态力学的数值模拟。

首轮本地记录包含桌面 10 项和移动 10 项专项回归、54,756 组模型组合，以及 497 项 OpenSpec 严格校验。全量 `npm run check` 通过，随后又补跑静态检查和杠杆专项测试。该轮记录尚未部署或推送，后续发布核验见下文。

## 后续公开部署核验

上述结果记录于首轮本地交付当时。杠杆切片随后随 `7a6c93e46bfcda71b4c43640d49df563a03fd0b9` 部署。GitHub Actions [#51017100202](https://github.com/houjibo/knowledge-visual/actions/runs/51017100202) 的公开版本核验已通过，并确认公开修订与提交一致。

在包含后续页面更新的主线提交 [`99834519`](https://github.com/houjibo/knowledge-visual/commit/998345191a2be7b04b778e0c5acbbe1318a337b0) 上复核时，[Actions #51058010720](https://github.com/houjibo/knowledge-visual/actions/runs/51058010720) 全部成功，公开 revision 匹配，`site_files_modified` 为 `false`。正式页及 3 个杠杆资源与本地文件逐字节一致；公开桌面和移动 Chromium 模拟浏览器在 320px、390px 共通过 14 项断言。另用 Playwright WebKit 27.2 对公开页在 320、390、640 和 1280px 运行 24 项断言，全部通过。

随后含逐格键盘与失衡反馈断言的主线提交 [`91de8485`](https://github.com/houjibo/knowledge-visual/commit/91de84852e6d0722cf3bc58b83fcc69f35b671da) 由 [Actions #51213175914](https://github.com/houjibo/knowledge-visual/actions/runs/51213175914) 完成桌面、移动全量交互回归，发布构建、部署与公开版本验收均成功，`site_files_modified=false`。该提交相对 `99834519` 未修改任何站点文件。真实手机、原生 Safari、Firefox、屏幕阅读器和真实师生试用仍未进行。

## 2026-12-27 当前主线复核

用户提供的 GPT 6 Luna 交接包要求先完成初中简单机械杠杆切片。当前主线已归档该变更，且工作树与 `origin/main` 同在提交 [`8d064be5`](https://github.com/houjibo/knowledge-visual/commit/8d064be55850d31f19dcb96db704abce0da47ddb)。本次再次运行 `node tests/lever-model.test.js`，54,756 组力、力臂和差值检查通过；`tests/browser/middle-lever-learning.spec.js` 桌面/移动共 22 项通过。

[Actions #955](https://github.com/houjibo/knowledge-visual/actions/runs/52001877888) 对当前提交运行的七个 job 全部成功。公开 `release-version.json` revision 为 `8d064be55850d31f19dcb96db704abce0da47ddb`，`site_files_modified` 为 `false`。杠杆正式页面返回 HTTP 200、42,749 字节，SHA-256 `c4d1a372926126c1deb22985739dd8ec952a507443958cca34af19cff11195e1`；模型、控制器、样式三个资源也均返回 HTTP 200，且公开字节与本地完全一致。

## 2026-12-28 交接包复核

GPT 6 Luna ZIP 的 L0–L4 杠杆切片已在主线祖先提交 `02e4e57c` 完成，当前工作树保留正式页面、独立模型与控制器、测试、历史边界守卫和归档 OpenSpec。交接包要求的范围没有移入其它页面。

本轮再次运行 `node tests/lever-model.test.js` 和 `python3 tests/lever_learning_history_test.py`，54,756 组模型组合和历史字节重建检查通过。杠杆专项与初中物理旧模式键盘专项共 28 项桌面/移动测试通过，其中杠杆专项 22 项。专项覆盖连续参数、0.5 N·m 差值、闯关订正、保存拒写、自由玩集星、重置隔离、四个旧模式、离线入口、资源缺失回退、触摸取消和页面竖向滚动。

随后主线提交 [`bbd99425`](https://github.com/houjibo/knowledge-visual/commit/bbd9942523b526335e9ca2d3aa35be34fea6a8c7) 的 [Actions #993](https://github.com/houjibo/knowledge-visual/actions/runs/52272496756) 七个作业成功。公开 revision 为 `bbd9942523b526335e9ca2d3aa35be34fea6a8c7`。杠杆页面与模型、控制器、样式资源均返回 HTTP 200，页面 42,749 字节，四个文件都与当前本地 SHA-256 完全一致。

真实手机、原生 Safari、Firefox、屏幕阅读器人工操作和师生试用仍未进行。推广到其它页面继续等待这些实际使用反馈。


## 2026-12-28 保存重试补充复核

交接包第二阶段逐项复核时发现，旧练习拒写提示虽出现“重试保存”按钮，点击后仍一直显示未保存。原因是杠杆控制器通过 `window.PageProgress` 查找公共接口，而 `common.js` 实际以顶层词法绑定声明 `PageProgress`。新增桌面/移动浏览器回归先在修复前复现两端失败，再将重试改为调用页面可访问的公共绑定。

补充测试临时拒绝第一次写入，确认页面明确显示未保存且 localStorage 中无记录，持续拒写时保留重试入口。恢复存储后使用键盘激活重试，再直接检查原进度键实际包含 `simple-machines`。状态使用 live region 播报，提示和重试按钮滚动到视口中。按钮在桌面和移动均至少 44 × 44 像素，并有焦点样式。杠杆专项更新为桌面/移动共 24 项。拒写用例不再以 `PageProgress.isDone()` 作为持久化凭据。

此次只修改杠杆控制器、专项测试与对应证据，不改计分门槛、历史页面基线或学科进度结构。完整发布验证和归档状态以本次主线 Actions 结果为准。真实设备、屏幕阅读器与师生试用仍待人工验证。


## 2026-12-28 旧练习键盘作答补充复核

交接包要求复核原练习键盘路径。静态检查发现四题选项虽声明 `role=radio` 且支持方向键，却缺少 Space 和 Enter 激活。新增的桌面/移动回归在等待模式面板显现后，先用 Space 提交第一题答案，再用方向键订正，接着用 Enter 提交第二题。修复前两端都确认未选中且无反馈，修复后选中状态和答案反馈同步，未达到原门槛时 localStorage 仍为空。

控制器将 Space、Spacebar 和 Enter 接到原选项点击路径，因此题目、首次答题计分和完成条件保持不变。杠杆专项更新为桌面/移动共 26 项。真实键盘设备、读屏听读和师生试用仍待人工验证。
