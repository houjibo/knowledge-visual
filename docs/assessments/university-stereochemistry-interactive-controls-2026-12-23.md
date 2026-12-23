# 大学立体化学先操作与控件语义

## 范围

本片覆盖 `chemistry/uni/stereochemistry.html` 的四个主题、乳酸/丙氨酸/溴氯氟甲烷选择、R/S 构型、异构体关系、三个参数滑杆和练习答案。分子数据、绘图模型、题序、首次作答判定和进度键未改。

## 发现与调整

- 主题和三组实验选择原先是可点击 `div`。现在均为具名原生按钮，以 `aria-pressed` 暴露互斥选择状态，键盘触发后焦点保留。练习答案改为原生按钮，选项状态和反馈播报同步。
- 分子旋转角度、R/S 观察角度和异构体翻转进度现与可见标签关联。方向键调整会同步可见度数/百分比、`aria-valuetext` 和既有画布。
- 三个实验开头新增短任务提示，帮助学生先旋转、选样品或拖动进度。CIP、手性和异构体定义仍完整保留，现默认收起。
- 320px 同一浏览器比较中，首态可见字符由 211 降至 164，减少约 22.3%；页面高度由 1,216px 降至 1,085px。页面无横向溢出，可见按钮目标至少 44px。

## 验证

- 实现前专项 6 项全部复现控件语义、滑杆标注、长定义首态和任务入口缺失。实现后桌面与移动各 6 项通过，共 12 项。
- 回归覆盖四个主题按钮、三组模式按钮、三个滑杆可访问名称和值、任务提示与定义展开、练习答案状态播报及 320px 控件边界。
- `npm run check:static` 通过，浏览器项目收集为桌面/移动各 2,562 项。最近一次完整检查日志显示 5,109 项浏览器回归通过、15 项按配置跳过、430 项页面冒烟通过，发布分组通过 1,673、22、2、4 项。`openspec validate --all --strict` 归档前通过 522 项。
- 提交 `3c2a6e327f2e5e2fa95e5ce0d2ca268920f766d3` 的 [Actions #933](https://github.com/houjibo/knowledge-visual/actions/runs/51300649833) 检查、发布和部署验证均成功。公开 manifest revision 一致，`site_files_modified` 为 `false`，公开页面 SHA 与本地同为 `7f86688e80c652a7761df567d98b7ce36fe7ff2ad041396ffcb8aa9e082ce3d8`。
- 390px 三个实验状态已浏览器实看，见[手性中心](../plans/interaction-redesign/images/university-stereochemistry-chiral-390-2026-12-23.png)、[R/S 标记](../plans/interaction-redesign/images/university-stereochemistry-rs-390-2026-12-23.png)和[异构体关系](../plans/interaction-redesign/images/university-stereochemistry-isomer-390-2026-12-23.png)。
- 页面 SHA-256 为 `7f86688e80c652a7761df567d98b7ce36fe7ff2ad041396ffcb8aa9e082ce3d8`。专项测试 SHA-256 为 `bd181663734069e24b367cfe438f542df1db16b0e37cbbbb70dfab0f0e7ecf5a`。


## 边界

模拟视口和自动化键盘回归不替代真实手机、屏幕阅读器及学习者试用。既有绘图和化学教学模型没有重新审订。页面继续保留 B 类。

全量命令的所有测试阶段均产出通过汇总，但外围 zsh 收集命令在结束时因我使用只读特殊变量名 `status` 返回 1。该包装错误不来自项目检查阶段，已在有机机理报告中如实记录。
