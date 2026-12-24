# 大学极限与连续的任务优先交互

## 范围

改造 `math/uni/limit.html` 的四种模式、ε-δ 探索、分步极限计算、连续性示例、练习反馈和 320px 控件边界。保留函数模型、绘图、题目内容与顺序、进度键 `limit` 及现有 60% 完成阈值。

## 改造

- 四种模式、函数选择、题目选择和自动/手动 δ 改为原生键盘按钮，并同步按下状态。
- ε、δ 滑杆补可见标签和随值更新的 `aria-valuetext`。键盘操作触发重绘后继续保留焦点。
- ε-δ、极限计算和连续性模式先给短任务，较长定义、提示和分类改为按需展开。极限推导只显示到当前步骤。
- 测验选择与正误反馈可访问。第一次答案按题保留，往返不会清空或重复计分，60% 完成条件不变。
- 增加可见焦点样式和减少动态偏好。

## 验证

- 改前桌面专项 9 项中 8 项失败，窄屏布局项通过。
- 改后桌面和移动专项共 20 项通过，覆盖模式、函数、滑杆、焦点、步进、连续性、首答与重复提交、说明展开及布局。
- 320px 下四种模式均无横向溢出，可见按钮高度至少 44px。沿用改版队列测量口径，首态可见字符由 368 降至 295，减少 19.8%；页面高度保持 1,384px，最长可见段落为 21 字符。
- 四个 390px 页面状态已实际查看，分别见[ε-δ 探索](../plans/interaction-redesign/images/university-limit-epsilon-390-2026-12-23.png)、[逐步求解](../plans/interaction-redesign/images/university-limit-compute-390-2026-12-23.png)、[连续性分类](../plans/interaction-redesign/images/university-limit-continuous-390-2026-12-23.png)和[互动练习](../plans/interaction-redesign/images/university-limit-quiz-390-2026-12-23.png)。
- Canvas 减少动态行为通过专项桌面和移动断言。
- 最终 `npm run check` 全量检查通过。桌面和移动主回归共 5,159 项通过、15 项跳过（桌面 2 项、移动 13 项）；全页冒烟 430 项通过；发布分组分别 1,698、22、2、4 项通过；严格 OpenSpec 525 项通过。静态文档范围检查报告 3,404 个 Markdown 文件，本地链接工具核对 3,251 个文件和 4,237 个链接。

## 边界

课程映射、模型和题目未改。真实手机、完整屏幕阅读器、学生试用及数学教学内容审订未覆盖，页面仍保留 B 类操作复核。

## 公开验收

提交 `918a6f75120568bfe9d1191d46c89b4a8663d90e` 的 [Actions #937](https://github.com/houjibo/knowledge-visual/actions/runs/51606144059) 检查和部署验证成功。公开 manifest revision 与本地提交一致，公开 `math/uni/limit.html` 和本地文件 SHA-256 均为 `353fae33cfc9773cfe4fb23f46671ec36fa3e6e2b7840efe5fec627d42786d0b`。
