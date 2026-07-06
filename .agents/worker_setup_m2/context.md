# Worker Context - Test Infrastructure Setup (Milestone 2)

## Objective
Configure Vitest + React Testing Library (RTL) in the `uam_design` directory and verify the test runner runs a basic test correctly.

## Tasks
1. Edit `uam_design/package.json` to add the following devDependencies:
   - `"vitest": "^2.1.0"` (or another compatible version)
   - `"jsdom": "^25.0.0"`
   - `"@testing-library/react": "^16.0.0"`
   - `"@testing-library/jest-dom": "^6.5.0"`
   - `"@testing-library/dom": "^10.0.0"`
2. Add a test script to `package.json`: `"test": "vitest run"` and `"test:watch": "vitest"`.
3. Create `uam_design/vitest.config.js` to configure the testing environment (jsdom, global setup file, react plugin).
4. Create `uam_design/src/test/setup.js` to configure testing library cleanups, local storage cleanups, and load `@testing-library/jest-dom/matchers`.
5. Create a basic dummy test in `uam_design/src/test/sanity.test.jsx` (e.g. testing rendering of a simple component or verifying the test runner functions).
6. Run `npm install` in `uam_design/` to install dependencies.
7. Run `npm run test` in `uam_design/` to run the sanity test and ensure it passes.
8. Document all commands run and results in `d:\UAM frontend\.agents\worker_setup_m2\handoff.md`.
