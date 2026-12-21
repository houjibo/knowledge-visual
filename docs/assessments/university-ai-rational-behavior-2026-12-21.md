# 大学人工智能目标最优与人类行为

## 来源

[CS2023 Body of Knowledge](https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf)第 6 页的 AI-Introduction 示例结果第 2 项要求区分最优与类人推理或行为。已核对 PDF 指纹并查看原页。[AIMA 第 2 章](https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf)第 2.2 节说明行为评价依赖绩效标准、可用信息和动作。

## 学习任务

[行为比较](../../ai/uni/agent-environments.html#rational-behavior)使用五个虚构场景。学习者按给定目标识别最优动作，对照题设人选，判断两种标准分别成立、同时成立或均不成立。并列最优动作均被接受。

任务检查行为判断。单次动作无法确定内部推理过程，开放解释与学习迁移仍待核。

## 验证

独立模型检查 12 个动作，6 项桌面与移动专项覆盖切换、订正及故障。已实际查看[桌面](evidence/rational-behavior-1280.png)与[窄屏](evidence/rational-behavior-320.png)截图。[结构化记录](university-ai-rational-behavior-2026-12-21.json)保存来源和资源指纹。全量检查通过，4651 项浏览器测试通过、15 项按配置跳过，开发与发布包各 430 页，OpenSpec 严格检查 476 项通过。

[提交 24f75f1f](https://github.com/houjibo/knowledge-visual/commit/24f75f1fd1621054523058ce2ee9056bea5785bc)的[七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50718424570)全部成功。143 个发布资源和 4 份专题资源匹配，4 项桌面、移动公开交互通过。目标最优与人类行为的公开交互已核验。
