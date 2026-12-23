# GPT 6 Luna 开发交接

## 可直接提交给下一位开发者的任务

> 在 knowledge-visual 仓库中先阅读 AGENTS.md、docs/plans/interaction-redesign/README.md、design.md、audit.md 和 openspec/changes/archive/2026-12-22-pilot-lever-interaction。打开样例玩一局，再复现原初中简单机械页的支点、力矩与焦点问题。
>
> 第一轮只处理 physics/middle/simple-machines.html 的杠杆模式。先写能暴露旧问题的测试，保留旧链接、另外四个模式、学科进度和离线访问。把「选一幅图 → 松手 → 动手调平 → 换条件解释」接到主页面。学生第一屏能直接选图，默认折叠公式和定义。自由玩和闯关互相隔离。保留原有连续调节能力并修正力臂与支点关系，不能只用五格样例替代全部旧功能。
>
> 按下列验收表完成一片，输出修改清单、测试结果、截图、剩余风险和可回退提交。先核对当前分支与授权范围。不要把旧进度、历史证据或未复测页面批量改成通过。暂不推进全站重写。

## 收到的材料

| 文件 | 用途 |
|---|---|
| [入口](README.md) 与 [设计](design.md) | 阅读原则、图示、状态、交互、跨科扩展和试用方法。 |
| [审计](audit.md) 与 [逐页清单](queue.csv) | 396 个主题的分组依据。先定位问题，再看测试登记。 |
| [样例源文件](demo/lever.htm) | 与同目录三个资源一起直接打开。单文件预览由源文件生成。 |
| [扫描数据](checks/scan-results.json) 与 [操作记录](checks/journey-results.json) | 本地发布包逐页首态和原站代表任务实测，含失败情形。 |
| [模型测试](checks/model.cjs) 与 [浏览器专项](checks/demo.cjs) | 独立样例回归。没有修改正式站点或默认 CI。 |

参考版本 `c67d6ad48d012c086c766fb85320abd6d798e8c5`。若接手的是压缩包，根目录的 `play.html` 可直接预览。包中保留仓库相对目录结构，不含全站源码、依赖和 Git 数据。将设计目录及变更目录与已有仓库比对后再合入。仓库里已有这些资料时直接用工作区版本。无需把 `play.html` 放回仓库。

## 第一轮切片

每小步预估不超过两小时，涉及新发现时单独拆分。按依赖顺序推进。

| 步骤 | 修改位置 | 交付与停止条件 |
|---|---|---|
| L0 刻画 | `tests/browser/middle-physics-mode-keyboard-access.spec.js`、新建 `middle-lever-learning.spec.js` | 保留五页签键盘与触摸回归。分别写支点连续输入、力矩差 0.5、保存被拒、完成与重答测试。记录接入前失败。 |
| L1 模型 | `physics/middle/assets/lever-model.js`、`tests/lever-model.test.js` | 先移植样例整数模型，再把连续探索和五格任务分开。用坐标计算力臂，接入独立数值断言。 |
| L2 界面 | 原页的 `renderPanel`、`draw` 与专属 `lever-learning.js/.css` | 只在杠杆模式挂载一个新容器。旧 Canvas 继续服务滑轮、滑轮组、机械效率和原练习。焦点与所有可见结果同步。 |
| L3 接入 | 同页及历史证据守卫 | 原闯关与自由玩按设计运行，另保留原范围的连续探索。旧页签切出后清理捕获和事件，再进入不重复绑定。保留导航、原进度键和已有完成。 |
| L4 回归 | 测试清单、证据、OpenSpec | 逐条验收下表，先跑专项再跑完整检查。记录实际执行与未测范围。发布另按授权及项目工作流处理。 |

### 原页必须保留的行为

