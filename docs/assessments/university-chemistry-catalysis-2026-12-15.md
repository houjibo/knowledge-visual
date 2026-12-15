# 大学化学催化路径与平衡

[大学化学动力学页](../../chemistry/uni/kinetics.html)原催化动画把有催化剂画成分子运动加快，并给出缺少假设的速率倍数。本轮替换催化与能量路径页签。碰撞和速率方程页签仍需单独核查。

## 参考范围

[MIT 5.60 第 34 讲](https://ocw.mit.edu/courses/5-60-thermodynamics-kinetics-spring-2008/b14f5f0343f3aeaf31b015dd78bc8628_5_60_lecture34.pdf)PDF 第 4–5 页（印刷页码 3–4）说明催化剂参与步骤并再生。[OpenStax 12.7](https://openstax.org/books/chemistry-2e/pages/12-7-catalysis)说明替代路径，[13.3](https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle)说明固定温度下正逆反应加快而平衡常数不变。[9.5](https://openstax.org/books/chemistry-2e/pages/9-5-the-kinetic-molecular-theory)提供理想气体动能与温度的依据。[来源指纹与材料记录](university-chemistry-catalysis-2026-12-15.json)

此前的 [MIT 课程候选清单](university-chemistry-mit-scope-2026-12-15.md)保留当时的核查状态。本轮只补动力学页的催化路径。其余动力学内容、真实反应参数及完整课程映射仍待审查。

## 练习与边界

同一反应的示意图使用反应物 0、生成物 −40 kJ/mol。无催化峰值 80，有催化峰值 50，正逆势垒分别为 80/120 和 50/90 kJ/mol。端点相同。学习者计算催化后的逆向势垒，判断平衡常数和同温度下理想气体反应物平均平动动能。能量页签允许在合法范围内调整端点和峰值。

图为单峰教学示意。真实机理可含多步，实际速率取决于机理和速率参数。页面不提供固定的速率提升倍数。原页签访问进度保持原有含义。

## 验证

模型检查 5780 组参数和边界。桌面与移动专项六项通过，涵盖订正、键盘、窄屏和模型加载失败。已查看[桌面](evidence/catalysis-1280.png)与[窄屏](evidence/catalysis-320.png)画面。学习者实际达成与真实体系参数仍待核验。

完整 `npm run check` 通过，浏览器 4353 项通过、15 项按配置跳过，开发站和发布包各加载 425 页。

提交 `904f9618` 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49467084407)全部成功。公网版本一致，五份活动资源字节匹配，桌面与移动正常路径四项通过。
