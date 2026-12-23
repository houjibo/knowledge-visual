# 大学波谱导航与参数交互

## 范围

本片覆盖 `chemistry/uni/09-spectroscopy.html` 的四个主入口、IR/NMR/MS 模式和样品选择，以及六个范围滑杆。练习答案、题库和课程完成规则没有改动。

## 发现与调整

- 页面入口、模式和样品选择原先使用 `div`，无法通过 Tab/Enter/空格自然操作，也不暴露所选状态。它们现在使用具名原生按钮，每个互斥组通过 `aria-pressed` 更新状态，键盘焦点留在触发按钮上。
- 六个范围滑杆原有可见文字没有关联输入。已建立 `label for` 关系，并为力常数、原子质量、磁场和卤素/邻氢数同步单位或计数说明。键盘调整时可见读数、`aria-valuetext` 和图形共用同一输入。
- 调整 IR 力常数/原子质量会调用振动绘图。回归发现原绘图函数读取未定义的 `H` 而抛出异常，现从画布取得高度并由页面错误断言覆盖。
- 四个入口、三类光谱模式和样品按钮目标至少 44px。320px 下各模式可见控件不越界，页面没有横向溢出。

## 验证

- 新专项桌面与移动各 3 项通过，共 6 项。覆盖键盘入口/模式/样品选择、单一按下状态、六个滑杆标签和单位播报、可见读数更新、焦点保留及 320px 布局。
- `npm run check:static` 通过。页面库存档已按语义按钮更新。
- 完整 `npm run check` 通过。5,075 项浏览器回归通过，15 项按配置跳过；430 项页面加载冒烟通过。发布浏览器分组分别通过 1,656、22、2、4 项。
- 浏览器项目收集核对为桌面 2,545、移动 2,545，共 5,090 项。
- `openspec validate --all --strict` 通过，519 项均有效。
- 390px 模式页已实际查看，见[红外振动参数](../plans/interaction-redesign/images/university-spectroscopy-vibration-390-2026-12-23.png)和[核磁自旋参数](../plans/interaction-redesign/images/university-spectroscopy-nmr-slider-390-2026-12-23.png)。
- 页面 SHA-256 为 `c29cdd506317546f3b2cdff500a90e0e144b2dacc8a10935e543aed5c39be564`。专项测试 SHA-256 为 `ad1a8c29172a003f9ca0cb9bf747e78607a6b971498a1189a62c2722de8063ba`。
- 提交 `edf1478b96b7f34185ff6034502de1c67a7a6da0` 的 GitHub Actions 工作流 [#929](https://github.com/houjibo/knowledge-visual/actions/runs/51280705803) 已成功。公开 release manifest 指向该 revision，公开页面 SHA 与本地页面完全一致。

## 边界

结构鉴定练习的答案选项仍为自制 `div` 控件，本片没有覆盖其键盘答题、首次作答计分或完整读屏体验。原理长段与参考表仍常显，后续还需安排任务优先与按需阅读。模拟视口不能代替真实手机、屏幕阅读器和学习者试用。页面继续保留 B 类。
