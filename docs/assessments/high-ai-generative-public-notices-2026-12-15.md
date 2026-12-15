# 高中生成式 AI 与公共通知

[高中人工智能练习](../../ai/high/generative-public-notices.html)补充指南高中认知段的生成式技术特点和社会影响。2025 年[人工智能通识教育指南](https://jyj.pingliang.gov.cn/ztjj/plsjyxxh/art/2025/art_9fb21e7b148a4c3d9b7db60727caff5a.html)将该段与智慧城市等国家战略应用联系起来。国务院[新一代人工智能发展规划](https://app.www.gov.cn/govdata/gov/201707/20/408540/article.html)提出智慧城市与社区公共服务信息系统方向。该规划说明方向，具体公交情境由本站虚构。

## 学习任务

学生阅读 8 路临时停靠的虚构来源卡，查看有无来源的两份预写样例，判断生成文字与分类标签的区别。无来源样例中的全天、西门站和新增直达班次均无依据。学生核对来源，选择交给负责人员审核的版本，并解释错误站点可能导致乘客错过班次。

[NIST 术语](https://csrc.nist.gov/glossary/term/generative_artificial_intelligence)说明生成模型产生衍生内容。附来源有助于核对，输出仍可能出错。本页没有连接模型或公共服务系统，不会发布通知。

## 映射与边界

此前[高中指南审查](high-ai-judgment-tradeoffs-2026-12-15.md)的认知段只有同学段计算机辅助材料。本轮为认知段增加一项直接材料，记为 partial。其他战略场景、真实系统效果和学习者达成仍待核。指南段落与国家课程编号要求分开记录。

## 验证

模型检查 16 组答案组合。桌面与 320 像素窄屏共八项浏览器测试通过，覆盖订正、重做、目录进度、写入失败重试、脚本故障及文件直开。已查看[桌面](evidence/generative-notices-1280.png)与[窄屏](evidence/generative-notices-320.png)画面。来源和资源指纹见[结构化记录](high-ai-generative-public-notices-2026-12-15.json)。

完整 `npm run check` 通过，浏览器 4385 项通过、15 项按配置跳过，开发站与发布包各加载 426 页。目录、首页及相关计数断言的历史字节还原检查通过。

## 发布核验

实现提交 [e3dc55fd](https://github.com/houjibo/knowledge-visual/commit/e3dc55fde518477df6a0814d2003db4774db4400) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49491031252)全部成功。公开版本与提交一致，站点文件无未提交修改，143 个发布资源通过核验。活动五份资源的 SHA-256 与记录一致，桌面和移动端四项正常操作通过。公开资源检查在连接失败后重试成功。
