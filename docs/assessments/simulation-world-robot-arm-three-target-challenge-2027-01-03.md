# 模拟世界机械臂三目标短挑战复核

## 变更范围

机械臂页增加可重开的三目标可达性挑战。答对当前判断后才开放下一关。改变杆长会撤销当前判断，便于重新预测；手动编辑目标、使用目标预设或恢复默认参数会离开挑战并回到自由探索。挑战只在页面运行期间保留状态。

原有的目标编辑、正逆运动学、可达环带与双肘向操作保持不变。三条观察规律移入默认关闭的原生详情。首屏继续保留理想二维模型的设备边界说明，包括关节限位、碰撞、负载、速度、抓取和安全控制的缺失，以及几何可达不代表真实设备可执行。

设计记录见 [OpenSpec 提案](../../openspec/changes/archive/2027-01-03-simulation-world-robot-arm-three-target-challenge/proposal.md)、[设计说明](../../openspec/changes/archive/2027-01-03-simulation-world-robot-arm-three-target-challenge/design.md)和[任务表](../../openspec/changes/archive/2027-01-03-simulation-world-robot-arm-three-target-challenge/tasks.md)。

## 320px 首态测量

使用 Chromium 在 320×800 本地发布包中测量。每个主题使用新的简体中文浏览器上下文，阻断站外请求，页面加载后等待两帧，不滚动、不交互。数据包含导航和控件文字。完整扫描见[第 114 轮记录](../plans/interaction-redesign/checks/scan-results-2027-01-03-round114.json)，队列快照见[第 114 轮队列](../plans/interaction-redesign/checks/queue-2027-01-03-round114.csv)。

| 指标 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 首态非空白字符 | 766 | 622 |
| 可见段落或列表最长项 | 118 | 76 |
| 页面高度 | 2430px | 2250px |
| 根元素宽度 / 视口宽度 | 320px / 320px | 320px / 320px |
| 未标记自制控件 | 0 | 0 |

全站扫描覆盖396个主题，根级横向溢出和未标记自制控件均为零。队列为 C26 / D63 / E307，机械臂页从 C 阅读复核转入 E 轮换抽查。测量反映页面初态，不代表实际阅读量或学习成效。

![机械臂三关挑战在320px视口中的首态](evidence/robot-arm-challenge-round114-320.png)

![机械臂三关挑战在1280px视口中的首态](evidence/robot-arm-challenge-round114-1280.png)

## 自动化验证

- 机械臂桌面和移动专项共24项通过，覆盖三关顺序、错答重试、杆长变化、完成后重开、手动目标修改退出、详情键盘开合、320px布局和本机进度不变。
- `npm run check` 完整质量门禁通过，包含静态校验、桌面和移动浏览器回归、页面加载冒烟与发布浏览器组。
- 页面目录已重新生成并通过校验。归档后的 `openspec validate --all --strict` 与 `git diff --check` 在提交前再次执行。

代码提交 [Actions #53325649133](https://github.com/houjibo/knowledge-visual/actions/runs/53325649133) 七个作业全部成功。公开 `release-version.json` revision 为 `1081eb10981dcd2616b3eb759b0dac409704c68b`，`site_files_modified=false`。机械臂 HTML 和控制器的公开 SHA-256 均与本地一致。公网桌面和移动专项20项通过、4项按发布环境跳过，跳过项为文件直开和构建子路径测试。

## 未验收边界

浏览器测试不能替代真实手机和平板、完整屏幕阅读器听读及学习者试用。模拟保持理想二维两杆模型，不覆盖真实设备的机械、电气或安全限制，也不写入学科进度。
