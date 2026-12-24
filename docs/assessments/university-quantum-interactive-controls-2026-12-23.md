# 大学量子力学先操作与键盘控件

## 范围

本轮覆盖波函数、一维势阱、能级与光谱、测不准、隧穿和六题互动练习。保留原绘图与量子模型、题目内容和题序、进度键 `quantum` 及六题全对的原完成条件。

## 发现与调整

- 六个主题入口原为不可用键盘操作的 `div`。现在使用原生按钮并同步当前状态和活动面板。
- 十一条范围控件补上关联标签。键盘调整时同步 `aria-valuetext`、可见数值和现有模型。
- 五个实验面板增加简短任务，原理、公式和补充说明默认收起。
- 波函数播放、模型选择、概率密度和叠加态开关报告当前按下状态。测验选项改为按钮，题目关联组选项，正误反馈进入状态播报区。
- 尊重减少动态偏好。320px 下没有横向溢出，可见按钮高度至少 44px。
- 320px 首态可见字符为 259。同页展开原说明并隐藏新增任务的对照有 410 字，可见文字减少 36.8%。页面高度由 2,252px 降为 1,865px。

## 验证

- 改前桌面专项 7 项中 6 项失败，暴露主题入口、滑杆标签、开关状态、解释折叠和测验键盘问题；窄屏布局项通过。
- 改后桌面与移动各 7 项通过，共 14 项。覆盖六主题切换、十一条滑杆、模式状态、任务与说明、测验反馈和 320px 控件边界。
- 390px 六个主题截图均已查看，见[波函数](../plans/interaction-redesign/images/university-quantum-wave-390-2026-12-23.png)、[势阱](../plans/interaction-redesign/images/university-quantum-well-390-2026-12-23.png)、[光谱](../plans/interaction-redesign/images/university-quantum-levels-390-2026-12-23.png)、[测不准](../plans/interaction-redesign/images/university-quantum-uncertainty-390-2026-12-23.png)、[隧穿](../plans/interaction-redesign/images/university-quantum-tunneling-390-2026-12-23.png)和[练习](../plans/interaction-redesign/images/university-quantum-quiz-390-2026-12-23.png)。
- `npm run check:static` 通过，严格 OpenSpec 检查 524 项通过，Markdown 链接检查 3,244 个文件、4,230 条本地链接通过。浏览器项目收集桌面和移动各 2,577 项，指纹 `b8754c262084ede5d52dbb6147e8ac1c8b5d5939af2768c2cc87fb1af445d2af`。

## 边界

真实手机、完整屏幕阅读器、学习者试用及量子力学内容审订尚未覆盖。页面继续保留 B 类操作复核。

## 公开验收

提交 `64a3bdf70a53bfd6a66579465a22acf8f4a4ed37` 的 [GitHub Actions #51323881896](https://github.com/houjibo/knowledge-visual/actions/runs/51323881896) 检查与部署成功。公开 manifest revision 匹配且 `site_files_modified=false`。量子页面公开 SHA 与本地均为 `a3d8f4983d1b5a53d4d17550ff52ec13add8effb2321d476e8c2b4f221d8a6e9`。
