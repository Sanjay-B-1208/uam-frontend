# Explorer Context - Environment & Test Capabilities Discovery

## Objective
Analyze the UAM frontend workspace to determine what test runners (e.g. Vitest, Playwright, Jest) are already installed or can be installed in the CODE_ONLY environment.
Find out if there are any existing test configurations or test scripts.

## Task Details
1. Search node_modules to see if testing frameworks are already present.
2. Check if a global testing package is available or if npm commands work in this environment.
3. Recommend whether to configure Vitest + RTL (React Testing Library) or Playwright for E2E testing of the monolithic/microfrontend codebase.
4. Document findings and write a detailed exploration report.
