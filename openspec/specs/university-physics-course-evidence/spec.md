# university-physics-course-evidence Specification

## Purpose
跟踪大学物理课程交叉清单中有限的可见页面与交互证据，明确区分已检查材料、未覆盖课程要求和学习成效，保留课程覆盖结论的边界。

## Requirements

### Requirement: Selected university physics evidence remains bounded
The university physics course crosswalk SHALL keep selected visible-page observations separate from full-course requirements and learner attainment. A new interaction on the mechanics page may update the reviewed file hashes and the relevant lesson observation while preserving unreviewed gaps and the existing `partial` status.

#### Scenario: Mechanics interaction evidence changes
- **WHEN** the mechanics page or its selected kinematics interaction changes
- **THEN** the evidence snapshot records the new selected page and test hashes
- **AND** lessons 1 and 2 retain the explicit constant-acceleration and general-kinematics gaps
- **AND** no course coverage ratio or learner attainment claim is introduced
