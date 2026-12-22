## 1. Write regressions and confirm existing behavior

- [x] 1.1 Add tests for the current workshop remaining usable when the optional goal is closed
- [x] 1.2 Add failing tests for goal success, actionable failure, condition reset and no progress persistence
- [x] 1.3 Add a 320px keyboard test for expanding and checking the optional goal

## 2. Implement the optional goal

- [x] 2.1 Add a collapsed goal summary and clear instructions without changing the existing model or prediction flow
- [x] 2.2 Check the current revealed model state and prediction, and show concise corrective feedback
- [x] 2.3 Reset challenge feedback whenever workshop settings change and verify the status is never persisted
- [x] 2.4 Include the workshop regression in the release browser group

## 3. Verify and deliver

- [x] 3.1 Run the workshop desktop/mobile tests and inspect the 320px state
- [x] 3.2 Run static checks, browser project coverage, strict OpenSpec, link checks and the release suite
- [ ] 3.3 Record remaining evidence limits, commit and push, then verify Actions and the published revision
