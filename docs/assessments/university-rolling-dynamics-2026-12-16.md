# 大学物理斜面滚动动力学

[刚体力学页](../../physics/uni/02-rigid-body.html)的滚动运动学页签增加斜面受力任务。[MIT 第 36 课入口](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-12-rotations-and-translation-rolling/36-1-friction-on-a-rolling-wheel/)与[教材第 21 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter21.pdf)例 21.4 已核对。实际查看文件第 17–19 页、印刷页 21-16 至 21-18。

## 学习任务

学习者选择圆柱或圆环、斜面角和静摩擦系数，预测所需摩擦方向并判断是否足以维持无滑动。正确后比较所需摩擦和最大静摩擦，条件允许时计算平动与角加速度。方程说明给出转动惯量系数 k 和无滑动约束。静摩擦不足时，滑动后的运动还需动摩擦条件。

## 范围与验证

[课次映射](../plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json)将第 36 课记为 partial，现为 29 partial、8 unmapped、0 verified。固定斜面、从静止释放和两种形状只提供局部材料。第 37 课联合能量和角动量任务、完整视频与学习者达成仍待核。

18 组力与力矩边界检查及六项桌面、窄屏专项通过。已查看[桌面](evidence/rolling-dynamics-1280.png)与[窄屏](evidence/rolling-dynamics-320.png)画面。指纹见[结构化记录](university-rolling-dynamics-2026-12-16.json)。

完整 `npm run check` 通过，4449 项浏览器测试通过、15 项按配置跳过，开发站与发布包各加载 426 页。

## 发布核验

提交 `5898c795` 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49594455864)均成功。143 个公开资源、12 份运行资源指纹和桌面及移动共 4 项正常操作通过。网络连接重试后核验成功。
