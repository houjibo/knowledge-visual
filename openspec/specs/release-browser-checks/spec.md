# release-browser-checks Specification

## Purpose
将同一桌面配置的发布浏览器检查分组运行，保留独立标题筛选与项目配置，并让任一组失败时准确返回失败状态。

## Requirements

### Requirement: 发布浏览器检查分组执行

系统 SHALL 合并同一桌面配置的无筛选发布测试，并保留独立筛选与配置。

#### Scenario: 执行发布检查

- **WHEN** 运行 npm run test:release
- **THEN** 桌面文件在有限工作进程内执行
- **AND** 独立配置和标题筛选仍按原条件执行

#### Scenario: 测试失败

- **WHEN** 任一发布测试组失败
- **THEN** 命令返回失败状态并保留 Playwright 诊断
