# 高中人工智能分类模型训练与评价

## 来源和范围

[人工智能通识教育指南](https://jyj.pingliang.gov.cn/ztjj/plsjyxxh/art/2025/art_9fb21e7b148a4c3d9b7db60727caff5a.html)的高中技能段要求构建并优化简单算法模型，同时涉及智能体跨学科方案。[既有指南审查](school-ai-guide-primary-materials-2026-12-12.json)保留段落身份。此次重新取得的网页含动态生成时间，原始字节指纹与旧记录不同。移除该时间字段后，两次本地取得的页面字节一致，所读技能段含义一致。

[决策树说明](https://scikit-learn.org/stable/modules/tree.html)和[模型评价说明](https://scikit-learn.org/stable/modules/cross_validation)用于核对训练与评价边界。本站使用自编单层分类规则，没有引入该软件库。

## 学习任务

[分类边界实验室](../../ai/high/classifier-lab.html)新增钢片与塑料片的虚构分类任务。学习者选择特征训练规则，用 4 条验证记录比较两个模型，锁定后查看 4 条测试记录。磁响应模型训练为 8/8、验证为 3/4、测试为 3/4。亮度模型对应为 5/8、2/4、2/4。重置后再次查看同一测试集不形成新的独立评估。

指南技能段获得一项局部材料。开放模型设计、智能体跨学科应用、真实数据和学习达成仍待核验。指南段落不计入国家课程内容条目分母。

## 验证

独立模型测试核对候选阈值和分类数。桌面与 320 像素窄屏共 6 项专项通过，覆盖错误选择、锁定、键盘、重置、文件直开、发布子路径及模型缺失。已查看[桌面](evidence/ai-stump-1280.png)与[窄屏](evidence/ai-stump-320.png)截图。[结构化记录](high-ai-classification-stump-2026-12-20.json)保留来源与资源指纹。完整 `npm run check` 通过，浏览器 4,565 项通过、15 项按配置跳过，开发站与发布包各加载 430 页。OpenSpec 严格验证 464 项通过。[提交 b2a5e4f6](https://github.com/houjibo/knowledge-visual/commit/b2a5e4f6763a25c812390d4d0450d702cc9d0587)的[七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50614975214)全部成功。143 个发布资源和 6 份专题资源匹配，新模型与原分类边界共四项桌面、移动公开交互通过。
