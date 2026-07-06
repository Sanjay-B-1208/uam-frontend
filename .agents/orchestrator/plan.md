# Project Plan: UAM Microfrontend Migration and SWIFT UI Overhaul

## Architecture
- **Host Shell (`uam_host`)**: Handles global routing, layout shell, login, unauthorized page, account management, password changing. Owns and provides `AuthContext`.
- **Remote `uam_users`**: Manages user list, user drawers (add, edit, status).
- **Remote `uam_profiles`**: Manages entitlement profile groups, profile drawers.
- **Remote `uam_departments`**: Manages departments, department drawers.
- **Remote `uam_audit`**: Manages audit logs (role assignments, system logs).
- **Centralized Theming**: Shared `.env` file at root directory `d:\UAM frontend\.env`. Host and Remotes read this file at build/runtime. Tailwind v4 configuration dynamic injection.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|---|---|---|---|
| 1 | E2E Testing Suite | Create E2E test cases (Tier 1-4) in an independent test directory to ensure parity | None | IN_PROGRESS (ebbd3a4d) |
| 2 | Workspace & Shared Config | Create root `.env`, workspace package structures, install shared root dependencies | None | IN_PROGRESS (8d7b0bfe) |
| 3 | Host Shell Setup | Setup `uam_host` project structure, login, AuthContext provider, layout framework | M2 | IN_PROGRESS (8d7b0bfe) |
| 4 | Users Remote Setup | Setup `uam_users` microfrontend, migrate and style `UsersView` according to SWIFT specs | M2, M3 | IN_PROGRESS (8d7b0bfe) |
| 5 | Profiles Remote Setup | Setup `uam_profiles` microfrontend, migrate and style `ProfilesView` according to SWIFT specs | M2, M3 | IN_PROGRESS (8d7b0bfe) |
| 6 | Departments Remote Setup | Setup `uam_departments` microfrontend, migrate and style `DepartmentsView` according to SWIFT specs | M2, M3 | IN_PROGRESS (8d7b0bfe) |
| 7 | Audit Remote Setup | Setup `uam_audit` microfrontend, migrate and style `AuditLogsView` according to SWIFT specs | M2, M3 | IN_PROGRESS (8d7b0bfe) |
| 8 | Host Shell Integration | Wire the 4 remotes into `uam_host` via Vite Federation dynamic routing | M3, M4, M5, M6, M7 | IN_PROGRESS (8d7b0bfe) |
| 9 | E2E Pass & Adversarial Hardening | Run all E2E tests, find UI/MFE gap, and run Challenger to perform Tier 5 hardening | M1, M8 | PLANNED |

## Interface Contracts
### `uam_host` ↔ Remotes
- **AuthContext**: Exposes `useAuth` hook which returns `{ user, isAuthenticated, login, logout, loading }`.
- **API module**: Remotes import or consume the API functions if shared, or have their own local API client pointing to `/api`.
- **Vite Federation Config**:
  - Host exposes `./AuthContext` and `./api`.
  - Remotes consume `uam_host/AuthContext` and `uam_host/api`.

## Code Layout
```
d:\UAM frontend\
├── .agents\
│   └── orchestrator\
├── .env                  # Shared theme token configuration
├── package.json          # Workspace root config
├── tests\                # Dual-track E2E tests
├── uam_host\             # Port 3000
├── uam_users\            # Port 3001
├── uam_profiles\         # Port 3002
├── uam_departments\      # Port 3003
└── uam_audit\            # Port 3004
```
