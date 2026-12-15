# 大学化学碰撞理论与条件判断

[动力学页](../../chemistry/uni/kinetics.html)原动画用速度差的简化量与活化能数值比较，缺少取向判断。本轮用固定的七次虚构碰撞记录和统一刻度图替换该演示。[OpenStax 12.5](https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory)说明碰撞取向、能量和活化能的作用。[来源与资源指纹](university-chemistry-collision-2026-12-15.json)

学生选择示意阈值，判断同时满足能量与取向条件的碰撞。阈值为 60 kJ/mol 时，D、E、G 符合。F 的能量足够，取向不合适。修改阈值会清除旧判断。

## 练习边界

固定记录和硬阈值用于简化说明。真实反应还涉及能量分布、碰撞频率及反应机理。计数无法直接给出真实速率。速率方程页签仍待单独核查。

[此前催化路径](university-chemistry-catalysis-2026-12-15.md)的资源指纹通过历史区块还原核对。原页签访问进度保持原有含义。

## 验证

模型核对 1152 组阈值、选择和原因组合，另查边界和非法输入。桌面与窄屏六项通过，催化相关六项回归通过。已查看[桌面](evidence/collision-1280.png)与[窄屏](evidence/collision-320.png)画面。

完整 `npm run check` 通过，浏览器 4369 项通过、15 项按配置跳过，开发站和发布包各加载 425 页。

## 发布核验

实现提交 [6bba1e6d](https://github.com/houjibo/knowledge-visual/commit/6bba1e6dfc47ddbaf511d91a806844c8f563da4d) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49481546512)全部成功。公开版本与提交一致，站点文件无未提交修改，143 个发布资源通过核验。本活动七份资源的 SHA-256 与记录一致，桌面和移动正常操作共四项通过。
