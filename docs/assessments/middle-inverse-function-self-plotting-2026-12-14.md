# 初中反比例函数自主描点与分支趋势

在反比例函数页新增独立的“自主描点”任务。学生选择 `k=6` 或 `k=−6`，在左支 `−6≤x≤−1` 和右支 `1≤x≤6` 各选三个不同横坐标（整数或最多两位小数），填写 `y=k/x` 的两位小数值。全部六组答案正确后才显示点和坐标摘要；学生再分别判断两支上 `x` 增大时 `y` 的变化方向，核对后才显示完整曲线。

该任务为第四学段反比例函数②提供了有限的学生操作材料：自选坐标、计算函数值、列表、描点和根据点列解释各支变化。它仅覆盖两个系数和有限样本，不能以三个点证明整支曲线的一般性质；页面运行和自动核对也不能证明真实学习者已经达成。交叉表维持 `partial`。

## 来源与范围

本任务依照 2025 年修订版第四学段“函数／反比例函数②”的定位开发（印刷页 57，PDF 第 60 页）；版本身份、文件摘要与范围见[前次材料记录](middle-inverse-function-boundary-materials-2026-12-12.json)。2022 年教育部原件中相应内容与学业要求页仅作历史对照（PDF 第 65、68 页），不替代现行来源。[2025 年修订版学校来源](https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180320047.pdf) · [核读副本](https://tiesto-math.com/standard-2025.pdf) · [教育部 2022 年原件](https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220510531636118932.pdf)。逐项差距见[初中数学函数交叉表](../plans/curriculum-crosswalks/middle-math-functions-ce25.json)。

## 实施与检查

- 纯模型先核系数、每支三个不同的横坐标、两支范围、数值格式、两位小数函数值与分支趋势；输入有误时聚焦首个应订正字段，不显示错误点或完整曲线。
- 桌面和移动项目各 7 项浏览器检查通过，包含正负系数流程、零横坐标、错误函数值、重复点、系数切换、重置、键盘和 320 像素无横向溢出；文件直开与发布子路径回归也通过。[浏览器回归](../../tests/browser/middle-inverse-function-boundary.spec.js) · [纯模型回归](../../tests/inverse-plot-model.test.js)
- 在 1280 与 320 CSS 像素视口完成正系数描点、趋势核对并人工检查整页截图：[1280 像素](evidence/middle-inverse-function-self-plotting-1280.png) · [320 像素](evidence/middle-inverse-function-self-plotting-320.png)。
- `npm run check:static` 与完整 `npm run check` 均通过；可复核源码、模型和截图摘要见[材料记录](middle-inverse-function-self-plotting-materials-2026-12-14.json)。
- 主分支提交 `26c1ad73` 的 GitHub Actions 全部成功，部署 revision 匹配，141 个公开资源核验通过；页面与描点模型的公网字节分别与本地 SHA-256 一致。公网桌面/手机专项均 7/7 通过。首轮桌面矩阵超过旧 30 分钟时限后被取消，时限延长至 45 分钟后全量流水线成功；公网回归也修正了导航 DOM 就绪等待后重跑通过。详见[材料记录](middle-inverse-function-self-plotting-materials-2026-12-14.json)。

## 仍待核查

目前手动描点限制 `k=±6`，每支只检查三个有限点；任意非零系数下学生独立解释完整分支变化、真实课堂达成、真实设备和屏幕阅读器均未核。反比例函数实际问题以及函数内容其余项目也继续单独追踪，不据此提高课程状态。
