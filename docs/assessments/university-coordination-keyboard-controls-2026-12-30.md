# 大学配位化学页主题与实验控件复核

本轮复核队列 B 类首项 chemistry/uni/10-coordination.html。实施范围是四个主题入口及页面内的配合物、平衡、应用和测验控件，没有修改化学计算模型、题目答案、完成门槛或进度键。

## 交付

- 四个主题入口改为语义页签。左右方向键循环，Home/End 移至首尾，普通 Tab 顺序只停靠当前项，活动内容面板指向当前页签。
- 六种配合物、三种平衡模式和三种应用领域改为原生按钮，当前选择以 aria-pressed 同步。重绘控制面板后恢复到对应操作。
- 五个平衡滑杆关联可见标签，读数包含单位并同步更新；滑杆焦点调整后保持。
- 八题测验改用原生按钮，状态播报答题结果并将焦点移至下一题。只有四个主题均访问且八题首次答对，才保留原有完成条件。
- 系统启用减少动态效果时，所有主题画布只绘制稳定帧，参数变化仍能更新静态结果。连续动画在主题或参数切换时先停止旧帧，避免重复循环。

## 复核结果

| 范围 | 结果 |
|---|---|
| 改前复现 | 桌面与移动各 6 个原始场景失败，确认主入口无语义页签、内部自制控件不可键盘操作、减少动态偏好无效。 |
| 浏览器专项 | 七个场景桌面与移动各运行一次，共 14 项通过。覆盖页签导航、按钮状态与焦点、所有平衡滑杆标签和单位值、测验反馈与原八题门槛、减少动态偏好和 320px 布局。 |
| 完整检查 | `npm run check` 成功退出。静态门禁、桌面/移动浏览器套件、全页冒烟与四组发布浏览器回归均完成。 |
| 主线发布 | 提交 [`cfbc4f98`](https://github.com/houjibo/knowledge-visual/commit/cfbc4f98c440379bccded0d4d40615bb09d4447c) 的 [Actions #52591291498](https://github.com/houjibo/knowledge-visual/actions/runs/52591291498) 七个作业全部成功，含桌面、移动、核心、汇总、构建、部署和部署后验证。 |
| 公开资源 | `release-version.json` revision 为 `cfbc4f98c440379bccded0d4d40615bb09d4447c`，`site_files_modified=false`。公开配位页 46,825 字节，SHA-256 `63462c2992061872fbf53d7167dbc81be98c0367820452f3e099192be73ea8dd`，与本地一致。 |
| 归档发布 | 归档提交 [`cd04b5f4`](https://github.com/houjibo/knowledge-visual/commit/cd04b5f4e38647573aa31eac101f4391de9fe4ab) 的 [Actions #52596335860](https://github.com/houjibo/knowledge-visual/actions/runs/52596335860) 七个作业全部成功。公开 manifest 已推进到归档提交且 `site_files_modified=false`，配位页 SHA-256 仍与本地一致。 |
| 归档后检查 | OpenSpec 已归档到[变更记录](../../openspec/changes/archive/2026-12-30-university-coordination-keyboard-controls/proposal.md)。归档后 `npm run check:static` 通过，544 项严格 OpenSpec 验证通过，3,484 份 Markdown 与 4,490 个本地链接通过。 |
| 全站扫描 | 396 个主题、0 个横向溢出页。未标注自制控件由 45 降至 41，未标注页面由 12 降至 11。目标页由 4 个未标注控件降为 0。 |
| 首态测量 | 目标页 320px 可见字符 293、最长段 17、页面高度 1,241px，数值与改前一致。此轮优先处理操作语义，没有宣称减少阅读量。 |
| 运行范围 | Chromium 桌面和移动模拟通过。真实设备、完整屏幕阅读器、Safari / Firefox 与学习者试用仍未核验。 |

此次浏览器专项改前测试先复现失败，页面实现完成后专项两项目均通过。完整项目检查、主线部署和归档后验证均通过。交互语义与减动效已测试，真实设备、完整屏幕阅读器和学习者试用尚未核验。

## 当前队列变化

最新快照见[全站扫描](../plans/interaction-redesign/checks/scan-results-2026-12-30-round67.json)和[建议队列](../plans/interaction-redesign/checks/queue-2026-12-30-round67.csv)。配位化学页由 B 操作复核转入 E 轮换抽查，队列为 B 11 页、C 58 页、D 63 页、E 264 页。C 类下一项为高中网络组装页，初态可见字符 1,748，最长段 142 字。
