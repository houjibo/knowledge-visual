# 小学科学普通空气的观察与描述

本轮接续第一学段物质结构与性质的未映射项：CE25 扫描定位第 19 页 1.2／一至二年级第 3 项，描述空气的颜色、气味和状态。来源来自[公开扫描转载](https://www.yeyulingfeng.com/449834.html)；转载页本身称全文由网友提供，学校目录所列[修订本附件](https://fxzx.qpedu.cn/jhzx/kcjs/kcbz/511667.htm)访问返回 403。整本来源身份仍未核验，故本次只按已核读页作局部映射，不推算课程覆盖率。

## 现有证据与补充范围

既有材料页可让学生选择空气作为声音传播介质，另有密度题；两者不能证明学生描述过空气的可见特征、气味或状态。交叉表把该项保持为 `unmapped`。

在[材料的世界](../../science/materials.html)新增“观察空气”模式：学习者先为颜色、气味和状态各留一项初步记录；记录完整后才显示观察卡；提交后按错误项给线索，学习者可订正并对比初次与当前记录。气味项来自教师对通风普通室内环境的记录，活动不让儿童闻未知物、气体或容器，也不触发既有材料测验进度。

这只是屏幕上的描述与订正练习。颜色背景和容器示意、教师提供的气味文字及气态说明不证明学习者已实地观察；特别是气味没有通过屏幕感官核实。交叉表的内容项和学业要求诊断仍为 `partial`；教师指导下的真实安全观察、学习者口述或图形记录与课堂表现仍待补证。

## 回归与画面复核

新浏览器用例在桌面 1280px 与窄屏 320px 各覆盖完整流程：空记录不能显示卡片；三项错误选择收到逐项提示；改正后同时保留初次与当前记录；未知样本安全提示可见；页面无横向溢出，既有 `materials` 进度不变。重置路径另行检查。两种视口的最终画面已实际查看，见下图。

![1280 像素桌面空气观察订正记录](evidence/primary-science-air-observation-1280.png)

![320 像素窄屏空气观察订正记录](evidence/primary-science-air-observation-320.png)

浏览器测试结果、图片与页面资源指纹见 [结构化验收记录](primary-science-air-observation-2026-12-15.json)。本轮不宣称实物观察或学习者达成。

## 主线与公开验收

实现提交 [`a26a0eac`](https://github.com/houjibo/knowledge-visual/commit/a26a0eacd44cbe18686c3b4e66f48ffa13e86f5a) 已推送至 `main`。[Project checks 运行](https://github.com/houjibo/knowledge-visual/actions/runs/49407579966) 的核心检查、桌面与移动浏览器矩阵、构建、部署及部署后验收全部通过。公开 `release-version.json` revision 与实现提交一致，`site_files_modified` 为 `false`。

在[公开材料页](https://houjibo.github.io/knowledge-visual/science/materials.html)运行同一专项，桌面和 320px 项目共 4 项通过。`science/materials.html`、`science/assets/common.js` 和 `science/assets/paper-box-design.js` 的公开字节 SHA-256 均与本地版本一致。课程来源与真实课堂观察的限制不因技术发布而改变。

归档文档提交 [`65b1f135`](https://github.com/houjibo/knowledge-visual/commit/65b1f13590bf5ad7098edbd4ee5a7531ff9160c2) 的[主线 Actions](https://github.com/houjibo/knowledge-visual/actions/runs/49412909110) 和部署后验收全部成功。公开 release revision 匹配该文档提交，`site_files_modified` 为 `false`；评估记录、OpenSpec 提案/设计/任务/规格及索引等 9 份文档均与该提交的 GitHub 原始文件逐字节一致。
