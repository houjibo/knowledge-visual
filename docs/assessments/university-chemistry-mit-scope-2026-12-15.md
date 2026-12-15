# 大学化学参考范围与理想平衡模型

## 课程来源

MIT OpenCourseWare 的课程各有年份和用途。以下大纲用于选择可核查的参考范围。它们不构成统一的大学化学国家课程标准。

| 来源 | 授课时间 | 本次核读范围 |
| --- | --- | --- |
| [5.111 化学科学原理](https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/pages/syllabus/) | 2014 秋 | 原子、成键、热力学、平衡、氧化还原和动力学 |
| [5.60 热力学与动力学](https://ocw.mit.edu/courses/5-60-thermodynamics-kinetics-spring-2008/pages/syllabus/) | 2008 春 | 化学与相平衡、温压影响和动力学的课次日程 |
| [5.12 有机化学 I](https://ocw.mit.edu/courses/5-12-organic-chemistry-i-spring-2005/pages/syllabus/) | 2005 春 | 结构表示、机理与立体化学目标 |
| [5.35 实验化学导论](https://ocw.mit.edu/courses/5-35-introduction-to-experimental-chemistry-fall-2012/pages/syllabus/) | 2012 秋 | 光谱、配位和材料实验模块 |
| [3.091 固态化学导论](https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/pages/syllabus/) | 2010 秋 | 结构、晶体和聚合物等材料主题 |

[5.111 第 18 讲](https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/pages/unit-iii-thermodynamics-chemical-equilibrium/lecture-18-introduction-to-chemical-equilibrium/)定位动态平衡和 K 的含义。各网页获取状态、字节数、SHA-256 及本站 17 个主题的候选来源见[结构化记录](university-chemistry-mit-scope-2026-12-15.json)。候选对应仅依据所读大纲，除本次平衡活动外，其余页面尚未逐项审查。电化学、应用电化学和胶体仍需补专门来源。各课程课次数不可相加为本站覆盖率。

## 模型与学习任务

[化学平衡页](../../chemistry/uni/equilibrium.html)原先以 K 大于 1 推断产物为主，速率图也缺少与 K 一致的定义。现采用恒容理想一级反应 A ⇌ C，初始总浓度为 1 mol/L。设 ΔS° 固定为 50 J/(mol·K)，正逆速率常数之和为 1 s⁻¹，且其比值为 K。由 ΔG° = ΔH° − TΔS° 计算 K，再用相同参数绘制浓度和速率。焓变图的峰值为示意。

学习者调节初始 C 比例，比较初始 Q 和 K，判断净反应方向并订正。Q 为 0 或无穷大时分别处理。平衡时正逆速率相等，浓度之和保持不变。该活动不改变原测验完成记录。

## 验证边界

模型测试独立核对自由能、K、速率比、浓度守恒、时间演化和方向。桌面与移动专项 6 项通过，原存储回归 26 项通过。已查看[桌面](evidence/ideal-equilibrium-1280.png)和[窄屏](evidence/ideal-equilibrium-320.png)画面。真实反应的热力学参数、复杂动力学、相图和杠杆规则仍需独立核验。

完整 `npm run check` 已通过。

## 发布核验

[主线流水线](https://github.com/houjibo/knowledge-visual/actions/runs/49445777062) 七项作业成功。公网版本为 `2f75edc06bae5a4732a7d25a8120abe9ecf35095`，站点文件无未提交修改。4 个公开资源的 SHA-256 与记录一致，桌面及移动正常操作共 4 项通过。
