# 协作决策改选后的保存重试

2027-01-01，本机验证。受测范围为[高中生成式 AI 实验](../../computer/high/genai-responsible-use.html)的协作决策、进度与历史。基线为 `84b39258`，测试变更为 `5ac80240`，修正为 `363c16de`。

## 复现与原因

完成六张材料卡及两段来源核验后，让本机进度首次写入失败。先检查通过「只纳入已标注来源的结果 A」，再分别改选「两段都纳入」和「不标注来源」。恢复写入能力后触发原来的保存重试，未重新检查的错误决定也会记录为完成。

[来源判断改答保护](high-genai-source-verdict-edit-invalidation-2027-01-01.md)在来源判断变化时复位。这里来源判断始终正确，只有最后的协作单选发生变化。[控制器](../../computer/high/assets/genai-responsible-use.js)保留了旧的协作通过标记，使重试仍能写入。修改后，已通过的协作选项一旦更改，就撤销该步骤并提示重新检查。原有进度渲染清理过期重试，写入入口再次核对三步状态。已通过的输入、来源和历史完成记录保留。

## 结果

Playwright 1.65.0，Chromium 158.0.8127.18，Node.js 24.18.0，macOS arm64。静态页面由本机独立回环端口提供。每个用例使用独立浏览器上下文，模拟存储写入失败，恢复写入后即使按钮已隐藏也通过代码调用该入口，直接读取本机完成记录。错误改选使用空格键，未改选重试使用回车键。

| 场景 | 1280 × 720 | 390 × 844 移动模拟 | 320 × 760 窄屏 |
| --- | --- | --- | --- |
| 旧版改选后误存 | 2/2 | 2/2 | 2/2 |
| 修正后改选误存 | 0/2 | 0/2 | 0/2 |
| 改回正确值但未检查时阻止写入 | 2/2 | 2/2 | 2/2 |
| 重新检查后保存，再次改选并刷新仍保留历史 | 2/2 | 2/2 | 2/2 |
| 未改选重试成功 | 新旧版均通过 | 新旧版均通过 | 新旧版均通过 |
| 修正后课程专项 | 14/14 | 14/14 | 14/14 |

基线增加用例后运行 9 项，6 项在“完成记录应为 false”处收到 true，3 项未改选对照通过。修正后两个课程文件共 42 项通过，未跳过或重试。各场景行共享用例。模型、两套课程证据测试共 5 项、交互覆盖索引、`npm run check:static` 与归档前严格 OpenSpec 565 项通过。课程判断记录中的控制器摘要及后续公告记录的前序摘要已同步。

[变更归档](../../openspec/changes/archive/2027-01-01-invalidate-genai-snapshot-edits/tasks.md)后，新增的协作决策要求已进入[课程契约](../../openspec/specs/high-genai-responsible-use-lab/spec.md)。严格 OpenSpec 564 项通过。归档后减少的一项为已完成的活动变更。430 个 HTML 页面与 Markdown 链接检查均已通过。

## 复验

从仓库根目录使用已安装的开发依赖，在独立本机环境运行以下命令。窄屏复测时，在临时 Playwright 配置中增加 320 × 760、减少动态效果的 Chromium 项目，与桌面和移动项目一并运行。若默认端口已占用，请将临时配置的 `webServer` 和 `baseURL` 同步指向空闲回环端口。

```sh
node tests/genai-responsible-use-model.test.js
npx --no-install playwright test tests/browser/high-genai-responsible-use.spec.js tests/browser/high-genai-source-edits.spec.js --project=desktop --project=mobile --workers=1 --retries=0
npm run check:static
openspec validate --all --strict
```

本轮独立本机复验未运行其他课程的全站浏览器回归，也未做真机或读屏测试。当时尚未推送和验证部署，后续发布状态见下节。

## 当前主线集成复验

2027-01-01，远端 main 只读刷新后仍为 `cb766d7a`，与本机基线一致。将保存重试修正合入该最新基线，得到本机集成提交 `baf23b28`。合并无冲突，Nernst 归档契约与当前课程规范均保留。

- 课程模型回归通过。
- 高中生成式 AI 课程及来源改答、协作改选保存重试浏览器回归在 1280 × 720、390 × 844 和 320 × 760 分别运行，共 42 项通过。Playwright retries=0，无跳过。
- `npm run check:static` 通过。`openspec validate --all --strict` 为 565/565。`git diff --check` 通过。
- 集成提交 `dff827b60370eca1c986f2a973171cc729293141` 已快进推送到 `main`。GitHub Actions [#1079](https://github.com/houjibo/knowledge-visual/actions/runs/53124633385) 的七个作业全部成功，包括公开修订与资源核验、发布浏览器检查。
- 本机独立公开站点核验六次都因 TLS 握手超时失败；相同发布核验在 Actions 的 `verify-deployment` 作业中通过。
- 真实设备、辅助技术及学习者表现仍未核验。
