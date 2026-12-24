# 大学常微分方程先操作与控件复核

## 范围

本轮改造 `math/uni/ode.html` 的六个主题入口、方向场方程选择、数值方法、应用模型、六个滑杆、Canvas 摘要、三道测验题和 320px 窄屏体验。保留解法和方程、题目答案、参数范围、进度键 `ode` 以及两题正确的完成门槛。

## 基线

10 项桌面回归改前全部失败。入口和内部选项使用 `div`，滑杆没有关联名称，说明长段展开，测验换主题会重置状态，Canvas 没有可访问摘要。初始队列扫描为 254 个可见字符、1,336px 高度；初始概念面板无横向溢出，但 320px 进入方向场后实测横向溢出 57px。

## 当前实现

- 六个主题使用原生标签页和方向键/Home/End 导航。
- 方向场模型、数值算法、应用模型改为原生按钮并同步当前选择。
- 六个滑杆关联可见名称和单位或语境化播报。输入会更新读数和画布。
- 每种学习模式先给短任务，解释通过可键盘展开的折叠区查看。数值算法、方向场和应用模型切换时，选中状态、方程或精度信息及 Canvas 摘要同步。
- Canvas 描述当前模型或数值方法。测验按题保留首答与反馈，可往返回看，达到原阈值后继续记入 `ode`。
- 修复 320px 方向场布局溢出，增大主题和实验控制目标。

## 验证状态

改后专项桌面/移动 22 项通过。320px 六个主题面板无横向溢出，可见按钮和滑杆高度至少 44px。初态可见字符从 254 降至 143，减少 43.7%；页面高度从 1,336px 降至 851px。分面板测量如下。

| 主题 | 可见字符 | 页面高度 |
|---|---:|---:|
| 概念 | 143 | 851px |
| 方向场 | 210 | 1,082px |
| 数值方法 | 200 | 1,010px |
| 相平面 | 187 | 1,028px |
| 应用 | 175 | 1,007px |
| 练习 | 219 | 1,197px |

六张 390px 浏览器截图已实际查看，分别见[概念](../plans/interaction-redesign/images/university-ode-concept-390-2026-12-25.png)、[方向场](../plans/interaction-redesign/images/university-ode-field-390-2026-12-25.png)、[数值方法](../plans/interaction-redesign/images/university-ode-numeric-390-2026-12-25.png)、[相平面](../plans/interaction-redesign/images/university-ode-phase-390-2026-12-25.png)、[应用模型](../plans/interaction-redesign/images/university-ode-application-390-2026-12-25.png)和[练习](../plans/interaction-redesign/images/university-ode-quiz-390-2026-12-25.png)。严格 OpenSpec 已通过。浏览器项目清单为每端 2,620 项，指纹 `f9fae098d0a3c3921a6b5e0ccc2860d6468f66cb38e55b8b3916e665656ac2ae`。静态检查、完整项目回归均通过。完整回归中桌面 2,618/2,620、移动 2,607/2,620 项通过，15 项按配置跳过；430 项全页冒烟和发布分组 1,731、22、2、4 项通过。严格 OpenSpec 528 项、3,269 个 Markdown 文件和 4,262 条本地链接通过。提交 `839e8426` 的 [Actions #51636607828](https://github.com/houjibo/knowledge-visual/actions/runs/51636607828) 与部署后检查全部成功。公开 revision 与提交一致，`math/uni/ode.html` 公开 SHA-256 和本地均为 `4568d45ede25ddd5eddfc102d446500e8c9966fbd94e00ea51a512964589712a`。OpenSpec 已归档。归档后静态检查、严格 OpenSpec 528 项、3,270 个 Markdown 文件和 4,262 条本地链接复核通过。

真实设备、完整屏幕阅读器、学习者试用及 ODE 教学内容审订未覆盖。
