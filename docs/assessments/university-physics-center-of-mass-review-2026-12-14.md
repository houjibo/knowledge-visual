# 大学物理质心运动增量来源核查

## 来源与范围

本轮核对 MIT OpenCourseWare 8.01SC Classical Mechanics Fall 2016 第 17 课[课程入口](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-5-momentum-and-impulse/)及教师教材[第 10 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter10.pdf) §10.5–10.6。课程入口列出质心定义、离散物体例题、连续质量与扩展物体，并将质心速度/加速度和质点化处理列为后续部分；[第 17.6 课页面](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-5-momentum-and-impulse/17-6-velocity-and-acceleration-of-the-center-of-mass/)概述刚体质心如质点运动、外冲量改变质心速度以及无合外力时质心速度不变。

教材 §10.5 给出离散质量的位置加权和，并另列连续质量积分；§10.6 给出系统质心速度等于总动量除以总质量，以及系统质心加速度由合外力除以总质量决定。本核查只读取这些章节范围、课程页面摘要和本站指定页面；没有逐字审阅第 17 课视频/习题或完整教材，也不把 MIT 单课外推成全国课程要求。

## 本站页面检查

检查范围为 [大学力学基础页](../../physics/uni/mechanics.html) 与 `physics/uni/02-rigid-body.html`。改动前，力学页有质点运动学、牛顿定律、碰撞/动量、能量与练习模式，刚体页有转动内容；有限检索没有找到质心位置、质心速度或质心运动定理的直接学习任务。M29 在力学页新增独立质心运动模式。

## M29 实现边界

活动用两个一维质点，固定初始位置 `x₁(0)=−2 m`、`x₂(0)=+2 m` 和速度 `v₁(0)=+1 m/s`、`v₂(0)=−1 m/s`。学习者调节两质量、仅作用于质点 1 的恒定外力、作用于质点 1 并由质点 2 受到反向力的恒定内力对，以及 0–1 秒内的观察时刻；页面同步显示各质点位置/速度/加速度、系统总动量、加权质心位置/速度/加速度和画布图示。内力对在系统方程中相消，模型满足 `a_cm=F_ext/(m₁+m₂)`。

这只是固定初态、恒质量、恒力的一维双质点例子。没有覆盖连续质量积分、一般扩展物体、三维系统、转动、变质量或整课要求；映射状态仅为 `partial`，不构成课程覆盖率或学习者达成结论。

## 验证与交付

- 纯模型 Node 回归覆盖质量加权位置、总动量/质心速度、内力相消、外力决定质心加速度、参数矩阵、范围与无效输入。
- 桌面和移动 Playwright 专项各 4 项，共 8/8 通过；覆盖数值、内外力、键盘订正、模式切换和 320、390、768、1280 像素宽度下无横向溢出。
- `npm run check` 全量通过，包含静态/课程映射守卫、严格 OpenSpec、桌面和移动浏览器回归、首页冒烟及发布页面专项。
- 功能提交 `f908314e` 的 Actions run [#775](https://github.com/houjibo/knowledge-visual/actions/runs/49241484168) 中桌面/移动浏览器 job 通过；core 静态检查因该实现提交当时尚未更新课程页指纹而失败。随后的课程映射提交 `97113754` 的 Actions run [#776](https://github.com/houjibo/knowledge-visual/actions/runs/49242841594) 中 core、桌面/移动浏览器、checks、发布构建、部署和部署后验证全部成功。
- 公开版本清单返回 revision `97113754339a680f7f29131ac68afbf3136cb07c`、`site_files_modified:false`。公开[力学页](https://houjibo.github.io/knowledge-visual/physics/uni/mechanics.html)与[模型脚本](https://houjibo.github.io/knowledge-visual/physics/uni/assets/center-of-mass-model.js)均为 HTTP 200，字节与本地一致；两者 SHA-256 分别为 `bc5c3a70786ba74db36a9cd932d8c2f3160fa71cf5b96031f038998741609e68` 和 `c38338ff5fc6ae1989e748ef40510e1cc66f3594384c4372ad4c55da90314781`。
- 专项浏览器规格直接访问公网后桌面/移动共 8/8 通过。课程清单为 27 partial、10 unmapped、0 verified；不声明课程覆盖率或学习者达成。
