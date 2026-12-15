# 大学化学初始速率与速率方程

[动力学页](../../chemistry/uni/kinetics.html)原先直接展示速率方程。本轮依据 [OpenStax 12.3](https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws)的初始速率法，增加四组同条件虚构数据的比较练习。[来源与资源指纹](university-chemistry-rate-law-2026-12-15.json)

学生比较仅一种浓度改变时的速率，选择 A、B 的级数，填写速率常数及单位，再预测新浓度下的速率。限定整数候选为 0 至 3，数据支持 m=2、n=1、k=20 L²·mol⁻²·s⁻¹。浓度为 0.3 和 0.1 mol/L 时，模型预测 0.18 mol/(L·s)。

## 练习边界

该预测仍需实验核验。温度或机理变化时，参数可能改变。固定数据无法确定所有可能的速率方程，真实体系的测量误差和机理推断仍待学习。原页签访问进度保持原有含义。依据 [OpenStax 12.4](https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws)，另保留单反应物零级、一级和二级积分规律的可调时间图与半衰期。

[碰撞](university-chemistry-collision-2026-12-15.md)与[催化](university-chemistry-catalysis-2026-12-15.md)活动通过历史区块还原核对资源指纹。

## 验证

模型核对 16 组整数候选、常数单位、预测与非法输入。桌面与窄屏八项通过，碰撞与催化各六项回归通过。已查看[桌面](evidence/rate-law-1280.png)与[窄屏](evidence/rate-law-320.png)画面。

完整 `npm run check` 通过，浏览器 4377 项通过、15 项按配置跳过，开发站和发布包各加载 425 页。

## 发布核验

实现提交 [d55aab68](https://github.com/houjibo/knowledge-visual/commit/d55aab6828521770b72eb156e4fdbf221dedbf21) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49486138507)全部成功。公开版本与提交一致，站点文件无未提交修改，143 个发布资源通过核验。活动九份资源的 SHA-256 与记录一致，桌面和移动端四项正常操作通过。公开版本检查在 TLS 握手失败后重试成功。
