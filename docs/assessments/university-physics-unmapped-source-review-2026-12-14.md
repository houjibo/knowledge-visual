# MIT 8.01SC 未映射课次来源复核与 M28 增量

本次接续[第一轮有限映射](university-physics-mechanics-course-mapping-2026-12-14.md)，逐项复查其 12 个 `unmapped` 课程入口，并检索相关大学物理页面。目标是区分材料层级、确认可做的小步，不把单校课程外推成全国要求。

## 来源复核范围

[MIT 8.01SC Fall 2016 大纲](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/syllabus/)列出 37 个课次。12 个课次的 OCW 页面可核课程标题与入口，但页面所嵌视频未提供可读逐字稿；本次没有逐帧观看完整视频或复核习题。逐项检查了对应教师教材中的有限章节与节段，见下表。因此本次不是 12 节完整课程审阅。

| 课次 | 课程单元 | 复核的教材材料 | 对所选大学物理页的结论 |
| ---: | --- | --- | --- |
| 6 | 接触力 | [第 8 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter8.pdf)：法向力、静/动摩擦、绳与连续系统 | 力学基础页与刚体页仍无直接接触受力任务，保持 `unmapped` |
| 12 | 滑轮约束 | [第 8 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter8.pdf)：绳长约束与滑轮关系 | 所选页无绳长约束及联立运动量任务，保持 `unmapped` |
| 13 | 有质量绳 | [第 8 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter8.pdf)：悬垂绳、分布受力与张力变化 | 所选页无有质量绳模型，保持 `unmapped` |
| 14 | 阻力 | [第 8 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter8.pdf)：阻力及速度关系 | 所选页无平动阻力任务，保持 `unmapped` |
| 17 | 质心运动 | [第 10 章 §10.5–10.6](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter10.pdf)：质心定义与运动 | 所选页无质心位置/速度的直接任务，保持 `unmapped` |
| 19 | 连续质量交换 | [第 12 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter12.pdf)：连续质量转移与火箭推进 | 所选页无变质量系统任务，保持 `unmapped` |
| 21 | 多维动能与功 | [第 13 章 §13.8、13.9、13.11](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter13.pdf)：点积、路径积分与多维功—能 | 所选页无二维/三维做功或路径积分任务，保持 `unmapped` |
| 25 | 势能图 | [第 14 章 §14.6](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter14.pdf)：势能图、力与转折点 | 所选页无曲线读图和转折点预测任务，保持 `unmapped` |
| 32 | 质点角动量 | [第 19 章 §19.2](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter19.pdf)：`L = r × p`、力臂、方向及匀速质点示例 | 原刚体页只有 `L = Iω`，没有质点任务；选为 M28 小步，新增二维有符号路径偏移模型，状态改为 `partial` |
| 35 | 滚动运动学 | [第 20 章 §20.2](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter20.pdf)：纯滚动 `Vcm = Rω` | 所选页没有无滑动约束或滚动体运动学任务，保持 `unmapped` |
| 36 | 滚动动力学 | [第 21 章滚下斜面的圆柱示例](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter21.pdf)：平动/转动方程、能量及静摩擦 | 所选页没有滚动受力与加速度任务，保持 `unmapped` |
| 37 | 滚动动能与角动量 | [第 20 章 §20.3–20.5](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter20.pdf)及[第 21 章圆柱示例](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter21.pdf)：系统角动量、平动/转动动能和滚动例题 | 所选页无联合分析任务，保持 `unmapped` |

## 页面范围判断与选项

所选大学页仍是 `physics/uni/mechanics.html` 和 `physics/uni/02-rigid-body.html`。有限站内检索发现：接触力及基础滑轮内容在高中/初中页有局部材料（`physics/high/interactions.html`、`physics/high/newton-laws.html`、`physics/middle/force.html`、`physics/middle/simple-machines.html`），但这些不是本映射所定义的大学课程直接证据，不能据此把 6、12 等条目标成大学 `partial`。候选大学页中的量子角动量 `L=nℏ`、阻尼和磁场叉积只构成邻近主题，不等于经典质点角动量任务；原刚体页的 `L=Iω` 也不能替代 `r×p`。这不是全站逐页审计。

第 32 课最适合作为本轮小步：教材给出明确公式和右手定则，而现页仅呈现刚体角动量。新增任务限定在二维、固定观察点、无外力和水平匀速直线运动；学习者可变更带符号垂距 `b`，观察 `Lz=-bmv` 的符号，并验证沿同一轨迹改变 `x` 不改变角动量。它不覆盖一般三维、受力下的角动量变化或整章内容。

本次更新后，37 个课次在所选大学页中的有限状态为 **26 partial、11 unmapped、0 verified**；仍不设置缺失状态，不计算课程覆盖率、学段覆盖率或学习者达成率。其他 11 个未映射课次进入后续队列；电磁、热学、近代物理和中国高校培养方案仍需另建代表来源。

## 本地验证与交付记录

- 新模型覆盖正/负/零偏移、静止、沿路径不变、比例关系、无效输入和有限输出边界。
- 浏览器回归覆盖数值和 SVG 同步、偏移反号、零值、键盘预测与重试、旧标签返回，以及 320、390、768、1280 像素布局。
- 实现来源版本 `5397c8b8dccdabf08379247946bb651dd05e54da`；`npm run check` 完成，包含静态门禁、浏览器项目覆盖、桌面/移动全量浏览器回归、全站冒烟和发布专项；退出状态通过。
- 专项复核：模型 Node 测试通过，新增浏览器用例桌面/移动 6/6 通过；来源守卫 8 项通过，`openspec validate --all --strict` 为 425 项通过。页面库存和发布资源构建检查通过。
- 主线提交 `b4e4bc4ac0740c0b165ab0b155316f03876db8aa` 的 [Actions run #773](https://github.com/houjibo/knowledge-visual/actions/runs/49229777683) 中 core checks、桌面/移动浏览器、checks、发布构建、Pages 部署和部署后验证全部成功；全量浏览器结果为桌面 2146 通过/2 跳过、移动 2135 通过/13 跳过。
- 公网发布清单返回 revision `b4e4bc4ac0740c0b165ab0b155316f03876db8aa`、`site_files_modified:false`。新[活动页](https://houjibo.github.io/knowledge-visual/physics/uni/02-rigid-body.html)与[模型脚本](https://houjibo.github.io/knowledge-visual/physics/uni/assets/point-particle-angular-momentum-model.js)均返回 HTTP 200，字节与本地相同；页面 SHA-256 为 `0960ff7647bbd5830e77069d886f19517b81cb4c15c2ba3329864ce166fdae53`，模型 SHA-256 为 `a242d5d748f59bcac48266bf61818f7aa706ebf280745f640f0f332ea780e22a`。
- 使用同一浏览器规格直接访问公网，桌面和移动各 3 项、共 6/6 通过。OpenSpec 变更在这些交付证据确认后归档；来源映射仍为 26 partial、11 unmapped，不提升课程覆盖或达成状态。
