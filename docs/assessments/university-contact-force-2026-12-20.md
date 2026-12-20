# 大学物理斜面支持力与摩擦力

## 来源与范围

[MIT 8.01SC 第 6 课](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-2-newtons-laws/6-1-contact-forces/)和[教材第 8 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter8.pdf)第 8.3.1、8.3.2 节介绍接触力、法向力与静动摩擦。已查看文件页 10、14、15，对应印刷页 8-10、8-14、8-15。完整视频和习题尚未审阅。

## 学习任务

[力学基础页](../../physics/uni/mechanics.html)增加固定斜面受力示意。学习者选择角度和初始状态，预测支持力、最大静摩擦力、实际摩擦力及加速度。模型采用质量 2 kg、重力加速度 10 m/s²、静摩擦因数 0.5、动摩擦因数 0.3。

临界角为 arctan(0.5)，由静止释放时可维持平衡。已向下滑动时，摩擦沿斜面向上，较小角度下加速度可向上。每次情境独立，模型不积分后续运动。

[课次映射](../plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json)将第 6 课记为部分材料，37 课中 32 部分、5 未映射、0 已验证。其他接触约束、真实摩擦测量、开放推导和学习迁移仍待核。

## 验证

模型检查 12 组静止及滑动情境。桌面与 320 像素窄屏共 6 项专项通过，涵盖临界角、减速、错误订正、文件直开、发布子路径和模型缺失。已查看[桌面](evidence/contact-force-1280.png)与[窄屏](evidence/contact-force-320.png)截图。[结构化记录](university-contact-force-2026-12-20.json)保存来源和资源指纹。全量检查通过，浏览器 4,571 项通过、15 项按配置跳过，开发站与发布包各加载 430 页。

[提交 4df1f1d5](https://github.com/houjibo/knowledge-visual/commit/4df1f1d545f6c2e9b857cc07538028825f481c1b)的[七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50636465708)全部成功。143 个发布资源和 4 份专题资源匹配，4 项桌面、移动公开交互通过。真实测量与其他接触约束仍待核。
