# 大学人工智能：图灵测试与证据边界

## 来源与差距

[CS2023 知识体系](https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf)第 5–6 页在 AI-Introduction 的 3.a 项列出图灵测试及局限，示例结果 1 涉及图灵测试与中文房间。原有神经元和智能体环境任务未提供这类证据判断。来源版本、指纹与局部映射见[结构化记录](university-ai-turing-test-2026-12-16.json)及[交叉表](../plans/curriculum-crosswalks/university-ai-cs2023-introduction.json)。

[图灵 1950 年原文](https://doi.org/10.1093/mind/LIX.236.433)第 433–434 页先提出性别辨认游戏，再讨论机器替代。页面说明常见文字对话形式，结合[斯坦福哲学百科全书的图灵测试条目](https://plato.stanford.edu/entries/turing-test/)讨论测试条件、推断范围与中文房间争论。图灵的预测条件没有被当成统一通过线。

## 学习任务

[图灵测试与证据边界](../../ai/uni/turing-test.html)提供五个虚构案例，比较文字对话、声音线索、重复记录、中文房间与路径规划。学习者选择结论和理由，核对后可以返回订正。全部核对正确后尝试保存本机进度，存储失败时可重试。

## 验证与边界

模型检查 125 组答案组合。桌面和 320px 窄屏共 10 项专项测试覆盖反馈、键盘、返回、保存重试、文件直开、发布子路径和脚本故障。已查看[桌面](evidence/turing-test-1280.png)与[窄屏](evidence/turing-test-320.png)画面。

CS2023 第 3 项、3.a 和示例结果 1 仅登记局部材料。其他智能行为主题和其余知识单元仍待审。模拟记录没有执行真实图灵测试，理解和意识的争论仍需论证。学习者达成与课程覆盖率尚无完整证据。

全量 `npm run check` 通过。浏览器 4,497 项通过，15 项按配置跳过，开发站与发布包各加载 428 页。严格 OpenSpec 校验通过。

## 发布核验

提交 `d145a0df` 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49717803511)全部成功。公开版本与提交一致，143 项资源检查、六份运行文件指纹及桌面和移动四项正常操作通过。首次读取部分资源发生 TLS 握手超时，有界重试后全部匹配。
