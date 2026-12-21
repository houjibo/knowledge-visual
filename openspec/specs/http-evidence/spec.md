# http-evidence Specification

## Purpose
帮助学习者对照网页响应的协议字段、正文编码和呈现结果，区分应用状态、字符集不匹配与传输字节缺失的证据。

## Requirements

### Requirement: Compare response evidence

The page SHALL show a bounded HTTP/1.1 response example with its declared charset, body bytes and decoded text.

#### Scenario: Mismatched charset

- **WHEN** the learner selects the charset mismatch
- **THEN** the page shows the resulting decoded text and checks the evidence

#### Scenario: Missing bytes

- **WHEN** the learner selects the missing body case
- **THEN** the page shows the incomplete byte count and permits a simulated retry

### Requirement: Distinguish application status

The page SHALL let the learner identify a 404 response as an application status.

#### Scenario: Not found

- **WHEN** a 404 response is selected
- **THEN** the page checks the application-level explanation
