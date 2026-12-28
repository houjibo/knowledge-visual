# Design

## Context

大学静电场页用 `.tabs` 容器、五个 `div.tab` 和 `switchTab` 的 active class 控制五个 `.section`。页面的电场、高斯定理、电势、电容和测验模块保持独立。本变更只影响主题入口和面板可见性。

## Goals / Non-Goals

**Goals:**

- 让五个主题可由键盘聚焦、切换并被辅助技术识别。
- 让小屏主题按钮保持可触控且不造成页面横向溢出。
- 回归确认现有互动脚本仍能初始化和运行。

**Non-Goals:**

- 不改变静电场计算、图表内容、参数边界、动画节奏或测验规则。
- 不声称完成真实手机或屏幕阅读器听读验收。

## Decisions

- 使用原生 `button` 并赋予 `tab` 语义，容器使用具名 `tablist`，五个 section 使用 `tabpanel`。原生按钮提供 Enter 和 Space 激活。
- 用 roving `tabindex` 保持唯一 Tab 停靠点。左右方向键循环，Home/End 到达首尾，切换时同步 selected、active class 与 `hidden`。
- CSS 设置 44px 最小高度、继承字体和清晰的键盘焦点边框，保留现有颜色与换行布局。
- 复用既有 `switchTab`，保留其余页面脚本和 Canvas 初始化顺序。

## Risks / Trade-offs

- [隐藏面板仍需供键盘焦点和辅助技术正确区分] → 每次切换同步 `hidden`、`aria-selected` 和 roving `tabindex`，浏览器测试检查关系与可见性。
- [原生按钮默认字体或颜色改变视觉] → 显式继承字体和主题文字颜色，专项检查窄屏布局。

## Migration Plan

无需迁移数据。功能提交部署后，检查公开 manifest revision 与静电场页面字节；若部署异常，回滚该实现提交。
