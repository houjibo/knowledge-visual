# 高中指数与对数短任务导航复核

本轮处理高中指数与对数页 `math/high/exponential-log.html`。页面已有数据建模、函数描点、反函数、指数扩展和换底练习，概念模式初始却连续显示多组说明。改动聚焦任务次序与按需阅读，不改计算模型和答案判断。

## 页面变化

- 将“比较倍率和差额”数据建模移到概念模式首段，命名为第一关。简化首段说明并明确数据是教学模拟。
- 将六条运算法则、分数与实数指数练习、换底推导、特殊对数表改为四个原生折叠入口。原有文字、条件和实验仍保留，使用摘要即可键盘展开。
- 四个主模式成为具名页签。左右方向键循环切换，Home/End 到首末项，选择状态与单一 Tab 停靠点同步。点击切换仍可用，回到面板时保留本次文档会话中的输入。
- 为键盘焦点提供清晰轮廓，并在减少动态偏好下停用装饰性切换动画和脉冲。
- `KVExpLog*Model`、练习答案、参数容差与进度语义均未修改。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前复现 | 新增首态和页签专项桌面/移动共 4 项失败，分别确认次级内容没有折叠入口、主模式缺少页签语义和方向键行为。 |
| 指数与对数专项 | 新增专项与 7 组既有相关专项共 72 项桌面/移动场景通过，覆盖短任务展开、键盘导航、状态保留、指数边界、换底、描点和反函数。 |
| 完整检查 | `npm run check` 通过，包含静态检查、浏览器清单覆盖、桌面/移动全量矩阵、430 页加载冒烟和四组发布浏览器回归。 |
| 320px 首态 | 可见字符从 1,637 降到 649，减少 60.4%。最长段落从 103 降到 69，减少 33.0%。页面高度从 7,946px 降到 3,384px，减少 57.4%。 |
| 全站扫描 | 396 个主题，0 个横向溢出。队列 B11、C57、D63、E265。本页从 C 类转入 E 类轮换抽查。 |
| 视觉复核 | 320px 下首个数据挑战可见，摘要可读，展开状态无页面级横向溢出。完整读屏、真实设备和学习者试用未验证。 |

推送提交 `7420b2582e90775a82190748f6401fef19b9beab` 的 [Actions #52614980550](https://github.com/houjibo/knowledge-visual/actions/runs/52614980550) 七个作业全部成功，包含桌面、移动、静态检查、构建、部署和公开验收。公开 `release-version.json` 的 revision 为 `7420b258`，`site_files_modified=false`。指数与对数页面和七个模型/公共依赖文件的 SHA-256 均与提交字节一致。OpenSpec 已归档，归档后严格校验、静态检查、链接检查和差异空白检查通过。

| 公开文件 | SHA-256 |
|---|---|
| `math/high/exponential-log.html` | `9c260a5f195d3464e4817de49941419abc18e239097b82c43d2d585667721520` |
| `math/high/assets/exp-log-base-model.js` | `0d911f69ba23a84dc6f1ded89154da8103a4d48b20eea521bcb778868c064394` |
| `math/high/assets/exp-power-extension-model.js` | `35dea2c11f31371ed508e7e49e8ad4e55ad2212602e2543d66b866b809e5e203` |
| `math/high/assets/log-change-base-model.js` | `7930fc8e5f980814958b1f7383682a8e73d7d75b4cc00a37f160df4cf869bdc8` |
| `math/high/assets/exp-log-plot-model.js` | `0a310abdf24ce2a8363d7bad0b3d184b09df14cf90ebdfe068cc2e2cf49fc58f` |
| `math/high/assets/exponential-rate-model.js` | `61c9be849aa6cba10dfc953ba7db5016d49db2e132ab348cad5f04fcb81b9bec` |
| `math/assets/js/common.js` | `298d43d1358142a82d41f1c40f52ef154cc39de022cc72ed4c56b8a2c15cfbb9` |
| `math/high/assets/nav.js` | `124874240a0f9c811de5a7cc4e6d66edd5147040f1bf62775e08f5d934758cfb` |

本轮扫描及队列快照见[第六十九轮扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round69.json)和[队列](../plans/interaction-redesign/checks/queue-2026-12-30-round69.csv)。
