# 高中空间几何移动测试超时

[势能图归档流水线](https://github.com/houjibo/knowledge-visual/actions/runs/50601401248)的移动作业在既有垂直判定测试中超过 90 秒。注释定位到图形标签检查，其他移动测试 2,268 项通过，桌面和核心作业成功。部署因门禁失败而跳过。

原测试单次遍历 17 个构型、3 个轴向、2 个视向和 2 个射线方向，共 204 组。现按轴向分成三项，每项保留 68 组及原有全部断言，降低单项超时风险。[恢复提交 7c65c804](https://github.com/houjibo/knowledge-visual/commit/7c65c8040cbbf74082a44bfa09b32aebd8b7e880)的[七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50604080414)全部成功。六项桌面与移动专项通过，公开版本及 143 个发布资源和 4 份势能图活动资源已核验。
