# UAM Frontend Environment and Test Capabilities Analysis

## 1. Executive Summary
- **Current State**: No testing frameworks (Vitest, Jest, Playwright, Cypress) are pre-installed in `node_modules` or configured in `package.json`.
- **Environment Capability**: The `npm` CLI is functional. A dry-run installation successfully fetched and resolved dependencies (e.g., `vitest` and `playwright`).
- **Recommendation**: We strongly recommend configuring **Vitest + React Testing Library (RTL)** for unit and integration testing over Playwright for E2E testing in the current `CODE_ONLY` network-restricted workspace.

## 2. Workspace Assessment
### 2.1 Dependencies and Structure
- **Location**: The React project is located under `d:\UAM frontend\uam_design`.
- **Stack**: React 19 (`^19.2.6`), Vite 8 (`^8.0.12`), Tailwind CSS 4 (`^4.3.1`), and React Router Dom 7 (`^7.18.0`).
- **Existing Testing Files**: None found within `uam_design/src/` (searched for `*.test.js/jsx` and `*.spec.js/jsx`).

### 2.2 CLI & Package Installer Verification
We executed package verification commands using `npm` inside `d:\UAM frontend\uam_design`:
1. `npm list --depth=0` ran successfully, listing the 15 primary dependencies.
2. `npm install --dry-run vitest` executed successfully, indicating that packages can be fetched and resolved correctly.
3. `npm install --dry-run playwright` executed successfully.

## 3. Tool Recommendation & Comparison
We evaluated **Vitest + React Testing Library (RTL)** vs **Playwright**.

| Criteria | Vitest + React Testing Library (RTL) | Playwright (E2E) |
|---|---|---|
| **Network / Binaries** | Natively resolves via npm. No additional external binary downloads required. | Requires browser binaries (Chromium, WebKit, Firefox) via `npx playwright install` which fails under CODE_ONLY network mode. |
| **Backend Dependency** | Can run fully mocked in-memory. Does not require a live backend. | Requires a running backend API on `localhost:8080` (or complex routing mock setup in-browser). |
| **Speed & Resources** | Lightweight, lightning fast, executes in jsdom/happy-dom. | Heavier, slower, spins up headless browsers. |
| **Integration** | Directly consumes `vite.config.js` config and hot reloading. | Independent runner; needs coordination of server starting/stopping. |
| **Coverage Focus** | Component interactions, form validations, route guard redirects, state changes. | Full user flows, cross-browser rendering, visual regression. |

### Why Vitest + RTL is the Right Choice
1. **Network Constraint Compliance**: In this environment, we are restricted to `CODE_ONLY` network mode. We cannot fetch external browser binaries required by Playwright from Microsoft's CDN. Vitest + RTL relies only on npm packages, which we verified are resolvable and installable.
2. **Mockability**: The `uam_design` project integrates with the backend via a clean, centralized API layer in `src/api.js` (e.g., `userApi`, `profileApi`, etc.). Vitest makes it extremely straightforward to mock these ES modules using `vi.mock('./src/api')`, letting us test all management interfaces (User list, search, modal dialogs, status updates, routing guards) without a running backend.
3. **Vite Native Ecosystem**: Since the project is built on Vite 8, Vitest shares the same plugins (like Tailwind CSS) and configuration, preventing duplicative bundler configurations (unlike Jest, which is hard to configure with Vite 8 + ES modules + Tailwind v4).

## 4. Proposed Setup Plan
To setup Vitest + RTL:
1. **Install Dev Dependencies**:
   `npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @testing-library/user-event`
2. **Update `vite.config.js`**:
   Add `test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' }` to Vite configuration.
3. **Create `src/setupTests.js`**:
   Import `@testing-library/jest-dom`.
4. **Create Scripts**:
   Add `"test": "vitest"` and `"test:run": "vitest run"` to `package.json`.
