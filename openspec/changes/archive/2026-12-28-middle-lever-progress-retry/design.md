# 设计

## 现状与缺陷

`common.js` 以顶层 `const PageProgress` 声明公共进度接口。杠杆控制器的重试路径改用 `window.PageProgress`，该属性不存在，因此接口调用结果为空。自动化已覆盖首次拒写和提示，却没有实际恢复存储后再重试。

## 实施方案

在控制器中通过安全的 `typeof PageProgress` 检查引用共享词法绑定。拒写状态仍显示“本次已达标，未保存”，使用 live status 播报并滚动到可视区。重试时调用原进度接口，并检查 `kv-physics-middle-progress` 中确实存在 `simple-machines`。浏览器用例先模拟一次拒写，再恢复原生 `Storage.prototype.setItem`，以键盘激活重试并检查实际 localStorage JSON、目标尺寸和视口位置。

不改练习计分、共享进度实现、历史页面区块或其它杠杆交互。

## 验证边界

红灯阶段在桌面和移动 Chromium 中复现重试失败。修复后需运行杠杆专项、初中物理模式切换回归、静态检查、严格 OpenSpec、完整发布检查并核对公开页面与资源。真实设备和屏幕阅读器测试仍未覆盖。
