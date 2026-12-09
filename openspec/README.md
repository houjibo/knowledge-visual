# OpenSpec

使用 OpenSpec CLI（初始化时为 1.10.0）管理可验证增量，`config.yaml` 使用 `spec-driven` schema 和中文内容。CLI 安装与用法见 [官方文档](https://github.com/Fission-AI/OpenSpec)。

- `openspec new change <name>` 创建变更；`openspec status --change <name>` 查看工件状态。
- `openspec instructions <artifact> --change <name>` 获取当前版本要求；依次准备 proposal、specs、design 和 tasks，实施并记录证据。
- `openspec validate --all --strict` 校验，完成后 `openspec archive <name>` 归档并同步规格。新增能力先在变更规格首段写明 `## Purpose`（至少50字符），使CLI归档时直接继承具体用途，避免生成占位；归档前后仍要检查主规格的 `## Purpose`：按当前需求写明能力和边界，禁止保留 CLI 生成的占位；`npm run check:static` 会检查用途缺失、少于 50 个字符及归档占位。纯文档、工具或不改变行为的重构若没有规格增量，按 CLI 指引在变更元数据设置 `skip_specs: true`。
- 归档会使变更目录加深一层；工件内相对链接须按新位置逐条解析，尤其到 `docs/`、`math/`、`tests/` 和 `openspec/specs/` 的链接。只修本次新归档及引用它的路径，避免对历史目录全局增前缀；归档后运行 `python3 scripts/check_markdown_links.py`。
- `changes/` 是当前变更和历史，`specs/` 是已归档的当前契约。定期复核 [差距](../docs/gaps.md)，将有证据且有价值的工作切成新的变更；这是一种人工或代理执行的流程，不代表后台服务已自动运行。

统计数据来源与[抽样方案](changes/archive/2026-12-07-high-statistics-sampling-design/proposal.md)均已完成完整/主线七项/公开验收并归档，见[来源核查](../docs/assessments/high-statistics-data-sources-2026-12-07.md)与[抽样方案核查](../docs/assessments/high-statistics-sampling-design-2026-12-07.md)。[空间应用证明](changes/archive/2026-12-09-high-space-proof-application/proposal.md)已完成完整/线上验收并实际归档，仅SOL-07有限partial。

2026-12-10 [机械运动练习证据修复](changes/archive/2026-12-10-middle-motion-quiz-integrity/proposal.md)、[G1线面平行判定](changes/archive/2026-12-10-high-line-plane-parallel-criterion/proposal.md)和[G2面面平行判定](changes/archive/2026-12-10-high-plane-parallel-criterion/proposal.md)均已完成各自固定完整、新七项和独立公网验收并实际归档；G1/G2分别只追加SOL-06第一/第二项有限材料。[G4面面垂直判定](changes/high-plane-perpendicular-criterion/proposal.md)已核来源、1377构型/40320排列6合法并写计划，产品未开始，仍核G2文档收口和新的干净主线；自由归纳/证明、迁移及其他学科阶段差距继续留待。

[百分位数估计](changes/high-statistics-percentile-estimation/proposal.md)保持活跃：[直接来源补核](changes/high-statistics-percentile-estimation/source-preparation.md)已实读完整算法并以官方资源1421001122191、2026-12-10快照和六张所用原始页图指纹固定数字版本，来源1.2完成。纸书版月/印次及与馆方ISBN对应仍未知，未以审定年份猜填。完整样本—总体估计任务待G4实际验收归档及新干净主线后实施；来源准备不算产品或覆盖，其他学科阶段和partial内部缺口继续按长期目标推进。
