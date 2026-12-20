# 大学化学电量与铜沉积质量

## 来源

[MIT 5.111 第 25 讲讲义](https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/7bfbd766cbfe78a2cf6b9a92b7e9b882_MIT5_111F14_Lecture25.pdf)第 7 至 8 页给出法拉第定律及铜沉积算例。已查看原页，文件 SHA-256 为 `567337f444173e7964858f5e692dd41dfe31e73f796a3f3a1063f876a1c8e50d`。

[IUPAC 电流效率定义](https://doi.org/10.1351/goldbook.C01458)说明指定电极反应的电流份额。此次使用恒流、同方向竞争反应且铜沉积电流效率为 80% 或 100% 的有限情境。原定义还讨论同一电极同时发生阴阳极反应的情况。

## 学习任务

[应用电化学页](../../chemistry/uni/applied-electrochem.html)增加电量和铜沉积质量计算。学习者选择电流、时间和效率，分别填写电量和沉积质量。反馈展示电子物质的量、理论质量与给定效率下的沉积质量。

模型使用 Q = It、m = MQ/(2F)，取铜摩尔质量 63.55 g/mol、F = 96,485 C/mol。1 A、60 分钟的理论铜质量约 1.186 g。80% 效率下约为 0.95 g。

## 范围与验证

模型使用恒定电流和给定效率，实际沉积与副反应需实验核验。完整课程、设备性能和学习达成仍待审。

8 项桌面与移动专项覆盖电量、时间、效率、错误订正、模型缺失、文件直开和键盘。已查看[桌面](evidence/faraday-yield-1280.png)与[窄屏](evidence/faraday-yield-320.png)截图。[结构化记录](university-faraday-yield-2026-12-21.json)保存来源与资源指纹。完整 `npm run check` 通过，4,607 项浏览器测试通过、15 项按配置跳过，开发站与发布包各 430 页通过，OpenSpec 严格验证 470 项通过。

[提交 1edff20c](https://github.com/houjibo/knowledge-visual/commit/1edff20c0610aa76bdcbb383e0ff393f1416cb07)的[七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50680464480)全部成功。143 个发布资源和 4 份专题资源匹配，4 项桌面、移动公开交互通过。公开电量与铜沉积质量预测已核验。
