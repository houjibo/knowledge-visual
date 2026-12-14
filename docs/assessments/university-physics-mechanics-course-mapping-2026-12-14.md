# 大学物理经典力学有限材料映射：MIT 8.01SC 第一轮

本轮将 MIT OpenCourseWare [8.01SC Classical Mechanics（Fall 2016）课程大纲](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/syllabus/)中的 12 周、37 个课程单元标题，与本站两个已选页面——[力学基础](../../physics/uni/mechanics.html)和[刚体力学](../../physics/uni/02-rigid-body.html)——逐项建立有限材料索引。MIT 大纲列出课程 1–37；[来源登记](university-physics-source-scope-2026-12-12.md)保留了课程、教材目录、阅读表和国内书目线索。

本文件保留 M27 首轮快照（当时为 25 partial、12 unmapped）。后续 12 项教材节段与候选页复核及第 32 课的 M28 小步见[增量记录](university-physics-unmapped-source-review-2026-12-14.md)；当前 JSON 已更新为 26 partial、11 unmapped。

本表只比较课程单元标题与两页可见材料，不代表已读完 37 个视频、31 章教材或全部习题。向量预习、3 个深入专题、12 份习题、教材附录、其余大学物理页面，以及中国高校培养方案均不在本轮审阅范围。MIT 单课是代表性基础力学来源，不是全国大学共同课程分母。

## 范围和状态

- `partial`：选定页面有该单元的直接可见概念或操作，但课程单元其余范围仍未审；不表示整课覆盖或学习者达成。
- `unmapped`：两页静态审阅中未找到足够直接材料；不表示全站缺失，也不代表其他页面已审。
- 本轮 37 项为 **25 partial、12 unmapped、0 verified**。未使用 `missing`，因为没有完成全站范围审计；课程覆盖率与全国覆盖率均保留为空。

## 逐周结果

| 周 | 课程主题 | partial | unmapped | 单元状态 |
| --- | --- | ---: | ---: | --- |
| 1 | 运动学 | 3 | 0 | 1 一维位置与速度（partial）, 2 一维加速度（partial）, 3 二维运动（partial） |
| 2 | 牛顿定律 | 3 | 1 | 4 牛顿定律（partial）, 5 引力（partial）, 6 接触力（unmapped）, 7 张力与弹簧（partial） |
| 3 | 圆周运动 | 4 | 0 | 8 圆周位置与速度（partial）, 9 匀速圆周（partial）, 10 圆周加速度（partial）, 11 圆周动力学（partial） |
| 4 | 阻力与约束 | 0 | 3 | 12 滑轮约束（unmapped）, 13 有质量绳（unmapped）, 14 阻力（unmapped） |
| 5 | 动量与冲量 | 2 | 1 | 15 动量与冲量（partial）, 16 动量守恒（partial）, 17 质心运动（unmapped） |
| 6 | 连续质量交换 | 1 | 1 | 18 相对速度与反冲（partial）, 19 连续质量交换（unmapped） |
| 7 | 动能与功 | 2 | 1 | 20 一维动能与功（partial）, 21 多维动能与功（unmapped）, 22 保守与非保守力（partial） |
| 8 | 势能与机械能 | 2 | 1 | 23 势能（partial）, 24 机械能守恒（partial）, 25 势能图（unmapped） |
| 9 | 碰撞 | 2 | 0 | 26 碰撞类型（partial）, 27 弹性碰撞（partial） |
| 10 | 转动 | 4 | 0 | 28 刚体运动（partial）, 29 转动惯量（partial）, 30 力矩（partial）, 31 转动动力学（partial） |
| 11 | 角动量 | 2 | 1 | 32 质点角动量（unmapped）, 33 刚体角动量（partial）, 34 角冲量（partial） |
| 12 | 滚动 | 0 | 3 | 35 滚动运动学（unmapped）, 36 滚动动力学（unmapped）, 37 滚动动能与角动量（unmapped） |

## 优先差距与后续安排

本轮 12 个未映射单元集中在接触力（6）、约束/有质量绳/阻力（12–14）、质心与连续变质量（17、19）、多维功（21）、势能图（25）、质点角动量（32）和滚动运动（35–37）。弹性/碰撞、弹簧、重力、旋转等已记 `partial` 的内容仍有各自明确缺口，见[逐项映射 JSON](../plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json)。

下一步先核查这些课程单元的视频或教材正文，并挑选其他大学物理页面作有限候选复查；标题不能代替课程正文。再按教学价值选一个可验收的小知识缺口，单独建立交付和测试。电磁学、热学、近代物理及国内高校培养方案需要各自的课程来源与映射，不能由 8.01SC 外推。

## 证据边界

映射固定在材料版本 `0fe4deea2845203d0f70467f4d32efdba7d2f2cd`。JSON 记录 37 个官方课程入口、两页逐项状态、页面及相关模型/回归文件 SHA-256；源标题及链接从[已核来源清单](university-physics-source-scope-mit-2026-12-12.json)导入。M25 运动显示和 M26 五题练习已有各自的内容依据、交互回归与公开验收记录；本轮没有重新执行页面交互，因此不把既有测试当作 37 个单元的完整验证。

## 本地验证

- `python3 scripts/check_university_physics_course_evidence.py` 通过：37 个课次与来源清单及两页指纹一致，25 partial、12 unmapped。
- `python3 tests/university_physics_course_evidence_test.py` 通过 7 项测试，覆盖课次遗漏/重复/错序、来源漂移、状态边界、覆盖/达成误报及材料哈希变化。
- `npm run check:static` 退出 0；Markdown 检查核对 2,613 份文档、3,367 个本地链接，页面库存矩阵一致，OpenSpec 严格校验 424/424 通过。
- 本片只新增来源映射与校验器，没有改变页面行为，因此未重跑浏览器交互套件；M25/M26 对应浏览器验收证据保留在各自评估记录中。以后按此表新增页面行为时，另立 OpenSpec 变更并执行对应浏览器与公开验证。
