# 大学特征值页签和测验键盘操作复核

## 复核范围

页面为[特征值与特征向量](../../math/uni/eigenvalues.html)。本轮处理四个主题入口和六题互动练习。特征值求解、对角化判定、题库与课程完成条件保持原有定义。

## 改动

- 四个主题入口使用具名语义页签和关联面板。方向键循环，Home/End 跳到首尾，只有当前页签留在常规 Tab 顺序中。
- 测验答案改为原生按钮。提交后公布所选答案、正确答案和解释，选项禁用以防重复计分。
- 取消 1.8 秒自动换题。反馈保留到学习者主动选择下一题，前进后焦点落在新题首个答案上。
- 320px 与 390px 检查页签和答案按钮至少 44px 高且页面无根级横向溢出。

## 自动验证

新增专项包含桌面和移动项目各四项。与既有特征值正负零方向和对角化回归一起，`npx playwright test tests/browser/university-eigenvalues-interactive-controls.spec.js tests/browser/university-eigenvector-sign-direction.spec.js tests/browser/university-eigen-diagonalization-validity.spec.js --reporter=line` 共 22 项通过。

用例覆盖方向键、Home/End、页签与面板关联、错误答案后订正反馈持续可见、主动进入下一题、六题答对后完成记录，以及重练重置。窄屏自动检查 320px/390px 的触控高度和根级溢出。

## 未验证项

自动化浏览器不能替代 VoiceOver、NVDA、TalkBack 实际听读，也未在实体手机操作。教学解释、题目内容与学习成效不由本轮交互回归证明。真实读屏、设备及学习者试用仍待人工核验。
