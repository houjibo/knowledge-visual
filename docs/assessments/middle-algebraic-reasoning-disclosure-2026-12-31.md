# 初中代数推理实验室平方面积挑战按需展开

## 改动范围

四位数和各位数字和的整除推理保持首态可用。末位为 5 的平方面积实验收进原生折叠挑战，摘要说明平方和四块面积，页头链接直达摘要。Enter 与 Space 可开合。两条数学模型、四类独立完成规则和本机进度键保持不变。

## 首态复核

| 320px 指标 | 改动前 | 本轮首态 | 变化 |
| --- | ---: | ---: | ---: |
| 可见字符 | 1,015 | 645 | 减少 36.5% |
| 最长可见段落或列表项 | 39 字 | 39 字 | 保持 |
| 页面高度 | 4,543px | 2,738px | 减少 39.7% |
| 根级宽度 | 320px | 320px | 无横向溢出 |

桌面首态为 645 个可见字符、最长段 39 字、1,885px 高。完整页面截图已查看。

- [1280px 桌面首态](evidence/algebraic-reasoning-disclosure-1280.png)，SHA-256 `fdcced8da70d84453c71258a48093feda5dda57976a1187363e44e5dfa4c00c3`
- [320px 窄屏首态](evidence/algebraic-reasoning-disclosure-320.png)，SHA-256 `e8dca91dc46a9d93dbb48fd59ab8be3a1714642a25d2af01c11295be11e7397b`

## 自动化验证

- 新 disclosure 回归在原页面先失败于缺少入口摘要，折叠后与既有专项合计 14 项桌面/移动浏览器测试通过，包含开合不写入本地进度的断言。
- 新专项核对第一条推理仍可用、平方挑战默认收起、页头锚点定位、Enter/Space 开合、进度显示不变和 320px 根级无溢出。
- 既有专项继续核对两条推理步骤、错误订正、面积图比例、四类完成条件、示例不计、存储失败重试、目录徽章和文件直开。
- `node tests/algebraic-reasoning-model.test.js` 通过，覆盖 9,009 个数值案例及错误反馈。
- `CI=1 npm run check` 通过。主浏览器矩阵 5,778 项通过、16 项按配置跳过，页面烟测 430 项通过，发布浏览器测试 2,005 项通过。
- `npm run check:static` 与浏览器项目收集检查通过。

## 全站扫描

全站扫描 396 个主题，基于提交 `466c4f9fe7d1fa76e6ca1eb8c3713a85deb79259` 的本地发布包，`site_files_modified=false`。根级横向溢出和未标记自制控件均为零。字符数 p50/p75/p90/max 为 289/487/694/992；最长段为 27/58/79/148；页面高度为 1,522/2,049/2,775/4,608px。

目标页 320px 首态为 645 个可见字符、最长段 39 字、页面高 2,738px，根宽与视口同为 320px。队列从 C48/D63/E285 调整为 C47/D63/E286，目标页转入 E 类第 133 位。详情见[第九十三轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-31-round93.json)和[队列快照](../plans/interaction-redesign/checks/queue-2026-12-31-round93.csv)。

## 发布状态与未测边界

实现提交 `466c4f9fe7d1fa76e6ca1eb8c3713a85deb79259` 已推送。GitHub Actions [#1059](https://github.com/houjibo/knowledge-visual/actions/runs/52888951070) 七项作业全部成功。公开清单 revision 为 `466c4f9fe7d1fa76e6ca1eb8c3713a85deb79259`，`site_files_modified=false`。页面、`assets/common.js` 和 `assets/algebraic-reasoning-model.js` 的公开字节分别与本地 SHA-256 一致，值为 `bf6e075a51afe4a9e5dfef171f656a1b84dea9f44743eee659e6cb18166cb672`、`287470ced1cfa15d04dc2cfffadecee080e40c631b10adc13c9b6321933f7af3` 和 `b9926481dc78ac8bb2ed492c2df968c7f04da64552a9365e8f02184c40446306`。公网专项桌面、移动各 5 项通过，4 项按发布环境跳过。首次并行移动核对遇到短暂网络重置，单 worker 复跑通过。

有限选择题与面积图只记录本站可观察的局部任务，不证明开放证明能力或学习迁移。真实设备、完整屏幕阅读器听读与学习者试用尚未验收。
