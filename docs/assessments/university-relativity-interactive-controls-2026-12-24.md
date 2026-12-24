# 大学相对论交互控制

## 范围

改造 `physics/uni/relativity.html` 的六主题入口、六个滑杆、两个下拉选择、五个 Canvas、四题测验和三种循环动画。保留四道题及顺序、进度键 `relativity` 和三题首次答对的完成条件。

## 改造

- 六主题改为具有唯一停靠点、选中状态和方向键/Home/End 导航的原生标签页，面板与标签状态同步。
- 六个范围控件补充关联标签和实时 `aria-valuetext`，两个下拉菜单获得可访问名称。五个 Canvas 提供随输入更新的参数摘要。
- 五个实验先呈现一句操作任务。公式、原理和结论改为默认收起且键盘可展开的详情。
- 时间、长度与质能动画根据减少动态偏好取消持续帧请求。偏好开启时主动演示最多前进一步，偏好关闭时保留播放能力。
- 四道测验题改用原生选项按钮，按题保留首答和反馈，只按不同题目的正确首答计分。三题正确首答后记录原有进度键。
- 双生子年龄限定为一位小数，返航图终点与所选的完整旅行时间相符。

## 验证

- 改前桌面基线 11 项全部失败，暴露主题语义、参数标签、动画偏好、答题重复计分和 Canvas 摘要等缺口。双生子面板的浮点年龄文字曾造成 17px 横向溢出。
- 改后桌面与移动专项共 26 项通过，覆盖键盘导航、全部滑杆和选择名称、任务展开、首答、三题阈值、动态偏好变化、Canvas 摘要、年龄读数和窄屏边界。
- 320px 初始面板无横向溢出，可见控件目标至少 44px。首态可见字符由 300 降到 193，减少 35.7%；页面高度由 1,844px 降至 1,513px。六个面板的 320px 高度为 1,513、1,173、1,744、1,755、1,188 和 2,029px，均未溢出。
- 六张 390px 浏览器截图已实际查看，分别见[时间膨胀](../plans/interaction-redesign/images/university-relativity-time-390-2026-12-24.png)、[长度收缩](../plans/interaction-redesign/images/university-relativity-length-390-2026-12-24.png)、[质能关系](../plans/interaction-redesign/images/university-relativity-mass-390-2026-12-24.png)、[双生子佯谬](../plans/interaction-redesign/images/university-relativity-twin-390-2026-12-24.png)、[时空图](../plans/interaction-redesign/images/university-relativity-spacetime-390-2026-12-24.png)和[练习](../plans/interaction-redesign/images/university-relativity-quiz-390-2026-12-24.png)。

## 边界

课程映射、问题内容与进度阈值未改。上述验证不覆盖真实手机、完整屏幕阅读器、学习者试用或物理教学内容审订。完整项目检查通过，桌面/移动浏览器分别 2,607/2,596 项通过、15 项按配置跳过；页面冒烟 430 项及发布分组 1,720、22、2、4 项通过。严格 OpenSpec 527 项、3,262 篇 Markdown 和 4,253 条本地链接通过。提交 `080edc80` 的 [Actions #51626388124](https://github.com/houjibo/knowledge-visual/actions/runs/51626388124) 全部成功。公开 revision 为 `080edc8021f5dbe6615e1937d6fdf494ce8d3699`，公开页面 SHA-256 与本地同为 `79b21226092eccfb5fda8d01b36087b03f68f8c04ee14a9373fa1ec844bc094b`。OpenSpec 已归档。归档后静态检查通过，严格 OpenSpec 528 项通过，3,269 个 Markdown 文件和 4,262 条本地链接通过。
