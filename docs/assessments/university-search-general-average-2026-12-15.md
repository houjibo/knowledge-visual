# 大学查找的一般平均界

[平均查找成本实验室](../../computer/uni/search-average.html)增加一般规模推导和预测。已下载并核对 [CS2023 Body of Knowledge](https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf)的 SHA-256，实际查看第 29 页。AL-Complexity:2 涉及平均及最坏渐近界。来源定位见[来源树](../../openspec/changes/curriculum-source-gap-baseline/cs2023-al-complexity-source-tree.json)。

## 模型与推导

成功概率为 p，成功位置在 n 项中均匀选择，缺失间隙在 n+1 个间隙中均匀选择。顺序法的总平均为 p(n+1)/2+(1−p)n。靠左中点二分树的成功次数和 S 由层数求得，令 h=⌊log₂n⌋，则 S=(h+1)n−2^(h+1)+h+2。缺失次数和 F 的递推为 F(n)=F(L)+F(R)+n+1，成功次数和的递推为 S(n)=S(L)+S(R)+n，由此 F=S+n。二分总平均为 pS/n+(1−p)F/(n+1)。

两种条件均匀均值均为 h+O(1)，所以二分平均为 Θ(log(n+1))。顺序平均介于 (n+1)/2 与 n，因而为 Θ(n)。零概率组的条件均值未定义，页面所列均匀组均值是该组被选中时的假设值。

## 映射边界

[复杂度映射](../plans/curriculum-crosswalks/university-al-complexity-cs2023.json)保留第 2 项 partial，补充此指定算法的平均分析。形式记号的完整量词练习、其他算法、非均匀分布、实际工作负载和空间成本仍待核。有限实验和本页推导不证明课程达成。

## 验证

独立树遍历核对 1024 个规模和每规模五种混合，另以递推核对六个大规模及边界。小规模与原有限模型交叉核对。桌面和 320 像素窄屏六项专项通过，覆盖订正、零概率、键盘、脚本故障与文件和发布路径。已查看[桌面](evidence/search-general-average-1280.png)和[窄屏](evidence/search-general-average-320.png)画面。指纹与范围见[结构化记录](university-search-general-average-2026-12-15.json)。

完整 `npm run check` 通过，浏览器 4431 项通过、15 项按配置跳过，开发站与发布包各加载 426 页。

## 发布核验

实现提交 [b5b516dd](https://github.com/houjibo/knowledge-visual/commit/b5b516dd756ea927ab5faa0fc9812f6e6ee6ccc9) 的 [Actions 七项作业](https://github.com/houjibo/knowledge-visual/actions/runs/49552027124)全部成功。公开版本与提交一致，143 个发布资源通过核验。八份运行资源 SHA-256 一致，桌面和移动端四项正常操作通过。公开资源检查在 TLS 握手失败后逐项重试成功。
