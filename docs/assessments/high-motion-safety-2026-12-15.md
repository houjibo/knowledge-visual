# 高中物理运动安全计划

[运动描述页](../../physics/high/motion.html)增加虚构小车的安全计划判断。[必修范围来源记录](high-physics-required-scope-hs25-2026-12-12.json)中的公开副本已再次核对，PDF 第 16 页对应印刷页 13，必修 1 学业要求第 4 段涉及物理解释、学习兴趣和安全意识。机构所列附件此前返回 403，公开副本身份仍依来源记录保留。

## 学习任务

小车以给定速度经过反应阶段，再以恒定减速度大小制动。学习者比较反应距离 vt、制动距离 v²/(2a) 与标线距离，选择计划和依据。初速度 4 m/s、反应时间 1 s、减速度大小 2 m/s² 时，总距离为 8 m。标线在 7 m 和 12 m 处分别没有正余量和有正余量。实际实验需教师核查设备、环境及额外余量。

## 映射边界

[学业映射](../plans/curriculum-crosswalks/high-physics-mechanical-motion-hs25-academic.json)仅将第 4 段安全诊断记为 partial。自然现象的独立解释、持续学习兴趣与真实安全行为仍需观察，不据此声明学习者达成。

## 验证

模型检查六种条件和无效输入。桌面与 320 像素窄屏六项专项通过，覆盖错答订正、条件切换、重做、脚本故障和发布路径。已查看[桌面](evidence/motion-safety-1280.png)与[窄屏](evidence/motion-safety-320.png)画面。来源、历史页面和资源指纹见[结构化记录](high-motion-safety-2026-12-15.json)。

完整 `npm run check` 通过，浏览器 4419 项通过、15 项按配置跳过，开发站与发布包各加载 426 页。

## 发布核验

实现提交 [79f02b47](https://github.com/houjibo/knowledge-visual/commit/79f02b47a53c266bb49a34bb684dd16b858d6cc8) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49528243697)全部成功。公开版本与提交一致，143 个发布资源通过核验。活动七份资源的 SHA-256 与记录一致，桌面和移动端四项正常操作通过。公开资源检查在 TLS 握手失败后逐项重试成功。
