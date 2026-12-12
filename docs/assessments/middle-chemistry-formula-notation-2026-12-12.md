# 氯化钠的离子比与分子的原子个数

在原有页面上，各选两个钠和氯会得到 Na₂Cl₂、正负价相抵以及“有效的化学式”的肯定反馈。先在桌面和 320 像素宽的公开版本复现，再将构建任务改为检验指定物质的化学式。[原始观察记录](middle-chemistry-composition-adjacent-2026-12-12.json) · [当前观察记录](middle-chemistry-formula-materials-2026-12-12.json)

| 对照物质 | 两种输入 | 学习者应读出的区别 |
| --- | --- | --- |
| 氯化钠 | Na₂Cl₂、NaCl | 两种计数的代数和均为 0。Na⁺ 和 Cl⁻ 的最简比是 1∶1，写作 NaCl。两个化学式单位可写作 2NaCl。 |
| 过氧化氢 | HO、H₂O₂ | 氢取 +1、氧取 −1，两种计数的代数和均为 0。一个过氧化氢分子含 2 个氢原子和 2 个氧原子。 |
| 水 | 保留上一步计数，再减少一个氧 | 切换到水时氧取 −2。保留 H₂O₂ 计数的代数和为 −2，修正为 H₂O 后为 0。 |

构建器也保留自由组合。此时学生可用卡片上的示例化合价计算代数和，具体物质及其组成仍需资料确认。数量图用条长和文字显示各元素个数，旁边直接给出该元素对代数和的贡献。[化学式与分子组成](https://openstax.org/books/chemistry-2e/pages/2-4-chemical-formulas) · [离子化合物的化学式](https://openstax.org/books/chemistry-2e/pages/2-6-ionic-and-molecular-compounds) · [过氧化氢中的氧](https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch10/group6.php)

质量计算中，氯化钠与碳酸钙采用相对式量，分别为 58.5 和 100。二氧化碳和葡萄糖采用相对分子质量，课堂取值计算结果为 44 和 180。葡萄糖分子保留 6 个碳、12 个氢、6 个氧，共 24 个原子。

## 局部验证与差距

修订后的候选提交 `4e249f8` 有 14 项相关浏览器用例通过，包括四项新行为在两种视口的检查和既有模式切换。实际查看了两种视口的十张最终画面，另在 717 个运行文件组成的发布包上走通桌面文件直开和窄屏子路径。原有测验答对三题可记录完成，单独构建化学式不会授予进度。

本次加强了内容 3.2.3 与主题三学业要求第 2 段的部分材料。学生在新物质上的独立书写、根据标签列式求解并比较含量，仍是后续缺口。来源分项、学业要求的分母及状态保持原有记录。固定集成提交的完整测试和线上验收另行记录。[内容对照](../plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json) · [学业要求](../plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json)

## 公开验收

固定提交 `c2f21bc` 的功能回归通过 4125 项，另有 15 项按既有配置跳过。开发站和发布包各加载 423 页，发布契约 22 项，发布检查 80 组。主分支七项 CI 成功，44 个关联文件与线上字节逐一吻合。桌面和 320 像素视口共通过 8 个正常操作用例，另走完两条观察流程，实际查看 10 张新画面。[源提交的检查和发布](https://github.com/houjibo/knowledge-visual/actions/runs/48869784808)

归档文档 `8b266c3` 的独立七项 CI 已通过，44 个公开文件与该提交吻合。[归档文档的检查和发布](https://github.com/houjibo/knowledge-visual/actions/runs/48874018338)
