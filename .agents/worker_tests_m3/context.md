# Worker Context - E2E Test Suite Implementation (Milestone 3, 4, 5)

## Objective
Write a complete requirement-driven, opaque-box E2E test suite using Vitest + React Testing Library. This suite must cover all 71 test cases mapped in `TEST_INFRA.md`.

## Task Details

1. **API Mock Layer**: Create `uam_design/src/test/mockApi.js`.
   - Implement an in-memory database (`mockDb`) holding deep-copied initial arrays of users, profiles, departments, policies, system logs, and role assignment logs from `uam_design/src/data.js`.
   - Provide a `resetMockDb()` function that returns `mockDb` to its original state.
   - Use `vi.mock('../api', ...)` to intercept and mock the methods of `userApi`, `profileApi`, `departmentApi`, `authApi`, `auditApi`, and `selfServiceApi` using the in-memory database.

2. **Register Mock globally**: Update `uam_design/src/test/setup.js` to import `uam_design/src/test/mockApi.js`. This registers the API mock for all test runs and registers cleanups (`afterEach` calling `cleanup()`, `vi.clearAllMocks()`, `localStorage.clear()`, and `resetMockDb()`).

3. **Test Case Implementations**:
   Write the 71 test cases across the following files:

   - **`uam_design/src/test/auth.test.jsx`**
     - AUTH-T1-1: Successful login with LDAP superadmin.
     - AUTH-T1-2: Successful login with Local credentials.
     - AUTH-T1-3: Successful login with SSO credentials.
     - AUTH-T1-4: Logout redirects to /login and clears localStorage.
     - AUTH-T1-5: Unauthenticated access to /users redirects to /login.
     - AUTH-T2-1: Invalid login credentials shows error message.
     - AUTH-T2-2: Session expiry (401/403 API response event) redirects to /login.
     - AUTH-T2-3: USER role user redirects to /unauthorized.
     - AUTH-T2-4: Change password with incorrect current password shows error.
     - AUTH-T2-5: Change password with mismatched passwords shows error.
     - COMB-T3-1: Login as Admin, change user profile, logout, login as user, verify view.
     - SCEN-T4-2: Suspend / Reactivate User lifecycle and verify audit logs.

   - **`uam_design/src/test/users.test.jsx`**
     - USER-T1-1: View user list table columns.
     - USER-T1-2: Search users.
     - USER-T1-3: Filter users by Department.
     - USER-T1-4: Filter users by Profile.
     - USER-T1-5: Filter users by Status.
     - USER-T2-1: Create user empty fields shows error.
     - USER-T2-2: Create user duplicate ID shows error.
     - USER-T2-3: Edit user details.
     - USER-T2-4: Delete user.
     - USER-T2-5: Bulk update user status.
     - COMB-T3-2: Create Profile -> Assign to new User -> Verify.
     - SCEN-T4-3: Bulk deactivate users and check audit log entries.

   - **`uam_design/src/test/profiles.test.jsx`**
     - PROF-T1-1: View profiles list columns.
     - PROF-T1-2: Create profile.
     - PROF-T1-3: Edit profile.
     - PROF-T1-4: Delete unused profile.
     - PROF-T1-5: Filter profiles by name.
     - PROF-T2-1: Create profile missing fields shows error.
     - PROF-T2-2: Create profile duplicate reference code shows error.
     - PROF-T2-3: Try deleting assigned profile (displays error/disabled).
     - PROF-T2-4: Deprecate profile and verify user assignment.
     - PROF-T2-5: Profile search no results.
     - COMB-T3-3: Create Department -> Create Profile in it -> Verify list.

   - **`uam_design/src/test/departments.test.jsx`**
     - DEPT-T1-1: View department list.
     - DEPT-T1-2: Create department SAME.
     - DEPT-T1-3: Create department CROSS.
     - DEPT-T1-4: Edit department details.
     - DEPT-T1-5: Delete department.
     - DEPT-T2-1: Create department empty fields shows error.
     - DEPT-T2-2: Create department duplicate code shows error.
     - DEPT-T2-3: Delete department with assigned users/profiles shows error.
     - DEPT-T2-4: Edit department visibility rules.
     - DEPT-T2-5: Department search no results.
     - COMB-T3-4: Delete department, verify system log entry.

   - **`uam_design/src/test/audit.test.jsx`**
     - AUDIT-T1-1: View Role Assignments table.
     - AUDIT-T1-2: View System Logs table.
     - AUDIT-T1-3: Filter logs search query.
     - AUDIT-T1-4: Filter logs date range.
     - AUDIT-T1-5: Filter logs action type/severity.
     - AUDIT-T2-1: Audit search empty state.
     - AUDIT-T2-2: Logs are read-only (no edit/delete buttons).
     - AUDIT-T2-3: Logs sorted by timestamp descending.
     - AUDIT-T2-4: Assigning user profile adds role assignments audit entry.
     - AUDIT-T2-5: Pagination check if logs > 10.
     - COMB-T3-6: Edit profile policy, verify in system logs.

   - **`uam_design/src/test/theme.test.jsx`**
     - THEME-T1-1: Confirm SWIFT color styling on page.
     - THEME-T1-2: Dark mode toggle state preserves.
     - THEME-T1-3: Soft geometry present (rounded corners).
     - THEME-T1-4: Backdrop blur check.
     - THEME-T1-5: Card elevation shadows present.
     - THEME-T2-1: Responsive layout checklist or view check.
     - THEME-T2-2: Modify shared config variables and check styles.
     - THEME-T2-3: Status pills use correct colors (e.g. bg-green-50).
     - THEME-T2-4: Primary buttons black hover class.
     - THEME-T2-5: Batch action bar visibility.
     - COMB-T3-5: Dark mode state persists across logout/login.

   - **`uam_design/src/test/scenarios.test.jsx`**
     - SCEN-T4-1: New Department & User Onboarding Flow.
     - SCEN-T4-4: Microfrontend Dynamic Routing & Parity.
     - SCEN-T4-5: Theme Propagated Config Change.

4. **Verify Execution**: Run `npm run test` inside `uam_design/` to execute all 71 test cases. Ensure they compile and pass.
5. **Document Results**: Write all test outcomes, execution times, and reports to `handoff.md` in your working directory.
