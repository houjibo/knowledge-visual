# 大学物理滚动动能与角动量

[刚体力学页](../../physics/uni/02-rigid-body.html)的滚动页签增加第 37 课局部任务。已核对 [MIT 课程入口](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-12-rotations-and-translation-rolling/37-1-kinetic-energy-of-translation-and-rotation/)、[教材第 20 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter20.pdf)第 20.3–20.5 节及[第 21 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter21.pdf)例 21.4。查看了第 20 章文件页 13、16、18、19 和第 21 章文件页 17、19、20。

## 学习任务

选择圆柱或圆环、半径、角速度及无滑动或独立速度，计算总动能和两个参考点的角动量，判断接触处的运动方向。核对后显示平动与转动能量分配、质心项及关于瞬时地面接触点的轨道项。顺时针为正，参考点取当前接触位置，随时间比较时需重新指定。

## 范围与验证

[课次映射](../plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json)将第 37 课记为 partial，现为 30 partial、7 unmapped、0 verified。模型限于两种平面刚体和指定速度。三维角动量、外力矩演化、完整视频及学习者达成仍待核。

112 组模型状态用独立质点求和复核，六项桌面和窄屏专项通过。已查看[桌面](evidence/rolling-energy-1280.png)与[窄屏](evidence/rolling-energy-320.png)画面。来源及资源指纹见[结构化记录](university-rolling-energy-2026-12-16.json)。

全量 `npm run check` 通过，浏览器 4455 项通过、15 项按配置跳过，开发与发布页面各加载 426 页。

实现提交 `4b3b7a17` 已通过 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49613146219)。公网 143 项资源检查、15 份运行文件指纹和桌面及移动 4 项浏览器操作通过。连接超时经重试恢复。

归档提交 `20da26bd` 的主线检查在发布回归步骤失败，作业注释显示发布包测试读取预期 404 时发生 ECONNRESET。本地以 CI 模式重跑全部 120 组发布测试通过。已为发布测试的只读请求增加两次网络重试，保留原状态码断言。
