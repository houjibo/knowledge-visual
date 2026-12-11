## MODIFIED Requirements

### Requirement: Bind bounded direct materials and retain unknown scope
The system SHALL require learner-visible evidence for partial material records, bind direct and related material bytes and recorded observations, and distinguish unmapped selected scope from proven site-wide absence. Initial bounded audits SHALL NOT claim learner attainment, curriculum percentages, or full-stage completion. When a new finite average-search lesson changes material bytes, the system SHALL retain the original cost and GCD observations unchanged and require a separate current review that binds the changed bytes, actual native result scope, actual visual review, and each affected source locator's own meaning. This bounded average review SHALL NOT promote existing topic states, illustrative outcomes, skills, or general asymptotic-average coverage.

#### Scenario: Selected source bytes or native observation change
- **WHEN** a referenced material or observation record no longer matches its audited SHA-256
- **THEN** default checks reject stale evidence and require a new material review

#### Scenario: A new finite average lesson has a separately reviewed current record
- **WHEN** current reviewed bytes differ from the preserved cost or GCD observation
- **THEN** checks require a matching current review, retained prior identities, successful native evidence and explicit own-source reviews rather than rewriting the historical observation to appear current

### Requirement: Reject inconsistent audits in the default verification path
The system SHALL route only the explicitly supported source units, preserve the existing Foundational audit contract, and include independent mutation checks for omitted or duplicated locators, incorrect parent semantics, invented claims, missing visible evidence, and stale material or observation fingerprints. Current average-search reviews SHALL additionally reject forged result metadata, duplicate or unexplained skip identities, changed reviewed runtime bytes, unreviewed source semantics, and use of a finite expectation task as direct evidence for general asymptotic bounds or illustrative explanation outcomes.

#### Scenario: An audit removes a subordinate illustrative locator
- **WHEN** a current Strategies audit omits one of the two subordinate records under its first illustrative outcome
- **THEN** default validation fails even if the advertised count is changed to match the shortened list

#### Scenario: A review is rehashed after unsupported evidence is inserted
- **WHEN** an edited current review has a matching record checksum but changes the native scope, prior observed identity, source meaning, or allowed finite average locators
- **THEN** default validation rejects the semantic inconsistency and does not infer new attainment or broader coverage
