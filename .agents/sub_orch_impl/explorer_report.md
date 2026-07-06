# UAM Microfrontend Migration and SWIFT UI Overhaul Report
**Blueprint and Architectural Plan**

## 1. Monolithic Codebase Analysis

The monolithic application is structured as a single React 19 / Vite 8 / Tailwind CSS v4 project. It contains a router-driven view architecture with shared context and API states. Below is an inspection of all UI views and routing components.

### UI Views and Entry Point Inspection
1. **`App.jsx`**:
   - Acts as the application bootstrapper. It wraps the entire router tree in `AuthProvider` (from `src/context/AuthContext.jsx`) and uses `BrowserRouter` for SPA routing.
   - Defines the route mapping:
     - `/login` routes to `LoginView` (unprotected).
     - `/unauthorized` routes to `UnauthorizedView` (unprotected but role-checked).
     - Protected dashboard views (nested within `Layout` inside a `ProtectedRoute` wrapper requiring admin role):
       - `/` (redirects to `/users`)
       - `/users` renders `UsersView`
       - `/profiles` renders `ProfilesView`
       - `/departments` renders `DepartmentsView`
       - `/audit` renders `AuditLogsView`
       - `/my-account` renders `MyAccountView`
       - `/change-password` renders `ChangePasswordView`
       - `*` (404 Not Found fallback)
2. **`Layout` (inside `App.jsx`)**:
   - Represents the persistent Shell framework.
   - Features light/dark mode state (`isDarkMode`) synced to `document.documentElement` class list (`dark`).
   - Renders the header (app branding, nav links, user profile dropdown), dynamic view viewport (`<Outlet />`), and persistent footer.
3. **`LoginView.jsx`**:
   - Collects credentials (`username`, `password`) and invokes the context's `login()` function.
   - Performs role-based redirection on success: redirecting standard `USER` role to `/unauthorized` and admins to `/users`.
4. **`UnauthorizedView.jsx`**:
   - Standard access-denied viewport. Contains actions to sign out (resets `AuthContext` and redirects to `/login`) or return to the main portal.
5. **`MyAccountView.jsx`**:
   - Core user profile view. Fetches user details using `selfServiceApi.getMe()` and allows editing the user's name and email via `selfServiceApi.updateMe()`. Shows read-only info (department, status, auth method).
6. **`ChangePasswordView.jsx`**:
   - Checks if the user is authenticated via local credential credentials. If authenticated via SSO, disables local password change and displays a warning. Otherwise, lets the user change password via `selfServiceApi.changePassword()`.
7. **`UsersView.jsx`**:
   - Full-featured user table showing status pills, search filters, and batch action bars.
   - Leverages a right slide-over Drawer for reading/editing user details and a Centered Modal for adding new users.
   - Queries `userApi`, `departmentApi`, and `profileApi`.
8. **`ProfilesView.jsx`**:
   - Standard profiles/roles management interface. Displays custom tabs ("General", "Functions", "Messaging", "Limits").
   - Fetches meta-information from `metadataApi` (functions and message types) and CRUD APIs via `profileApi`.
9. **`DepartmentsView.jsx`**:
   - Handles department management table, search filters, and visibility rules.
   - Features a right slide-over Drawer for adding/viewing/editing and a delete warning guard modal.
10. **`AuditLogsView.jsx`**:
    - Queries `auditApi` to show two tabs: `SYSTEM` logs (endpoint and action tracker) and `ROLES` logs (role and department assignment history).

---

## 2. Vite Module Federation Configuration Strategy

We will split the monolithic app into a Host Shell (`uam_host`) and 4 Remotes (`uam_users`, `uam_profiles`, `uam_departments`, `uam_audit`) using `@originjs/vite-plugin-federation`. 

