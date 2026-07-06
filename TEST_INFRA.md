# E2E Test Infra: UAM Frontend Microfrontends

## Test Philosophy
- **Opaque-box and Requirement-Driven**: The tests exercise the application exactly like an end-user, using text input, button clicks, and DOM assertions. There are no direct dependencies on inner React state or private helpers.
- **Methodology**: Category-Partition + Boundary Value Analysis (BVA) + Pairwise Combinatorial + Real-World Workload Testing.
- **Environment Parity**: The test runner (Vitest + JSDOM) works on the React components and routes. By mocking the fetch API calls in `src/api.js`, we ensure tests are 100% self-contained and run offline in the `CODE_ONLY` restricted sandbox.

## Feature Inventory
| # | Feature | Source (requirement) | Tier 1 (Happy) | Tier 2 (Edge/Boundary) | Tier 3 (Cross-Feature) | Tier 4 (Workloads) |
|---|---------|----------------------|:--------------:|:----------------------:|:----------------------:|:------------------:|
| 1 | Authentication & Session | ORIGINAL_REQUEST R1/R3 | 5 cases | 5 cases | 2 cases | 1 case |
| 2 | User Management | ORIGINAL_REQUEST R1 | 5 cases | 5 cases | 2 cases | 2 cases |
| 3 | Profile Management | ORIGINAL_REQUEST R1 | 5 cases | 5 cases | 2 cases | 1 case |
| 4 | Department Management | ORIGINAL_REQUEST R1 | 5 cases | 5 cases | 2 cases | 1 case |
| 5 | Audit Logs | ORIGINAL_REQUEST R1 | 5 cases | 5 cases | 2 cases | 1 case |
| 6 | Centralized Theming & UI | ORIGINAL_REQUEST R2/R3 | 5 cases | 5 cases | 1 case | 1 case |
| - | **Total cases** | | **30** | **30** | **6** | **5** |

## Test Architecture
- **Test Runner**: Vitest 2.1+ running in jsdom mode.
- **Invocation**: `npm run test` or `npx vitest run`.
- **Directory Layout**:
  - `uam_design/vitest.config.js` - configuration file for test settings.
  - `uam_design/src/test/setup.js` - setup hook for RTL cleanups, matchers extension, and localStorage clear.
  - `uam_design/src/test/mockApi.js` - mock data store & complete backend mock implementation using `vi.mock('../api')`.
  - `uam_design/src/test/*.test.jsx` - feature-specific test suites containing all test cases.

## Real-World Application Scenarios (Tier 4)
| # | Scenario | Features Exercised | Complexity |
|---|----------|--------------------|------------|
| 1 | SCEN-T4-1: New Department & User Onboarding Flow | Department, Profile, User, Auth | High |
| 2 | SCEN-T4-2: Account Suspension & Re-activation Lifecycles | User, Auth, Audit Logs | High |
| 3 | SCEN-T4-3: Multi-User Security Audit & Review | User, Audit Logs | Medium |
| 4 | SCEN-T4-4: Microfrontend Dynamic Routing & Parity | Auth, Navigation, Parity | Medium |
| 5 | SCEN-T4-5: Theme Propagated Config Change | Theming, Shared Config | Medium |

## Coverage Thresholds
- Tier 1: ≥5 per feature
- Tier 2: ≥5 per feature
- Tier 3: pairwise coverage of major feature interactions
- Tier 4: ≥5 realistic application scenarios
