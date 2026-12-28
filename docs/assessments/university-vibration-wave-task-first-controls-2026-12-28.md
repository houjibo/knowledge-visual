# 大学振动与波任务优先与交互复核

本轮按建议队列复核大学振动与波页面，覆盖简谐振动、阻尼与受迫振动、相位关系、共振现象和波动传播五个主题。

## 改动

- 五个模式使用原生按钮语义页签，支持方向键、Home 和 End。手机页签横向滑动，保留桌面一行布局。
- 每个主题先呈现一条可执行任务，原理与公式默认收起。12 个范围控件关联可见标签，动态播报当前值。
- 五个 Canvas 加入描述性替代文本和读数摘要。相位改为手动拖动相位角观察，避免对静态曲线持续重绘。
- 只让活动主题运行动画，离开主题后停止。暂停按钮和横波/纵波选择同步暴露 pressed 状态。系统减少动态效果时不自动循环，参数仍可触发静态重绘。
- 手机 Canvas 保持 520px 绘图区并在可聚焦区域内横向查看。网页整体仍不横向溢出。原有浏览五个主题后记录 vibration-wave 进度的条件保持不变。

## 屏宽测量

使用同一 Chromium、静态服务和 800px 视口高度。字符数是 document.body.innerText 去除空白后的长度，默认折叠的解释不计入。页面高度为 document.documentElement.scrollHeight，不代表阅读时长或学习效果。

| 模式 | 320px 字符 改前 → 改后 | 320px 高度 改前 → 改后 | 390px 字符 改前 → 改后 | 390px 高度 改前 → 改后 | 320px / 390px 横溢 | 最小控件高度 |
|---|---:|---:|---:|---:|---:|---:|
| 简谐振动 | 192 → 171 | 1401 → 1456px | 192 → 171 | 1211 → 1320px | 0px / 0px | 44px |
| 阻尼与受迫 | 217 → 160 | 1494 → 1465px | 217 → 160 | 1296 → 1296px | 0px / 0px | 44px |
| 相位关系 | 223 → 135 | 1649 → 1251px | 223 → 135 | 1597 → 1115px | 0px / 0px | 44px |
| 共振现象 | 195 → 165 | 1392 → 1406px | 195 → 165 | 1201 → 1191px | 0px / 0px | 44px |
| 波动传播 | 190 → 146 | 1433 → 1432px | 190 → 146 | 1233 → 1295px | 0px / 0px | 44px |

五个模式的首态字符分别减少约 11%、26%、39%、15% 和 23%。简谐、共振与波动页高小幅增加，主要来自更大的触控区域和较易阅读的手机画布。320px 下操作面板顶部位于页面约 539 至 572px。1280px 下各 Canvas 完整可见且无内层横向滚动。

## 截图

改前截图记录五个主题的 320px 基线。改后截图覆盖 320px、390px 和 1280px。

- 改前 320px
  - [简谐振动](evidence/university-vibration-wave-shm-320-baseline-2026-12-28.png)
  - [阻尼与受迫](evidence/university-vibration-wave-damped-320-baseline-2026-12-28.png)
  - [相位关系](evidence/university-vibration-wave-phase-320-baseline-2026-12-28.png)
  - [共振现象](evidence/university-vibration-wave-resonance-320-baseline-2026-12-28.png)
  - [波动传播](evidence/university-vibration-wave-wave-320-baseline-2026-12-28.png)
- 改后 320px、390px 与 1280px 各模式截图
  - [简谐振动 320px](evidence/university-vibration-wave-shm-320-2026-12-28.png) · [390px](evidence/university-vibration-wave-shm-390-2026-12-28.png) · [1280px](evidence/university-vibration-wave-shm-1280-2026-12-28.png)
  - [阻尼与受迫 320px](evidence/university-vibration-wave-damped-320-2026-12-28.png) · [390px](evidence/university-vibration-wave-damped-390-2026-12-28.png) · [1280px](evidence/university-vibration-wave-damped-1280-2026-12-28.png)
  - [相位关系 320px](evidence/university-vibration-wave-phase-320-2026-12-28.png) · [390px](evidence/university-vibration-wave-phase-390-2026-12-28.png) · [1280px](evidence/university-vibration-wave-phase-1280-2026-12-28.png)
  - [共振现象 320px](evidence/university-vibration-wave-resonance-320-2026-12-28.png) · [390px](evidence/university-vibration-wave-resonance-390-2026-12-28.png) · [1280px](evidence/university-vibration-wave-resonance-1280-2026-12-28.png)
  - [波动传播 320px](evidence/university-vibration-wave-wave-320-2026-12-28.png) · [390px](evidence/university-vibration-wave-wave-390-2026-12-28.png) · [1280px](evidence/university-vibration-wave-wave-1280-2026-12-28.png)

## 验收与边界

- 改前新增的 8 个桌面场景中 7 个按预期失败，覆盖语义页签、任务与说明、控件名称、模式摘要和动画循环。桌面布局场景原本已通过。
- 改后桌面与移动专项共 16 项通过，包含键盘页签、进度行为、12 个范围控件、状态按钮、动画暂停与恢复、相位静态观察、减少动态效果和五模式窄屏检查。
- 自动化截图已检查。真实手机、完整屏幕阅读器测试和学习者试用尚未完成。页面高度或自动化通过率不代表学习效果。

## 公开交付

当前主线 revision `e8f55645b45dfde4f34e3e728211f1df1c882de3` 的 Actions [#52309772601](https://github.com/houjibo/knowledge-visual/actions/runs/52309772601) 全部作业成功。公开 manifest 与当前 revision 一致，`site_files_modified=false`；振动与波页 SHA-256 为 `2d6bbd3c1c36cc9b57c5b0c1551871dc9a2de09171a97fec1c299a834595f71b`，共享 `common.js` 为 `0a901081d12eebe792248fdf918f4cc016051d8ea24723a720fdacbecf6c95496`，`nav.js` 为 `124874240a0f9c811de5a7cc4e6d66edd5147040f1bf62775e08f5d934758cfb`，均与本地相同。真实手机、完整屏幕阅读器人工测试和学习者试用仍待核验。
