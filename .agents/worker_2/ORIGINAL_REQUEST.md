## 2026-07-06T10:40:26Z
Exhaustively implement Milestones 3, 4, and 5 to migrate, restructure, and restyle the monolithic UAM frontend into the Microfrontend (MFE) architecture and SWIFT Visual Language.

### INPUT RESOURCES
- Monolith path: `d:\UAM frontend\uam_design\`
- Monorepo root path: `d:\UAM frontend\`
- Theme styles: `packages/uam_shared/styles/theme.css`
- MFE package folders: `packages/uam_host`, `packages/uam_users`, `packages/uam_profiles`, `packages/uam_departments`, `packages/uam_audit`.

### DETAILED INSTRUCTIONS

#### 1. Theme Typography Update
Update `packages/uam_shared/styles/theme.css` under the `@theme` block to include the custom font and typography utilities:
```css
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --text-title: 20px;
  --text-section: 18px;
  --text-body: 13px;
  --text-label: 12px;
  --text-th: 10.5px;
```
Ensure this is compiled by Tailwind v4.

#### 2. Share Identity, API, and Local Data (Host)
- Copy context (`context/AuthContext.jsx`), api wrapper (`api.js`), and mockup datasets (`data.js`) from `uam_design/src/` to `packages/uam_host/src/`.
- Copy `hero.png` from `uam_design/src/assets/hero.png` to `packages/uam_host/src/assets/hero.png`.
- Refactor `packages/uam_host/src/api.js`:
  - It must support BOTH mock database mode (backed by LocalStorage) and real API mode depending on `VITE_API_MODE=mock`.
  - In mock mode:
    - Check if `mock_users`, `mock_departments`, `mock_profiles`, `mock_policies`, `mock_system_logs`, `mock_role_logs` exist in `localStorage`. If not, initialize them from `data.js`.
    - Handle all CRUD operations (GET, POST, PUT, DELETE, PATCH status toggling, bulk status updates) for users, profiles, departments, audit logs, and self service. Return results with short simulated delay (e.g. 150-300ms).
    - Every database mutation must log the event. Append entries to `mock_system_logs` (performedBy: active user, endpoint, method, status: SUCCESS). For user profile assignments/updates, append log entries to `mock_role_logs` (adminUsername, action: ASSIGNED or REMOVED, userId, profileId).
- Expose `./AuthContext` and `./api` in the host's `vite.config.js` via `@originjs/vite-plugin-federation`. Ensure all shared packages match standard singletons (`react`, `react-dom`, `react-router-dom`, `lucide-react`).

#### 3. Setup and Restyle Remote Components (SWIFT UI Guidelines)
Migrate the view components from `uam_design` into each remote and restyle them:
- **uam_users**: Create `src/components/UsersView.jsx` (expose it as `./UsersView` in `vite.config.js`). Consume `AuthContext` and `api` from `uam_host` dynamically (`import { useAuth } from 'uam_host/AuthContext'` and `import { userApi, ... } from 'uam_host/api'`).
- **uam_profiles**: Create `src/components/ProfilesView.jsx` (expose as `./ProfilesView`). Consume dependencies from `uam_host`.
- **uam_departments**: Create `src/components/DepartmentsView.jsx` (expose as `./DepartmentsView`). Consume dependencies from `uam_host`.
- **uam_audit**: Create `src/components/AuditLogsView.jsx` (expose as `./AuditLogsView`). Consume dependencies from `uam_host`.

**SWIFT Restyling Rules for ALL components (host & remotes)**:
- **Geometry**: inputs: `rounded-input` (8px), cards: `rounded-card` (12px), buttons: `rounded-button` (14px).
- **Depth & Outlines**: Avoid heavy borders. Use thin borders `border border-gray-100` (or `border-border-custom`) and soft elevation `shadow-sm` or `shadow-md`.
- **Interactions**: Include transition effects `transition-all duration-300` or `transition-colors` on clickable elements.
- **Typography**: Header titles `text-title font-semibold text-heading`, sections `text-section font-semibold text-heading`, body `text-body text-body`, labels `text-label font-medium text-body`. Tables headers `text-th font-semibold text-body uppercase tracking-wider`.
- **Status Pills**: Soft background colors paired with vibrant text (`bg-success/10 text-success` for Active, `bg-error/10 text-error` or `bg-gray-100 text-gray-500` for Inactive, `bg-warning/10 text-warning` for Deprecated).
- **Modals & Drawers**: Avoid simple browser dialogs. Modals/Drawers must show smooth backdrop blur overlays (`fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm`) and floating cards with `rounded-card` styling.
- **Batch Action Bars**: Animated floating bar when rows are selected, hidden by default.

#### 4. Setup and Restyle Host Components (Login, Layout, Account, Password)
- Migrate and overhaul `LoginView.jsx`, `MyAccountView.jsx`, `ChangePasswordView.jsx`, and `UnauthorizedView.jsx` to `packages/uam_host/src/components/` with SWIFT styles.
- Configure `packages/uam_host/src/App.jsx` to define the layout shell and load the 4 remotes dynamically using `React.lazy` and federated imports. Integrate them inside `<React.Suspense fallback={<div className="p-8 text-center text-gray-500">Loading module...</div>}>` under routes: `/users`, `/profiles`, `/departments`, `/audit`.
- Wrap the remote views inside `ProtectedRoute` as required.
- Initialize the theme tokens by importing `initTheme` in `main.jsx` and executing it before rendering the app.

#### 5. Verify Build
Verify compilation: Run `npm run build` at the root and verify that all MFE packages compile cleanly with no unresolved imports.
