## 1. 来源边界和合同

- [x] 1.1 记录 HS25 必修主题 1.5 与人教版必修第一册配液实验的原页/目录定位，并标明地区选用、教材版次和真实实验边界；`npm run check:static` 已验证记录链接可解析
- [x] 1.2 更新浓度能力的增量规格，运行 `openspec validate high-chemistry-target-solution-mass --strict` 验证场景和工件结构

## 2. 反向计算模型与界面

- [x] 2.1 为固定案例实现体积、物质的量和质量校验，运行 `node tests/solution-concentration-model.test.js` 验证正确、错误和格式边界
- [x] 2.2 在现有溶液浓度面板加入可保留独立草稿的目标练习，运行 `npx playwright test tests/browser/high-chemistry-solution-concentration.spec.js` 验证前向练习不回归且新流程可完成
- [x] 2.3 更新材料与课程映射记录；全量静态校验通过，主题 1.1 和学业要求第 5 条保持 `partial`，主题 1.5 保持 `unmapped`

## 3. 集成与发布准备

- [x] 3.1 运行 `npm run check`；静态与严格 OpenSpec、桌面/移动全量浏览器、开发站和发布包全页加载及发布回归均通过，退出码 0
- [x] 3.2 复查差异、提交并推送固定变更；主分支 Actions #49261537396 与部署后验证成功，公网页面及模型资源与 revision `320d53805795a08d60991da24d2df249cda0d975` 字节一致
- [x] 3.3 完成本轮实际验收后归档 OpenSpec；归档后 `npm run check:static`（含 Markdown 链接检查）通过
