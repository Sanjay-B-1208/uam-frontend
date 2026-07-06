# Scope: Implementation of UAM Microfrontend Architecture and SWIFT Overhaul

## Architecture
We split the monolith into a Host Shell (`uam_host`) and 4 Remotes (`uam_users`, `uam_profiles`, `uam_departments`, `uam_audit`).
- **uam_host** (Port 5000): Bootstrap, routing, global `AuthContext` state, dynamic loading of remote views, authentication logic, layout, settings/profile view. Exposes `AuthContext` and `api`.
- **uam_users** (Port 5001): Renders `UsersView`. Consumes `AuthContext` and `api` from `uam_host`.
- **uam_profiles** (Port 5002): Renders `ProfilesView`. Consumes `AuthContext` and `api` from `uam_host`.
- **uam_departments** (Port 5003): Renders `DepartmentsView`. Consumes `AuthContext` and `api` from `uam_host`.
- **uam_audit** (Port 5004): Renders `AuditLogsView`. Consumes `AuthContext` and `api` from `uam_host`.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | Workspace Setup | Initialize root package.json and workspace folder structures | None | DONE |
| 2 | Centralized Theming | Configure root .env, packages/uam_shared/styles/theme.css and Tailwind v4 mapping | M1 | DONE |
| 3 | MFE Setup | Configure vite.config.js for host and 4 remotes using @originjs/vite-plugin-federation | M2 | IN_PROGRESS |
| 4 | Code Migration & SWIFT Overhaul | Migrate code from uam_design to host and remotes, restyling each view to SWIFT visual language | M3 | IN_PROGRESS |
| 5 | Routing & Contract Integration | Wire up dynamic remote routing in uam_host and verify remote loading | M4 | IN_PROGRESS |
| 6 | E2E Testing & Hardening | Poll for TEST_READY.md, execute E2E test suite, perform forensic audits and adversarial Tier 5 coverage hardening | M5 | PLANNED |

## Interface Contracts
### `uam_host` ↔ Remotes
- **AuthContext**: Renders context provider. Exposes `useAuth` hook returning `{ user, isAuthenticated, loading, login, logout }`.
  - Path inside host: `src/context/AuthContext.jsx`
  - Federated Import: `uam_host/AuthContext`
- **api**: API client wrapper exporting `userApi`, `profileApi`, `departmentApi`, `auditApi`, `authApi`, `selfServiceApi`, `metadataApi`.
  - Path inside host: `src/api.js`
  - Federated Import: `uam_host/api`

## Code Layout
- Root directory: `d:\UAM frontend`
- Sub-packages:
  - `packages/uam_shared`
  - `packages/uam_host`
  - `packages/uam_users`
  - `packages/uam_profiles`
  - `packages/uam_departments`
  - `packages/uam_audit`