- 原地址和目录入口保持 `physics/middle/simple-machines.html`。先查 `physics/middle/assets/common.js`、`nav.js`、`tests/browser/middle-physics-mode-keyboard-access.spec.js`。既有测试会核对 `#panel`、`.tabs button.tab`、`mode` 和 `aria-pressed`。只有杠杆模式显示新实验区，其他模式继续使用原有绘图与面板。
- 原五个滑块不能再各自决定彼此冲突的状态。建议保留「连续探索」折叠区。两端施力点固定在杆上，左臂和右臂用 0.1 m 整数刻度，支点比例由左臂除以两臂和得到。改一个臂长时固定另一臂，重算总长、支点和图。移动支点时固定当前总长，按最近可用刻度重新分配两臂。显示实际落点，不允许图动而数值不动。
- 旧力值为 10–200 N，步长 5 N。臂长 0.5–3 m。旧支点允许比例 0.20–0.80，与两臂独立极值并非总能同时满足。建议改为显示实际可达比例，支点滑块内部直接使用左臂刻度 `max(5, total−30)…min(30, total−5)`。只有一格可选时解释如何先改总长。给现有比例范围内的常用位置留等效操作，注明范围变化。禁止用任意容差把非零差判平。连续探索默认 50 N × 2 m 对 100 N × 1 m，图中左臂为右臂两倍。
- 样例中的教学挑战、自由集星不写原页完成。既有练习四题按每题首次答案统计，三题正确才达到现有条件。保留旧记录。写入失败时显示「本次已达标，未保存」，另提供重试。不能以只存在内存中的 isDone 值证明已持久化。若需修改共享进度，另拆变更并回归全部引用页。
- 避免直接复制演示的全局选择器、SVG ID 和全局变量。用容器前缀和实例内查询。可设计 `mountLever(root, options) → { snapshot, destroy }`。仅允许局部输出会话快照。文本使用安全 DOM 写入，禁止把任意学生输入插值进 HTML。

### 版本与证据风险

`scripts/check_physics_measurement_evidence.py` 的 `historical_digest` 会核对 20 个初中主题文件。原文件摘要在 `docs/assessments/middle-physics-measurement-material-evidence-2026-12-12.json`。不要直接刷新历史指纹或跳过该页。

首选把新增资源、挂载区和旧模式的最少分派语句放在唯一、可逆的边界标记内。参考 `scripts/liquid_density_history.py`，精确移除新块后应能重建基线字节，另记录当前资源指纹。若必须改旧代码，保留独立的旧版证据与新旧映射，补重复标记、标记外篡改和资源遗漏的拒错测试。入库前核对基线是否已有后续变更。

## 验收用例

| 编号 | 操作 | 期望 |
|---|---|---|
| 01 | 新会话，进自由玩再返回 | 初始两组数值独立，预测区尚未揭晓，公式隐藏。 |
| 02 | 猜右端下沉 | 看到左端下沉、原猜测、两侧读数。展开比较条应为 4 比 3。 |
| 03 | 拖至第 3 格，再点第 2 格 | 先平衡再右端下沉。继续按钮先开后关，反馈只描述当前局面。 |
| 04 | 用方向键从 4 调至 3，再调至 2 | 每次只变一格。焦点留在可继续操作的位置。 |
| 05 | 第三步选对位置但选错依据 | 给依据提示。再次点原选项不能刷提交次数，订正后保留首答。 |
| 06 | 从手机横拖，滑过平衡后取消，再从图上竖向滚动 | 取消回原位，不得星。页面仍可竖向滚动，点格与按钮可完成。 |
| 07 | 自由玩获得一个组合，移开再移回，再造两组 | 星数依次为 1、1、3。实验重置不清闯关，闯关重开不清自由玩。 |
| 08 | 用极端力和距离、缩放、减少动态、键盘操作 | 不越界、不遮挡、无颜色单一提示。减少动态仍有即时反馈。 |
| 09 | 连续探索中 15 × 0.7 对 10 × 1，连续两次按右键调支点 | 前者左端下沉，后者焦点保留、每次有效改动同步图与两臂。 |
| 10 | 切换全部原模式，返回杠杆，重做原练习，模拟拒写 | 其他四模式可用，监听不重复，原记录可读，未落盘不宣称保存。 |
| 11 | 双击文件、部署子路径、阻断脚本 | 前两者可完成关键任务。缺资源时留下题意、单位、静态说明和返回路径。 |
| 12 | 检查 320 × 640、390 × 844、1280 × 800 与真实手机 | 初次题目和三个选择易找到，操作后反馈可见，根页面无水平滚动。记录浏览器与未测情境。 |

