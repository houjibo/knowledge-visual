# 初中资料共享页的短任务提示与按需说明

## 改动

首屏将说明段落改成“谁先看到新版？”的版本侦探任务，按路线观察每个人手中的版本，再预测并推进一步。完整传播规则放入原生折叠区。模型边界和课程依据仍可按需展开。三种路线、逐步预测、结论判定、错误重做和本机完成记录均保持原有逻辑。

320px 下把页面主标题缩到 24px，避免最后一个字单独换行。原生折叠区可用键盘和触屏展开。

## 文字与布局测量

在同一 Chromium 发布构建中，视口为 320 × 760，页面加载完成后测量 `document.body.innerText.length` 和 `document.documentElement.scrollHeight`。

| 指标 | 改动前 | 改动后 | 变化 |
| --- | ---: | ---: | ---: |
| 首态可见字符 | 954 | 799 | 减少 155，约 16.2% |
| 页面初态高度 | 3,090px | 2,829px | 减少 261px，约 8.4% |

可见字符包括导航、控件和选项，不等于阅读时间或学习效果。改动后 320px 与 390px 均没有页面根级横向溢出。传播规则在默认折叠时不显示，展开后可完整读取。

## 验证

- `node tests/online-collaboration-model.test.js`：5 项通过。同步模型和状态边界未改。
- `npx playwright test --project=desktop --project=mobile tests/browser/middle-online-collaboration.spec.js`：16 项通过，覆盖原有三种路线、错误订正、完成门槛和保存失败重试，并新增 320px/390px 可见文字、标题布局及折叠说明回归。
- `npm run check:static`、`npm run check:browser-projects` 和 `git diff --check` 已通过。覆盖率收集为桌面 2,777、移动 2,777，共 5,554 项。严格 OpenSpec 验证 542 项通过，Markdown 链接检查通过。
- `npm run test:release` 四组全部通过。目标页本地桌面/移动专项 16 项通过。
- 提交 `d444daa445bacd1eae0455af0fe89e989b079668` 已推送。Actions [#52536433292](https://github.com/houjibo/knowledge-visual/actions/runs/52536433292) 的核心、桌面、移动、构建、部署和 `verify-deployment` 全部成功。公开版浏览器回归 10 项通过、6 项因公网环境跳过。
- 公开 `release-version.json` revision 与提交匹配。页面 HTML 和其四个 CSS/JS 依赖均以 SHA-256 与本地逐字节一致。GitHub 上的全站发布校验成功。本机再跑全站 Python 发布校验时遇到三次 TLS 握手超时后停止重试，直接资源哈希与公开浏览器回归已成功。

## 边界

本轮只调整资料共享页面可见文案和小屏标题排版，没有添加真实多人协作，也不改变 CE25 交叉表状态。没有开展真实手机、Safari/Firefox、完整屏幕阅读器和学生试用。文字变少不构成学习成效证据。