### Shared Packages Config
To prevent loading multiple instances of React (which violates React's singleton state context rule) or duplicate dependencies, we define a strict shared dependencies configuration. 
In both Host and Remotes, the following dependencies must be declared under `shared`:
- `react`: `singleton: true`, `requiredVersion: '^19.2.6'`
- `react-dom`: `singleton: true`, `requiredVersion: '^19.2.6'`
- `react-router-dom`: `singleton: true`, `requiredVersion: '^7.18.0'`
- `lucide-react`: `singleton: true`, `requiredVersion: '^1.21.0'`

### Port Allocations
- **`uam_host`**: `5000`
- **`uam_users`**: `5001`
- **`uam_profiles`**: `5002`
- **`uam_departments`**: `5003`
- **`uam_audit`**: `5004`

### MFE Configuration Code Block

#### Host Config (`uam_host/vite.config.js`):
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'uam_host',
      remotes: {
        uam_users: 'http://localhost:5001/assets/remoteEntry.js',
        uam_profiles: 'http://localhost:5002/assets/remoteEntry.js',
        uam_departments: 'http://localhost:5003/assets/remoteEntry.js',
        uam_audit: 'http://localhost:5004/assets/remoteEntry.js',
      },
      exposes: {
        './AuthContext': './src/context/AuthContext.jsx',
        './api': './src/api.js',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^19.2.6' },
        'react-dom': { singleton: true, requiredVersion: '^19.2.6' },
        'react-router-dom': { singleton: true, requiredVersion: '^7.18.0' },
        'lucide-react': { singleton: true, requiredVersion: '^1.21.0' },
      }
    }),
  ],
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
});
```

#### Remotes Config (e.g. `uam_users/vite.config.js`):
*(The same structure applies to `uam_profiles`, `uam_departments`, and `uam_audit`, changing the `name` and `exposes` target).*
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';
import path from 'path';

const isStandalone = process.env.STANDALONE === 'true';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Apply federation only when not in pure local standalone development mode
    !isStandalone && federation({
      name: 'uam_users',
      filename: 'remoteEntry.js',
      remotes: {
        uam_host: 'http://localhost:5000/assets/remoteEntry.js',
      },
      exposes: {
        './UsersView': './src/components/UsersView.jsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: '^19.2.6' },
        'react-dom': { singleton: true, requiredVersion: '^19.2.6' },
        'react-router-dom': { singleton: true, requiredVersion: '^7.18.0' },
        'lucide-react': { singleton: true, requiredVersion: '^1.21.0' },
      }
    }),
  ].filter(Boolean),
  resolve: {
    alias: isStandalone ? {
      // Alias the exposed host dependencies to local mock versions during standalone development
      'uam_host/AuthContext': path.resolve(__dirname, './src/standalone/AuthContext.jsx'),
      'uam_host/api': path.resolve(__dirname, './src/standalone/api.js'),
    } : {}
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
});
```

---

## 3. Centralized Env-Based Theming & Tailwind v4 Integration

Tailwind CSS v4 is a CSS-first design tool that deprecates `tailwind.config.js` in favor of inline `@theme` directives within the main CSS file. We leverage this CSS-first architecture to build a highly reactive, environment-variable-driven runtime theming system.

### Workspace theme sharing structure
1. **Shared CSS File**: We create `packages/uam_shared/styles/theme.css`. This file defines custom Tailwind theme variables that point to standard, global CSS Custom Properties (variables) bound to `:root` (or `document.documentElement`):
```css
@theme {
  --color-primary: var(--theme-primary, #3b82f6);
  --color-primary-hover: var(--theme-primary-hover, #2563eb);
  --color-primary-text: var(--theme-primary-text, #ffffff);
  
  --color-heading: var(--theme-heading, #0f172a);
  --color-body: var(--theme-body, #475569);
  --color-bg-main: var(--theme-bg-main, #f8fafc);
  --color-bg-card: var(--theme-bg-card, #ffffff);
  --color-border-custom: var(--theme-border-custom, rgba(243, 244, 246, 1));
  
  /* Status Colors */
  --color-success: var(--theme-success, #059669);
  --color-error: var(--theme-error, #dc2626);
  --color-warning: var(--theme-warning, #9a6500);
  --color-info: var(--theme-info, #1a5fa3);
  
  /* Typography Scale */
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  
  --text-title: 20px;
  --text-section: 18px;
  --text-body: 13px;
  --text-label: 12px;
  --text-th: 10.5px;
  
  /* Border Radiuses (SWIFT Platform soft geometry) */
  --radius-input: var(--theme-radius-input, 8px);
  --radius-card: var(--theme-radius-card, 12px);
  --radius-button: var(--theme-radius-button, 14px);
}
```

