## 1. Behavior

- [x] 1.1 在模型加载成功后将计数约定、情形分析、增长分析与练习门槛包装为原生 disclosure，并保留进度状态和全部既有控件选择器
- [x] 1.2 实际轨迹结束后展开情形分析，四项情形成本全部正确后展开增长分析，不转移焦点或滚动页面
- [x] 1.3 增加桌面、320px、键盘、错误答案和静态资源回退覆盖
- [x] 1.4 运行大学查找成本原有浏览器回归并确认算法、记录和导航边界不变

## 2. Evidence and integration

- [x] 2.1 生成全站窄屏测量，更新队列和评估文档
- [x] 2.2 运行 `npm run check:browser-projects`、全量 `npm run check`、严格 OpenSpec、Markdown 链接和 `git diff --check`
- [x] 2.3 提交推送并验证 Actions、公开 revision 和目标资源。Actions #52766428265 七个作业成功，公开 manifest revision `7d56d06af658054c4c4415f543a294aabf00c7ec`，查找成本脚本公开 SHA 与本地一致。
