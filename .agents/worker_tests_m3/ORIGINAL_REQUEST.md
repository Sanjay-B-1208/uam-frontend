## 2026-07-06T10:38:06Z
You are the Test Suite Worker.
Your working directory is d:\UAM frontend\.agents\worker_tests_m3\
Your mission is to write the complete, requirement-driven, opaque-box E2E test cases covering all 71 test cases in d:\UAM frontend\uam_design\, as described in context.md in your working directory.

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT
hardcode test results, create dummy/facade implementations, or
circumvent the intended task. A Forensic Auditor will independently
verify your work. Integrity violations WILL be detected and your
work WILL be rejected.

Please execute the tasks in context.md:
1. Create uam_design/src/test/mockApi.js with mockDb and mock api functions using vi.mock('../api').
2. Import mockApi.js in uam_design/src/test/setup.js.
3. Create the test files: auth.test.jsx, users.test.jsx, profiles.test.jsx, departments.test.jsx, audit.test.jsx, theme.test.jsx, scenarios.test.jsx.
4. Implement all 71 test cases with genuine component rendering, fireEvent interactions, and DOM assertions (e.g. using App rendering or routing where applicable).
5. Run npm run test in uam_design/ to verify all tests compile and pass.
6. Write the results, commands executed, and summary in handoff.md in your working directory.
7. Send a message back to the orchestrator once complete.
