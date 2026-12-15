# 初中二次函数范围内的最值

[二次函数页面](../../math/middle/quadratic-function.html)增加实际允许范围内的最值任务。已核对[修订版转载 PDF](https://tiesto-math.com/standard-2025.pdf)的 SHA-256，并实际查看文件第 60 页、印刷页 57 的二次函数第③项。学校原附件下载不完整的情况见[前次来源记录](middle-linear-coefficients-2026-12-15.json)。

## 学习任务

花坛场景用 24 米围栏围成长方形，边长 x 对应面积 x(12−x)。成本场景使用虚构函数 (x−4)²+20。学生选择闭区间，比较两个端点及范围内的顶点，填写最大最小值和全部对应的 x。端点并列时需要填写两项。图像纵轴按当前范围缩放，修改条件会清除旧答案。

## 映射边界

[第四学段函数对照](../plans/curriculum-crosswalks/middle-math-functions-ce25.json)将 QUA-03 记为 partial。活动给定函数和连续闭区间，独立建模、离散约束与真实测量仍待核。原有测验进度保持原义。

## 验证

模型通过 9100 组独立展开式采样与边界检查。桌面和 320 像素窄屏六项专项通过，覆盖并列、顶点在外或端点、订正、键盘、脚本故障与文件和发布路径。已查看[桌面](evidence/quadratic-range-1280.png)和[窄屏](evidence/quadratic-range-320.png)画面。指纹见[结构化记录](middle-quadratic-range-extrema-2026-12-15.json)。

完整 `npm run check` 通过，浏览器 4437 项通过、15 项按配置跳过，开发站与发布包各加载 426 页。

## 发布核验

提交 `4dac9369` 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49558930133)均成功。公开站点 143 个资源检查通过，5 份运行资源与该提交指纹一致，桌面和移动共 4 项正常操作通过。网络连接曾重试。