2. **Tailwind compilation in Host and Remotes**: In `index.css` of `uam_host` and all 4 remotes, we simply import Tailwind and our shared CSS theme file:
```css
@import "tailwindcss";
@import "../../uam_shared/styles/theme.css";

@custom-variant dark (&:where(.dark, .dark *));
```
Tailwind v4 compiles these `@theme` mappings, giving us dynamic utility classes: `bg-primary`, `text-heading`, `rounded-input`, `rounded-card`, `rounded-button`, etc.

3. **Runtime Environment Injection**: 
At startup, the Host Shell loads tokens from its `.env` file (via `import.meta.env`) and injects them as global CSS variables in the active DOM tree. Because Module Federation runs remote modules inside the Host's active document, the remotes automatically inherit these values at runtime!
In `uam_host/src/main.jsx`:
```javascript
const themeTokens = {
  '--theme-primary': import.meta.env.VITE_THEME_PRIMARY,
  '--theme-primary-hover': import.meta.env.VITE_THEME_PRIMARY_HOVER,
  '--theme-primary-text': import.meta.env.VITE_THEME_PRIMARY_TEXT,
  '--theme-heading': import.meta.env.VITE_THEME_HEADING,
  '--theme-body': import.meta.env.VITE_THEME_BODY,
  '--theme-bg-main': import.meta.env.VITE_THEME_BG_MAIN,
  '--theme-bg-card': import.meta.env.VITE_THEME_BG_CARD,
  '--theme-border-custom': import.meta.env.VITE_THEME_BORDER_CUSTOM,
  '--theme-success': import.meta.env.VITE_THEME_SUCCESS,
  '--theme-error': import.meta.env.VITE_THEME_ERROR,
  '--theme-warning': import.meta.env.VITE_THEME_WARNING,
  '--theme-info': import.meta.env.VITE_THEME_INFO,
  '--theme-radius-input': import.meta.env.VITE_THEME_RADIUS_INPUT,
  '--theme-radius-card': import.meta.env.VITE_THEME_RADIUS_CARD,
  '--theme-radius-button': import.meta.env.VITE_THEME_RADIUS_BUTTON,
};

Object.entries(themeTokens).forEach(([cssKey, tokenValue]) => {
  if (tokenValue) {
    document.documentElement.style.setProperty(cssKey, tokenValue);
  }
});
```

---

## 4. Shared AuthContext, API Client, and Mock/Real Data Strategy

### AuthContext and API Wrapper Exposure
- `uam_host` acts as the single source of truth for identity (`AuthContext`) and communications (`api.js`). 
- When the Host is compiled, it exposes these modules. Remotes import them at runtime using federated imports: `import { useAuth } from 'uam_host/AuthContext'` and `import { userApi } from 'uam_host/api'`.
- React Context matches singletons because of the `shared` React dependency, ensuring no "duplicate context provider" errors occur and that the remote views react instantly to login/logout/session expiry events.

### Interceptor & Session Expiry Events
The Host's `api.js` automatically listens to unauthorized status codes (401/403) and dispatches a `'session-expired'` event. `AuthContext` listens to this event on the global `window` object to automatically log the user out and redirect them to `/login`. Since remotes run in the same browser window context, this communication is fully transparent.

### Handling Mock vs. Real Data (`data.js` and local storage database)
To allow testing and development without a running backend, we configure a dual-mode API wrapper in `api.js`. The mode is toggled using `VITE_API_MODE=mock` or `VITE_API_MODE=real` in the root `.env`.

When in `mock` mode:
1. `api.js` intercepts all calls and mimics standard backend latency and responses.
2. It uses `localStorage` as a client-side database to persist changes (Create, Update, Delete, Toggle Status) across page refreshes.
3. On application bootstrap, `api.js` checks if mock data exists in `localStorage`. If not, it populates it using the schemas in `src/data.js`.
4. **Ports and Origin Sharing**: Since Module Federation executes all remote code inside the Host Shell tab (at `http://localhost:5000`), the remotes and the host share the exact same origin (`http://localhost:5000`). Therefore, they share the exact same Local Storage space, keeping the database in complete sync.
5. In standalone development (e.g. starting a remote at `http://localhost:5001` with `process.env.STANDALONE === 'true'`), the remote falls back to its local mock state.