表内包含待集成的生产要求。当前自动化覆盖以 [demo.cjs](checks/demo.cjs) 真实断言为准，尤其 09、10 的原站失败仍待修复。

## 复跑命令

在已安装仓库开发依赖与 Chromium 的项目根目录运行。缺依赖时使用仓库既有的 `npm ci` 和 `npx playwright install chromium`。模型、扫描和浏览器均无需生产服务。

```sh
D=docs/plans/interaction-redesign
node "$D/checks/model.cjs"
node "$D/checks/demo.cjs"
python3 "$D/checks/baseline.py" --paths
node "$D/checks/journeys.cjs" > /tmp/kv-journeys-new.json
node "$D/checks/scan.cjs" --output /tmp/kv-scan-new.json
python3 "$D/checks/queue.py" /tmp/kv-scan-new.json > /tmp/kv-queue-new.csv
openspec validate --all --strict
npm run check:static
```

扫描输出路径须为新文件。需要截图时在样例测试前设置 `KV_SHOTS` 为独立目录。路径探针记录观察值，旧选择器改动后按新布局同步探针。探针退出码 0 只说明观察完成。

正式页面改动另执行以下步骤。

1. 在 `package.json` 的 `check:static`、`test:browser` 注册模型和浏览器用例。按现有格式更新 `scripts/release-browser-groups.json` 及 `docs/assessments/interaction-evidence.json`。先将新站点文件纳入 Git 跟踪，构建只读取已跟踪的站点文件。
2. 重新生成清单和交互索引。标题和目录变化时同时维护主题目录和深链。
3. 运行下列验证，失败保留可复现情境并修复。回退时只撤回本次接入和对应证据，保留学习者已有记录。

```sh
python3 scripts/inventory_pages.py --output docs/assessments/page-inventory.json
python3 scripts/interaction_coverage.py --output docs/assessments/interaction-coverage.md
python3 scripts/interaction_risks.py --output docs/assessments/interaction-risks.md
npm run check:browser-projects
npm run check
```

`check:browser-projects` 只核对收集。第一轮主站接入已完成，部署后还需核实际版本、资源与公开操作。

## 重新生成离线交接包

在仓库根目录执行，目的目录选择仓库外的新路径。原型以文档附件 `.htm` 保存。仓库清单脚本会枚举所有子目录的 `*.html`，预览副本不要放进仓库。构建过程不引入运行依赖。

```sh
D=docs/plans/interaction-redesign
DEST="$(mktemp -d)/luna"
python3 "$D/checks/package.py" "$DEST"
node "$D/checks/demo.cjs" "$DEST/play.html"
```

输出为 `play.html` 和 `knowledge-visual-luna.zip`。交接时将压缩包与当前仓库版本一起提供给开发者。包内 `START.md` 是入口。

## 第一轮正式接入完成记录

2026-12-22 已完成 L0–L4 的工程接入。正式页面使用独立的 `lever-model.js`、`lever-learning.js` 和 `lever-learning.css`，新增行为已接入 `test:browser`、`check:static`、发布浏览器组及交互证据索引。详见[接入记录](../../assessments/middle-lever-learning-2026-12-22.md)。

新增专项覆盖 22 个桌面和移动 Chromium 浏览器用例，包括原模式和原练习、首次答案、方向键焦点、直接拖动、取消恢复、竖向滚动、连续输入与支点可达边界、`15 × 0.7` 对 `10 × 1` 连续两次移动支点后的双臂和图示同步、极值力值与力臂、集星去重和模式隔离、0.5 N·m 差值、拒写存储、本地文件访问、资源缺失回退、减少动态偏好、桌面缩放等效窄视口和移动端 2 倍页面缩放。另有 Playwright WebKit 27.2 本地与公网多视口烟测。原页面标记块可移除并重建基线摘要。全仓库验证和回退提交在接入记录末尾登记。

Playwright WebKit 27.2 已在本地和公开杠杆页通过 24 项多视口断言。尚未在真实手机、原生 Safari、Firefox、屏幕阅读器或真实学习者中试用。该工程片先停在一页，暂不推广到其他学科。公开构建版本与资源路径已核验。
