# 高中相互作用任务优先与测验首答计分

## 范围

改造 `physics/high/interactions.html` 的五种模式提示、定义与规律展开方式、八个滑杆命中高度和六题练习的首答计分。保留题目及答案、模式参数、已有 Canvas 与 `interactions` 进度键。

## 基线

改前新增桌面专项 9 项全部失败，覆盖缺少模式任务、解释初始展开、练习答案重复计分、前后题状态丢失、首答门槛和窄屏操作目标。已有队列记录的 320px 初态为 178 个可见字符、1,039px 页面高度、无横向溢出。原生范围控件实测命中高度约 6px。

## 改造

- 五个模式各显示一句与画布或参数相连的可执行提示，先给观察、预测或调节动作。
- 力类型定义、合力规律、分解原理和平衡方法改为原生折叠区，默认收起。
- 八个滑杆扩展至 44px 高的触摸与键盘命中区域，用细轨道和清晰滑块保留原有视觉比例，垂直页面滚动仍可继续。
- 每题保存会话内首答和最近选择。订正可继续操作，反馈会说明首答计分规则，离题再返回时恢复最近答案。
- 仅三道不同题的正确首答写入既有 `interactions` 键。拒绝存储时提示本次未保存。

## 验证

- 新专项桌面与移动共 20 项通过。既有模式控件、滑杆可访问值、平衡计算和练习回归共 40 项通过。
- 320px 下五种模式均无横向溢出，所有可见滑杆与主要操作至少 44px 高。首态可见字符由 178 降至 156，减少 12.4%；页面高度由 1,039px 降至 917px，减少 11.7%。
- 五种模式在 390px 的测量如下。

| 模式 | 可见字符 | 页面高度 | 横向溢出 | 最小操作高度 |
|---|---:|---:|---:|---:|
| 力的分类 | 156 | 907px | 0px | 44px |
| 力的合成 | 178 | 1,026px | 0px | 44px |
| 力的分解 | 187 | 1,040px | 0px | 44px |
| 共点力平衡 | 195 | 1,086px | 0px | 44px |
| 互动练习 | 190 | 1,190px | 0px | 44px |

- 五张 390px 浏览器截图已查看，分别见[力分类](../plans/interaction-redesign/images/high-interactions-force-types-390-2026-12-25.png)、[力合成](../plans/interaction-redesign/images/high-interactions-force-compose-390-2026-12-25.png)、[力分解](../plans/interaction-redesign/images/high-interactions-force-decompose-390-2026-12-25.png)、[共点力平衡](../plans/interaction-redesign/images/high-interactions-force-equilibrium-390-2026-12-25.png)和[互动练习](../plans/interaction-redesign/images/high-interactions-force-quiz-390-2026-12-25.png)。

## 验收结果

本地完整项目检查通过，桌面 2,628/2,630、移动 2,617/2,630 项通过，15 项按配置跳过；430 项全页冒烟和发布分组 1,741、22、2、4 项通过。归档前严格 OpenSpec 529 项、3,275 个 Markdown 文件和 4,271 条本地链接通过。归档后再次运行静态检查、严格 OpenSpec 529 项和链接检查，3,276 个 Markdown 文件及 4,271 条本地链接全部通过。

提交 `b1bc58ca` 的 [Actions #51654017950](https://github.com/houjibo/knowledge-visual/actions/runs/51654017950) 桌面、移动、发布和部署复验全部成功。公开 `release-version.json` revision 为 `b1bc58ca38821535394eb98447b9545130f99adc`，`site_files_modified` 为 `false`；公开 `physics/high/interactions.html` SHA-256 为 `8b73397024b072e624d36b1c56842f0d1132e944b79d34b2bdd3643e3e7df165`，与本地文件一致。

真实手机、完整屏幕阅读器和学习者试用尚未开展。课程映射与题目答案未改。
