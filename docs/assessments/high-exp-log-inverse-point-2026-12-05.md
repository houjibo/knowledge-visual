# HS25 同底数指数对数反函数自主点对增量

核查日期：2026-12-05。范围为 [PEL-07 映射](../plans/curriculum-crosswalks/high-math-power-exponential-log-hs25.json) 的局部学习任务，不代表整条已验证。

## 依据与缺口

课程要求知道同底数指数与对数互为反函数，定位为 HS25 印刷页 20 的（3）③，版本见[单元来源核查](high-exp-log-general-base-plotting-2026-12-05.md)。数学关系另核 [OpenStax 对数图像](https://openstax.org/books/precalculus-2e/pages/4-4-graphs-of-logarithmic-functions)与[对数定义](https://openstax.org/books/precalculus-2e/pages/4-3-logarithmic-functions)。原动画底数固定为 2，没有学习者自选点构造任务。

## 本轮行为

沿用现有有限合法底数及自主描点，取最新核对点的函数值，让学习者自填同底数反函数的交换点，并判断原值域成为反函数定义域。非零坐标容许相对误差 1e-6，零坐标绝对误差 1e-8，页面公开规则。使用核对值而非原近似输入，避免近似误差被当作恒等式。正确后提供定义域、同底数条件及 y=a^x ⇔ x=logₐy 的解释；等长线性轴显示圆点 A 和方点 B、y=x，并有文字坐标。有限点不作为全局互逆证明。新点、切换和重置清除旧结果。

## 验证

- 模型覆盖增长、衰减、近 1 与极端底数，双向交换、正坐标约束、错误/缺项/非有限、特殊点和近似原输入。
- 新专项 6 项、原一般底数专项 10 项均通过，含桌面/移动、320px 键盘、文件直开和发布子路径。已查看窄屏反馈及对称图；修复 SVG 隐藏属性未移除和继承最小宽度造成的整页溢出，新增成功后可见断言，窄屏图改为可键盘局部滚动。
- 首轮本地全量与 [Actions 47480707938](https://github.com/houjibo/knowledge-visual/actions/runs/47480707938) 暴露旧换底测试的按钮模糊匹配：新增按钮后同时匹配页签与核对按钮。已将旧导航断言改为精确匹配；换底与新点对专项桌面/移动共 18 项通过。未降低页面行为验收要求。
- 修正提交 `ee8c1e64e8dc8d01080c63d9abf2aa49d0b860d8` 的 [Actions 47481407419](https://github.com/houjibo/knowledge-visual/actions/runs/47481407419) 七项任务全部成功，包括两端浏览器、核心、汇总、构建、部署和部署后验证。
- 公网 `release-version.json` revision 匹配该提交且 `site_files_modified=false`；页面和模型脚本与本地逐字节一致。线上点对和换底专项共 14 项通过、4 项按配置跳过（本地文件和发布服务情境）。
- 修正后 `CI=1 npm run check` 完整门禁退出码 0：静态、课程映射、项目覆盖与严格 OpenSpec（353 项）通过；功能浏览器 3156 项通过、8 项按配置跳过；421 页全站冒烟、22 项发布情境、421 页发布复测及所有逐项发布回归通过，含点对所在的四组专项合计 18 项发布子路径桌面测试。

本条仍为部分覆盖；开放代数解释、真实学习者迁移、真实设备及完整屏幕阅读器尚未验证。

行为见[本轮 OpenSpec](../../openspec/changes/archive/2026-12-05-high-exp-log-inverse-point-construction/proposal.md)。
