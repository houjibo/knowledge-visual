# 初中透镜页互动控件与按需说明复核

## 改动

为四个主题入口增加语义页签和键盘循环导航。光线追踪、透镜类型对比以及照相机、投影仪、放大镜三类应用先呈现短预测任务，长说明放在默认收起的原生折叠区。模式选项和测验答案使用原生按钮。

物距、物高和焦距三个滑杆获得关联标签与当前读数。面板重绘后保留滑杆焦点。Canvas 文字替代随当前主题、成像摘要和参数变化。切换主题后保留测验题目和答案反馈，只按不同题目累计正确答案，仍使用四题完成门槛。离开闯关会停止循环动画，减少动态偏好下保留静态图示。

为避免改变历史课程审阅基线，页面只添加两组标记内的 CSS/JS 资源引用。历史检查器移除这两组边界后，逐字节重建原审阅页面，并用拒错测试阻止标记外改动和边界损坏。

## 文字与布局测量

在 Chromium `158.0.8127.18` 的本地发布构建中，用 320 × 800 视口扫描初始状态。口径为 `body.innerText` 去除空白后的 Unicode 码点数，包含导航与控件文本，不代表必读量或学习效果。

| 指标 | 改动前 | 改动后 | 变化 |
| --- | ---: | ---: | ---: |
| 初态字符 | 304 | 228 | 减少 76，约 25.0% |
| 页面高度 | 1,341px | 1,156px | 减少 185px，约 13.8% |
| 根级横向溢出 | 0px | 0px | 无变化 |
| 待核自制入口 | 4 | 0 | 四个主题入口已登记语义 |

改前数据来自 `scan-results-2026-12-29.json`，改后来自 `scan-results-2026-12-30.json`。两次均为 320px 扫描。改后专项还在 320px 视口检查页签高度不低于 44px。

## 验证

- `npx playwright test --project=desktop --project=mobile tests/browser/middle-lens-interactive-controls.spec.js --workers=1`：10 项通过，覆盖页签键盘操作、按需说明、控件状态、滑杆焦点、Canvas 名称、测验状态和计分、动画退出、减少动态偏好及窄屏。
- `python3 tests/physics_measurement_evidence_test.py`：16 项通过。`python3 scripts/check_physics_measurement_evidence.py`：课程材料和 20 个已审阅主题检查通过，透镜原页面摘要可复现。
- `node tests/release-browser-groups.test.js`：发布浏览器组登记通过。
- `npm run check:static`：通过。包括课程历史守卫、互动风险/证据索引、目录一致性、Markdown 本地链接及完整静态测试。
- `openspec validate --all --strict`：543 项通过。`npm run check:browser-projects`：桌面/移动各 2,783 项，共 5,566 项收集通过。
- `npm run test:browser`：5,551 项通过，15 项按项目配置跳过。
- `npm run test:browser:smoke`：430 页桌面加载冒烟通过。
- `npm run test:release`：四组发布浏览器回归均执行完成。发布组 1 含 1,895 项，最后一组 4 项全部通过，其他组也正常结束。
- `file://` 直接打开在 320px 与 1280px 的 Chromium 视口均加载两项新资源、完成语义页签和透镜模式切换，无脚本异常。
- [Actions #1010](https://github.com/houjibo/knowledge-visual/actions/runs/52574398717)：桌面、移动、核心检查、发布检查、构建、部署及 `verify-deployment` 全部成功。
- 公开 manifest revision 为 `b73ea2dd94da0be28c8bf057494484318cb7fe78`。公开页面和新增 CSS/JS 均与本地字节一致。桌面 1280px 和 320px 公开浏览器各验证四个语义页签、凸/凹透镜切换和无脚本异常。

## 边界

没有更改物理模型、六道题内容、原有 `lens` 进度键或四题通关门槛。浏览器自动化覆盖桌面和模拟移动视口，不等同真实手机操作。完整屏幕阅读器听读、学习者试用和内容来源复核仍待人工进行。OpenSpec change 已归档为 [`2026-12-30-middle-lens-interactive-controls`](../../openspec/changes/archive/2026-12-30-middle-lens-interactive-controls/proposal.md)，四条行为要求同步到正式规格。归档后再次运行 `npm run check:static` 通过，严格 OpenSpec 543 项通过，Markdown 检查为 3,478 个文件、4,482 条本地链接通过。
