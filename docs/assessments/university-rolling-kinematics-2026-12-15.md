# 大学物理滚动运动学

[刚体力学页](../../physics/uni/02-rigid-body.html)增加滚动运动学页签。MIT 8.01SC 第 35 课的[课程入口](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/week-12-rotations-and-translation-rolling/35-1-translation-and-rotation-of-a-wheel/)与[教材第 20 章](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter20.pdf) §20.2 提供轮心平动、轮缘转动和无滑动条件。已查看 PDF 第 4–6 页，印刷页 20-3 至 20-5。来源文件指纹见[结构化记录](university-rolling-kinematics-2026-12-15.json)。

## 学习任务

轮子在静止水平地面上运动，向右和顺时针取正。无滑动模式取 V = Rω，轮心位移等于轮缘转过的弧长。独立设置 V 时可观察接触处速度 V − Rω 为正、负或零，顶部速度为 V + Rω。学习者拖动时间或播放，观察标记轮缘点与不断更换的接触点，再判断接触点相对地面的方向。模型取恒定速度和角速度，包含静止边界。

## 映射边界

[MIT 课次清单](../plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json)仅将第 35 课更新为 partial，现为 28 partial、9 unmapped、0 verified。第 36 课的受力与加速度、第 37 课的动能与角动量仍待审。未审完整视频与习题，不能据此推算课程覆盖率或学习者达成。

## 验证

模型核对 640 组状态、轮缘点几何、速度、范围和无效输入。桌面与 320 像素窄屏八项专项测试通过，质点角动量和质心运动 14 项回归通过。已查看[桌面](evidence/rolling-kinematics-1280.png)与[窄屏](evidence/rolling-kinematics-320.png)画面。覆盖播放、暂停、归零、方向订正、脚本故障和发布路径。

完整 `npm run check` 通过，浏览器 4407 项通过、15 项按配置跳过，开发站和发布包各加载 426 页。

## 发布核验

实现提交 [b1bf19d5](https://github.com/houjibo/knowledge-visual/commit/b1bf19d5c8f84a464350b5e03015e23853711558) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49516494164)全部成功。公开版本与提交一致，站点文件无未提交修改，143 个发布资源通过核验。活动九份资源的 SHA-256 与记录一致，桌面和移动端六项正常操作通过。公开资源检查在 TLS 握手失败后逐项重试成功。
