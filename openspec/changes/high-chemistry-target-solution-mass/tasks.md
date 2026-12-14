## 1. 来源边界和合同

- [x] 1.1 记录 HS25 必修主题 1.5 与人教版必修第一册配液实验的原页/目录定位，并标明地区选用、教材版次和真实实验边界；`npm run check:static` 已验证记录链接可解析
- [x] 1.2 更新浓度能力的增量规格，运行 `openspec validate high-chemistry-target-solution-mass --strict` 验证场景和工件结构

## 2. 反向计算模型与界面

- [x] 2.1 为固定案例实现体积、物质的量和质量校验，运行 `node tests/solution-concentration-model.test.js` 验证正确、错误和格式边界
- [x] 2.2 在现有溶液浓度面板加入可保留独立草稿的目标练习，运行 `npx playwright test tests/browser/high-chemistry-solution-concentration.spec.js` 验证前向练习不回归且新流程可完成
- [x] 2.3 更新材料与课程映射记录；全量静态校验通过，主题 1.1 和学业要求第 5 条保持 `partial`，主题 1.5 保持 `unmapped`

## 3. 集成与发布准备

- [x] 3.1 运行 `npm run check`；静态与严格 OpenSpec、桌面/移动全量浏览器、开发站和发布包全页加载及发布回归均通过，退出码 0
- [ ] 3.2 复查差异、提交并推送固定变更；检查主分支 Actions 与公开部署结果，验证页面及模型资源与提交字节一致
- [ ] 3.3 完成本轮实际验收后归档 OpenSpec，运行 `npm run check:static` 和链接检查验证归档文档
