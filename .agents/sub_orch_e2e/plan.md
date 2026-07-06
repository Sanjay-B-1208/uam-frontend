# plan.md — E2E Testing Track Implementation Plan

## Objective
Establish the E2E testing framework, write the 4-tier test suite (71 test cases), run the tests against the monolith to verify baseline correctness, and publish `TEST_INFRA.md` and `TEST_READY.md`.

## Steps

### Step 1: Formulation & Discovery (Milestone 1)
- **Action**: Check what testing dependencies are already available, check if we can run tests using Vitest or if we need to install packages.
- **Verification**: Run a check to verify node and npm capabilities. We will spawn an Explorer to check the environment.
- **Artifacts**: Publish the initial `TEST_INFRA.md` containing feature mappings and plans.

### Step 2: Test Infra Setup (Milestone 2)
- **Action**: Configure the test runner (e.g. Vitest with JSDOM and React Testing Library, since it compiles React JSX fast and is highly robust in locked-down environments, or Playwright if NPM install works). Set up a mock data and mock API interceptor layer that intercepts all fetch calls to `/api/*`.
- **Verification**: Create a dummy test case to verify the test runner runs and mocks function as expected.
- **Artifacts**: Config files (e.g., `vitest.config.js` or `playwright.config.js`).

### Step 3: Tier 1 & 2 Test Suite Implementation (Milestones 3 & 4)
- **Action**: Write the test cases for Tier 1 (30 cases) and Tier 2 (30 cases).
- **Verification**: Run the test runner and verify that these 60 cases compile and execute.

### Step 4: Tier 3 & 4 Test Suite Implementation (Milestone 5)
- **Action**: Write the cross-feature (6 cases) and real-world scenario (5 cases) test cases.
- **Verification**: Run the full suite of 71 cases and verify all pass.

### Step 5: Verification, Review, and Publish (Milestone 6)
- **Action**: Run reviewers, challengers, and auditor to verify there's no cheating/hardcoding, and publish the final `TEST_READY.md` and update `TEST_INFRA.md`.
- **Verification**: Final execution report, audit logs.