Here is the implementation plan for the mock database interceptor in `api.js`:
```javascript
import { initialUsers, initialDepartments, initialProfiles, initialPolicies } from './data';

const IS_MOCK = import.meta.env.VITE_API_MODE === 'mock';

// Seed mock database in local storage
if (IS_MOCK) {
  if (!localStorage.getItem('mock_users')) localStorage.setItem('mock_users', JSON.stringify(initialUsers));
  if (!localStorage.getItem('mock_departments')) localStorage.setItem('mock_departments', JSON.stringify(initialDepartments));
  if (!localStorage.getItem('mock_profiles')) localStorage.setItem('mock_profiles', JSON.stringify(initialProfiles));
  if (!localStorage.getItem('mock_policies')) localStorage.setItem('mock_policies', JSON.stringify(initialPolicies));
  if (!localStorage.getItem('mock_system_logs')) localStorage.setItem('mock_system_logs', JSON.stringify([]));
  if (!localStorage.getItem('mock_role_logs')) localStorage.setItem('mock_role_logs', JSON.stringify([]));
}

// Intercept wrapper
async function mockFetch(resource, payload = null, action = 'GET') {
  await new Promise(resolve => setTimeout(resolve, 300)); // Mimic API latency
  let data = JSON.parse(localStorage.getItem(resource) || '[]');

  switch (action) {
    case 'GET':
      return data;
    case 'POST':
      const newRecord = { id: Math.random().toString(36).substr(2, 9).toUpperCase(), ...payload, createdDate: new Date().toISOString() };
      data.push(newRecord);
      localStorage.setItem(resource, JSON.stringify(data));
      return newRecord;
    // ... implement PUT, DELETE, PATCH updates
  }
}
```

---

## 5. Setup and Workspace Blueprint

We configure a Monorepo workspace utilizing `npm workspaces`.

### Monorepo Folder Structure

```
uam_workspace/
├── package.json               # Root monorepo configuration
├── .env                       # Centralized theme tokens and mode settings
├── packages/
│   ├── uam_shared/            # Shared styles and configurations
│   │   ├── package.json
│   │   └── styles/
│   │       └── theme.css      # Shared Tailwind v4 Theme directive mappings
│   ├── uam_host/              # Host Shell Application (Port 5000)
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── src/
│   │       ├── main.jsx       # Parses .env and injects variables, mounts App
│   │       ├── App.jsx        # Routing system, imports remote views dynamically
│   │       ├── api.js         # Unified API client / Mock data interceptor
│   │       ├── data.js        # Seed mock database values
│   │       ├── index.css      # Imports tailwindcss & shared theme styles
│   │       ├── context/
│   │       │   └── AuthContext.jsx
│   │       └── components/
│   │           ├── LoginView.jsx
│   │           ├── MyAccountView.jsx
│   │           ├── ChangePasswordView.jsx
│   │           └── UnauthorizedView.jsx
│   ├── uam_users/             # Users View MFE (Port 5001)
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── src/
│   │       ├── index.css
│   │       ├── components/
│   │       │   └── UsersView.jsx
│   │       └── standalone/    # Stands alone mocks for development without Host
│   │           ├── AuthContext.jsx
│   │           └── api.js
│   ├── uam_profiles/          # Profiles View MFE (Port 5002)
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── src/
│   │       ├── index.css
│   │       ├── components/
│   │       │   └── ProfilesView.jsx
│   │       └── standalone/
│   ├── uam_departments/       # Departments View MFE (Port 5003)
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── src/
│   │       ├── index.css
│   │       ├── components/
│   │       │   └── DepartmentsView.jsx
│   │       └── standalone/
│   └── uam_audit/             # Audit Logs View MFE (Port 5004)
│       ├── package.json
│       ├── vite.config.js
│       └── src/
│           ├── index.css
│           ├── components/
│           │   └── AuditLogsView.jsx
│           └── standalone/
```

### Root Package Config (`uam_workspace/package.json`):
```json
{
  "name": "uam_workspace",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "dev": "npm run dev --workspaces --parallel",
    "build": "npm run build --workspaces",
    "preview": "npm run preview --workspaces --parallel"
  }
}
```

### Setup and Build Execution Commands
1. **Install all packages recursively and link shared workspaces**:
   ```bash
   npm install
   ```
2. **Start all packages in development mode simultaneously**:
   ```bash
   npm run dev
   ```
3. **Build all packages for production deployment**:
   ```bash
   npm run build
   ```
4. **Preview all production builds locally**:
   ```bash
   npm run preview
   ```
