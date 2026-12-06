# high-composite-solid-application Specification

## Purpose
Provide a consistent coaxial cylinder-and-cone learning model with shared joint geometry, exposed-surface nets, and finite structural and numerical feedback, while preserving existing solid geometry tasks, static paths and quiz progress.

## Requirements

### Requirement: 同轴组合体的外露几何
系统 SHALL 将同半径圆柱身与圆锥顶构造为仅共享接合边界的组合区域，统一实际网格、解析量、正投影与分件展开。

#### Scenario: 接合圆与外露面
- **WHEN** 改公共半径或两个分段高并查看实体/展开
- **THEN** 体积只加不重叠区域，外露面只含柱侧、锥侧和柱下底，接合圆不重复绘作外露面/展开底圆，各视图同尺度且总高为两段高之和

#### Scenario: 分件周界
- **WHEN** 核柱侧矩形、锥侧扇形和下底圆
- **THEN** 矩形横边、扇形弧和底圆周匹配同一半径，部件不重叠且进度不拉伸，明确分件展示不等于连续折叠

### Requirement: 结构辨认与自主应用
系统 SHALL 让学习者根据自编理想情境选择部件/共用尺寸/外露面并自行计算容量与面积。

#### Scenario: 默认储仓
- **WHEN** 内半径10cm、柱身高10cm、锥顶高10cm，选择结构并作答
- **THEN** 按容量(4000/3)πmL、外露面积(300+100√2)πcm²核计算/量纲/所保留面，错误加接合圆或混用总高有明确反馈

#### Scenario: 修改与参考
- **WHEN** 改尺寸、跨模式或显式查看参考
- **THEN** 当前参数对应状态，改参隐藏旧参考/判定、同参数可回看填值；参考和本任务不写主题完成，薄壁及非真实采购限制可见

### Requirement: 原学习路径与可用性
系统 SHALL 保持原七图体、两种台体自算、十题/进度与静态路径，并支持窄屏原生键盘。

#### Scenario: 回归
- **WHEN** 使用320px键盘、首次片段、文件直开和发布子路径
- **THEN** 图形比例/焦点/标签和反馈可读，动画/复位可控，各图体作答隔离且原6/10门槛可用
