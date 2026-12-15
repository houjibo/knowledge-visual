## Why

第二学段数据与编码的第 4 项包含校验的目的。现有图书活动检查唯一性，尚未展示传输错误与校验的边界。

## What Changes

在图书编码页增加独立的三轮传输校验任务。用简化的十进制校验规则识别单数字错误和交换数字的漏检情况，保留原编码任务和进度契约。

## Capabilities

### New Capabilities

- `primary-information-check-digits` 提供有限的校验与错误解释练习。

## Impact

影响小学图书编码页、独立模型、浏览器测试和课程证据记录。
