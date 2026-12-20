# 大学化学锌铜电池的电势预测

## 来源与范围

[MIT 5.111 第 25 讲](https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/pages/unit-iv-transition-metals-oxidation-reduction-reactions/lecture-25/)定位原电池与电极反应。已核对[第 25 讲讲义](https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/7bfbd766cbfe78a2cf6b9a92b7e9b882_MIT5_111F14_Lecture25.pdf)第 6 页以及[第 26 讲讲义](https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/6b82fc0cbc1dcf5e58ed968b6d8b1882_MIT5_111F14_Lecture26.pdf)第 1、4 页的标准电势、自由能和能斯特关系。来源是课程参考，完整课次、视频及国内培养方案仍待审。

## 学习任务

[电化学页](../../chemistry/uni/electrochem.html)增加四种锌铜电池浓度情境。学习者按指定反应计算无量纲反应商、电池电势并判断其相对标准电势的变化。反馈给出电势和每摩尔反应的自由能。

模型固定 298.15 K，使用两电子转移、纯固体单位活度和理想溶液近似。实际活度、电流、内阻和反应动力学仍需实验或其他模型核验。

## 验证

模型检查 16 组浓度和讲义示例。桌面与 320 像素窄屏六项专项通过，覆盖四种情境、空输入、重置、文件直开、发布子路径和模型缺失。首次故障测试对 fieldset 的禁用状态使用了不适用的断言，改为检查 disabled 属性和子按钮后通过。已查看[桌面](evidence/nernst-prediction-1280.png)与[窄屏](evidence/nernst-prediction-320.png)截图。[结构化记录](university-nernst-prediction-2026-12-20.json)保存来源和资源指纹。完整 `npm run check` 通过，浏览器 4,583 项通过、15 项按配置跳过，开发站与发布包各加载 430 页。OpenSpec 严格验证 467 项通过。

[提交 a1c9c61f](https://github.com/houjibo/knowledge-visual/commit/a1c9c61f73360cd71b70e73cc42a29a004519556)的[七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/50664813223)全部成功。143 个发布资源和 4 份专题资源匹配，4 项桌面、移动公开交互通过。公开浏览器对同一四情境任务在桌面和移动各重复两次。历史指纹修复见该提交。
