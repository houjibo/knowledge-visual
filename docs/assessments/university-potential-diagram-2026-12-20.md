# 大学物理势能图与转折点

## 来源与范围

[MIT 8.01SC 第 25 课](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-8-potential-energy-and-energy-conservation/25-1-force-is-the-derivative-of-potential/)与[教材第 14 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter14.pdf)第 14.6 节、例 14.1 给出势能导数、稳定性和能量图分析。已核对文件页 16 至 21，印刷页 14-15 至 14-20。完整视频与习题尚未逐项审阅。

## 学习任务

[力学基础页](../../physics/uni/mechanics.html)增加一维三次势能图。取 x₁ = 1 m、U₁ = 27 J，学习者选位置与机械能，预测力方向及位置是否允许，再核对 U、F、E−U 和交点。局部极小值 x = 0 为稳定平衡，局部极大值 x = 2/3 m 为不稳定平衡。能量等于势垒时，平衡位置需单独分析。

[课次映射](../plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json)仅将第 25 课记为部分，37 课中 31 部分、6 未映射、0 已验证。其他势能函数、开放推导、完整视频及学习迁移仍待核。

## 验证

模型以数值差分复核力方向并检查各能量交点。桌面与 320px 窄屏 8 项专项通过，涵盖错误预测、势垒边界、文件直开、发布子路径和模型缺失。已查看[桌面](evidence/potential-diagram-1280.png)和[窄屏](evidence/potential-diagram-320.png)截图。来源与资源指纹见[结构化记录](university-potential-diagram-2026-12-20.json)。全量 `npm run check` 通过，浏览器 4549 项通过、15 项按配置跳过，开发与发布包各加载 430 页。[Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50598666371)全部成功。公开版本与提交一致，143 个发布资源及 4 份活动资源匹配，桌面与移动 4 项正常操作通过。
