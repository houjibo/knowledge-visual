## 1. Reproduce and specify

- [x] 1.1 根据交互审计复现重置残留，并添加重置、非法输入、首答、键盘回归测试
- [x] 1.2 核对三类滴定平衡边界并定义显示条件与进度契约

## 2. Implement the learning path

- [x] 2.1 建立独立滴定模型并验证强强、弱酸强碱、强酸弱碱的初态、半当量与等当量值
- [x] 2.2 让曲线、等当点、动画读数和重置共用模型输出，并补充有限状态边界
- [x] 2.3 校验计算输入，清除陈旧结果，定位错误并验证订正后可重算
- [x] 2.4 合并题目渲染与首答登记，提供重新挑战和存储失败重试
- [x] 2.5 将页签、模式与题目操作改为键盘可达语义控件，验证窄屏与直开

## 3. Verify and record

- [x] 3.1 运行模型与桌面、移动、320px、直接文件和发布子路径回归
- [x] 3.2 登记浏览器测试、证据、交互覆盖与风险变化，并运行 `npm run check:static`
- [x] 3.3 严格校验通过。修复版 `114574231e286cba1f7b659869d51783c5313d8f` 已推送；Actions [#51957170919](https://github.com/houjibo/knowledge-visual/actions/runs/51957170919) 的七个作业全部成功。公开 manifest revision 匹配且 `site_files_modified=false`；滴定页 HTTP 200，40,419 字节，SHA-256 `b82b04e2685504a24294c27af33ce3269c78bf3e99b0a3d1ab763ba588105c8d` 与本地一致。

## 4. Archive verification

- [x] 4.1 OpenSpec 已归档至 `2026-12-26-university-titration-reliability`。归档后 `CI=1 npm run check:static`、严格 OpenSpec 530 项、Markdown 3,293 个文件/4,308 条链接、交互覆盖和浏览器项目收集均通过。桌面与移动各收集 2,647 项。
