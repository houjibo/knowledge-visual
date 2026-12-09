# CS2023算法领域逐项映射准备

接续[正式PDF来源准备](university-computer-source-preparation-2026-12-10.md)。这是来源定位、跨导航候选与映射规则的工作记录，不是五条已完成课程映射，不减少19个尚未完整映射的学科×阶段，也不计算覆盖率。原PDF指纹、正式版与草案边界沿用来源记录。

## 先固定映射规则

新增实际目视知识模型导言PDF5—6，并重看知识体系PDF257/259；累计已目视导言1—6、知识体系1/25—36/257—259，共22页，不声称两份PDF全部审核。官方[知识模型导言](https://csed.acm.org/wp-content/uploads/2024/04/1.3-Introduction-to-Knowledge-Model.pdf)5—6页明确知识单元内的主题编号跨CS Core、KA Core、Non-core连续，编号不表示学习顺序或先修；示例学习结果是描述性建议。正式映射据此分开：

- 主题来源键采用`AL-Foundational:11.a`这类知识单元加主题路径；另记正式版、正文印刷页/PDF页、CS Core/KA Core/Non-core。不能把整个单元、一个小项、一个示例学习结果或一小时混作同一条要求。
- 示例学习结果独立保存定位，如“AL-Foundational，CS Core示例结果1.a/1.b、2—4，印刷27—28”；本站诊断点使用另一个命名空间，不与主题条目相加。
- 核心表的Explain/Apply/Evaluate/Develop是推荐技能层级。解释是其他三类的先修，但不能把四类强制当作逐级打卡阶梯；实际提供的交互/解释证据须另记。运行某个函数或看到动画不等于达到Apply/Evaluate/Develop。
- 保存跨领域“See also”关系、共同课时和主来源位置；同一学习材料可关联多个来源主题，但不把同一要求在大学计算机与大学AI重复计数。其他16领域、扩展主题和真实实现/迁移继续保留。

来源存在需人工处理的对照差异：[知识体系](https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf)正文33页的AL-SEP有7个CS Core主题，Anonymity单列第3项；核心表259页有6项，将差分隐私并到公平性示例，后续编号亦不同。正文主题路径和核心表行不能按相同数字自动连接。核心表257页数组/ADT/常数复杂度组合行的技能栏为空，不从上一行或邻行猜填。原文树查找复杂度示例仍需算法/问题定义交叉核验；不能把它直接教成一般BFS/DFS为对数时间。

## 已静态核对的材料及剩余能力

本表连接实际HTML/模型与来源位置；只给待正式审计的有限证据，不授予大学单元partial/verified状态。较低学段的材料不因目录位置被丢弃，也不因关联大学来源就升级成大学课程已达成。

| 来源定位（正文页；核心表另列） | 已核材料 | 实际可用的有限部分与不足 |
| --- | --- | --- |
| AL-Foundational:5、6，26页；257页 | [大学栈与队列](../../computer/uni/stack-queue.html)、[模型](../../computer/uni/assets/stack-queue-model.js)、[既有验收](stack-queue-2026-11-12.md) | 六件有限取出/交错加入预测支持栈、队列抽象规则；没有双端队列、堆优先队列、实现选择与相应操作复杂度。数组`slice`复制不能当常数时间实现证据。 |
| AL-Foundational:11.a/11.b，27页；257页；AL-Strategies:1.a/1.b.ii，28页 | [高中顺序/二分查找](../../computer/high/search-strategies.html)、[模型](../../computer/high/assets/search-strategies-model.js)、[既有验收](high-search-strategies-2026-11-12.md) | 7/15项、有序/乱序、三种目标、访问计数和二分候选区间；支持有限策略对照，不足以给一般输入规模、最佳/平均/最坏情形或渐近紧界作证。 |
| AL-Foundational:11.a，27页；AL-Strategies:3，28页；AL-Models:6.a，31页 | [高中流程图](../../computer/high/algorithm-flowchart.html)、[模型](../../computer/high/assets/algorithm-flowchart-model.js)、[既有验收](high-algorithm-flowchart-2026-11-15.md) | 主动构造首次匹配的初始化/边界/比较/返回/递增/未命中处理，三个固定轨迹和有限终止解释；可作迭代与正确性先修，没有同题递归对照、循环不变量的一般证明或自由程序实现。模型可收至50项不代表页面让学习者自选任意输入。 |
| AL-Foundational:12，27页；257页；AL-Complexity:1.a/1.c，29页 | [小学相邻交换排序](../../computer/primary/adjacent-swap-sort.html)、[模型](../../computer/primary/assets/adjacent-swap-sort-model.js)、[既有验收](adjacent-swap-sort-2026-11-12.md) | 五张互异卡片、逐对比较/交换计数、轮末就位和无交换早停；是一个实际排序过程，不能据固定n=5推一般二次界，也没有稳定性/其他排序方法比较。 |
| AL-Strategies:1.b.iii，28页 | [高中最大公约数](../../computer/high/gcd-algorithm.html)、[模型](../../computer/high/assets/gcd-algorithm-model.js)、[既有验收](high-gcd-algorithm-2026-11-15.md) | 0—999整数及单零边界、余数步骤构造，正整数时对照余数轮数/成功减法次数；可作变规模缩减的例子，两个基本操作口径不同，不能把次数对照解释为真实运行时间或复杂度证明。 |
| AL-Foundational:8/13.a，26—27页；AL-Strategies:1.d，28页；258页 | [初中网络路径](../../computer/middle/network-paths.html)、[模型](../../computer/middle/assets/network-path-model.js)、[既有验收](network-paths-2026-11-13.md) | 固定五节点六边无向正代价图，比较最少跳数/指定总代价和断线不可达；模型按当前最佳代价排序前沿并扩展，但页面只显示最终路线的逐跳行走，不显示算法的前沿、松弛/定点过程或贪心正确性。不能把“走一条最优路线”当“逐步学习最短路算法”。 |
| AL-SEP:1/3/4/5，33页；259页按名称人工对照 | [初中身份与保密](../../computer/middle/identity-encryption.html)、[模型](../../computer/middle/assets/identity-encryption-model.js)；[最少数据推荐](../../ai/middle/data-minimization.html) | 有标识/凭据、安全假设、密钥泄露、固定推荐规则和不必要字段；可作安全/隐私/透明性的情境先修，不演算加密算法，不实现差分隐私，也未评价具体算法对不同群体的影响。加密符号不应误记为Non-core密码算法实现。 |
| AL-SEP:2，33页；AL-Complexity:1/5，29页的关联候选 | [初中数据来源覆盖](../../ai/middle/data-source-coverage.html)、[高中阈值代价](../../ai/high/threshold-errors.html) | 四组合覆盖及十二件工件误报/漏报代价有局部数据/目标对照；页面自己排除真实公平性与现实模型验证。数据覆盖不等于算法公平，误报/漏报代价也不是算法运行时间/空间取舍。 |

## 待补范围与实施顺序

AL的五个知识单元正文CS Core顶层主题数分别是13、3、5、6、7，共34个顶层定位号；这是本次按正文编号建立审计队列的组织计数，包含大量更细子项，既不是34条官方必修要求，也不与162知识单元、示例学习结果或课时相加。KA Core与Non-core另保留：基础单元14—22、策略4—5、复杂度6—9、计算模型7—14、AL-SEP第8项不能从后续清单消失。

先完成五单元中主题/子项、示例学习结果与技能栏的分离式清单，并逐项核跨导航候选；对未查范围保持未映射，不凭关键词无命中宣布全站missing。AL-Models的自动机/形式语言/可计算性和AL-Complexity的形式界/复杂性类/归约尚未有本轮确认的匹配材料；不能把站内条件机器人当自动机课程，把按钮状态当形式语言，或把某个有限循环终止当停机问题已解决。

下一运行小片可围绕查找的规模、基本操作及增长边界，沿用已独立准备的66048个有限预期，但先核正式映射：区分一次三路键比较、每次源代码比较、CPU指令和墙钟时间；一般上界/紧界与有限测量分开；明示有序前提、目标分布和预排序成本。至少保留n=0边界、顺序首项优于二分的反例、乱序破坏二分和平均情形分布，不复制大号固定动画冒充复杂度分析。当前无新页面、无新交互测试或覆盖增量。

## 基础数据结构与算法的机器可读来源树

在百分位数主线独立CI期间，重看已固定正式PDF的导言5—6、正文26—28及核心表257—258，页数不重复增加。新增[AL-Foundational来源树](../../openspec/changes/curriculum-source-gap-baseline/cs2023-al-foundational-source-tree.json)：22个顶层主题及27个有独立路径的子项，共49个来源定位结点，按CS Core/KA Core/Non-core保留；9个顶层示例学习结果及其子项另存，核心表中的技能关联再单列。它们只是组织清单，所有coverage_status仍为空，未据此新增partial、missing或verified，也不减少19个未完整映射学科阶段。

父项可能包含超出所列子项的语义范围，例如一般ADT操作不能被唯一子项“字典操作”替代；只保叶子会遗漏内容，把父子重复加总也会虚增分母。因此49个定位结点不是49条可独立相加的必修要求，示例结果/技能/共享课时均不混加。原文对uninformed DFS/BFS的对数量级例及对部分排序的pseudo-O(n)标签保为来源疑点，教学前须另核算法、规模/基本操作和输入条件；不静默改写来源或直接照搬为一般复杂度结论。

已校验来源树的唯一ID、父子双向闭合、层级一致、候选本地路径和两份PDF原指纹。静态重新核过栈/队列、高中查找、小学相邻交换及网络路径的相关候选，不将模型内部数组或优先前沿当学习者可见的数组/最短路算法教学。正式映射仍须把每个主题及子项的实际可见行为/质量与缺口逐一记录，其他四个AL单元和其余16领域继续待核；本次没有新页面或运行交互。
