# Scope: E2E Testing Track

## Architecture
- **Test Runner**: Vitest + React Testing Library (RTL) / JSDOM OR Playwright. We will write standard, robust frontend tests. If we use Vitest, we can run tests directly against our React components and routes using a mock browser environment, intercepting API requests via mock handlers (like MSW or simple fetch spy/mocks in `api.js`). If we use Playwright, we run tests against a live dev server.
- **Mocking**: All API calls (under `/api/*`) are mocked at the network or module level to ensure tests are 100% self-contained and run without external dependencies.
- **Parity**: Tests must verify both the monolithic application and the future federated microfrontends.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | Test Plan Formulation | Define 4-tier test cases and publish TEST_INFRA.md | none | IN_PROGRESS |
| 2 | Test Infra Setup | Configure test runner (Vitest/Playwright), mock API layer, and layout | M1 | PLANNED |
| 3 | Tier 1 Tests | Implement all happy-path feature coverage test cases (>=30) | M2 | PLANNED |
| 4 | Tier 2 Tests | Implement all boundary and edge case test cases (>=30) | M3 | PLANNED |
| 5 | Tier 3 & 4 Tests | Implement cross-feature and real-world scenario tests (>=11) | M4 | PLANNED |
| 6 | Verification & Sign-off | Run tests, verify zero failures, and publish TEST_READY.md | M5 | PLANNED |

## Interface Contracts
- **Host ↔ Remotes**:
  - Global `AuthContext` must be consumed by all remotes.
  - Port mapping: Host on 3000, Users on 3001, Profiles on 3002, Departments on 3003, Audit on 3004 (or dynamic ports configured in shared env).
  - Shared API paths: `/api/users`, `/api/departments`, `/api/profiles`, `/api/auth`, `/api/audit`.

## Test Plan Detail (4-Tier Methodology)

### Tier 1 - Feature Coverage (N=6, 5 per feature = 30 cases)
1. **AUTH-T1-1**: Login with valid LDAP credentials (superadmin).
2. **AUTH-T1-2**: Login with valid Local credentials.
3. **AUTH-T1-3**: Login with valid SSO credentials.
4. **AUTH-T1-4**: Logout clears auth state and redirects to login page.
5. **AUTH-T1-5**: Access protected routes (e.g. `/users`) when unauthenticated redirects to `/login`.
6. **USER-T1-1**: View user list table with all columns (id, name, email, profile, department, status, last login).
7. **USER-T1-2**: Search/filter users by text query (name, email, or id).
8. **USER-T1-3**: Filter users by Department dropdown.
9. **USER-T1-4**: Filter users by Profile dropdown.
10. **USER-T1-5**: Filter users by Status dropdown.
11. **PROF-T1-1**: View profiles list with reference code, name, department, policy, status, and description.
12. **PROF-T1-2**: Create a new profile with valid data.
13. **PROF-T1-3**: Edit an existing profile's name, description, and status.
14. **PROF-T1-4**: Delete an unused profile.
15. **PROF-T1-5**: Filter profiles by name/reference code.
16. **DEPT-T1-1**: View department list with code, name, description, visibility rules, and creation date.
17. **DEPT-T1-2**: Create a new department with SAME visibility rule.
18. **DEPT-T1-3**: Create a new department with CROSS visibility rule.
19. **DEPT-T1-4**: Edit department code, name, and description.
20. **DEPT-T1-5**: Delete a department.
21. **AUDIT-T1-1**: View Audit Logs page showing Role Assignments log table.
22. **AUDIT-T1-2**: View System Logs table with details.
23. **AUDIT-T1-3**: Filter audit logs by search query.
24. **AUDIT-T1-4**: Filter audit logs by date range.
25. **AUDIT-T1-5**: Filter audit logs by action type or severity.
26. **THEME-T1-1**: UI elements use SWIFT Platform colors (Primary `#3b82f6`, etc.).
27. **THEME-T1-2**: Toggle dark mode preserves theme state across navigations.
28. **THEME-T1-3**: UI elements use soft geometry (rounded corners like `rounded-xl`, `rounded-2xl`).
29. **THEME-T1-4**: Modals/drawers display backdrop blur (`bg-gray-900/40 backdrop-blur-sm`).
30. **THEME-T1-5**: Subtle elevations and shadows are present on cards and headers.

### Tier 2 - Boundary & Corner Cases (N=6, 5 per feature = 30 cases)
31. **AUTH-T2-1**: Login with invalid username/password displays appropriate error message.
32. **AUTH-T2-2**: Session expiry (401/403 API response) triggers automatic logout and redirects to `/login`.
33. **AUTH-T2-3**: Accessing admin-only route with a user having only 'USER' role redirects to `/unauthorized`.
34. **AUTH-T2-4**: Change password with incorrect current password displays error.
35. **AUTH-T2-5**: Change password with mismatched new password and confirm password displays error.
36. **USER-T2-1**: Create new user with missing required fields shows validation errors.
37. **USER-T2-2**: Create new user with duplicate ID shows error.
38. **USER-T2-3**: Edit user details (change name, email, department, profile) and save changes.
39. **USER-T2-4**: Delete a user and confirm they are removed from the list.
40. **USER-T2-5**: Bulk update user status: select multiple users, change status (e.g., Deactivate), verify all updated.
41. **PROF-T2-1**: Create profile with empty name/reference code displays validation errors.
42. **PROF-T2-2**: Create profile with duplicate reference code displays error.
43. **PROF-T2-3**: Try to delete a profile that is currently assigned to a user (shows error or is disabled).
44. **PROF-T2-4**: Update profile status to 'Deprecated' and verify it affects user assignment options.
45. **PROF-T2-5**: Profile search with no matching results displays a fallback empty state.
46. **DEPT-T2-1**: Create department with empty code/name displays validation errors.
47. **DEPT-T2-2**: Create department with duplicate code displays error.
48. **DEPT-T2-3**: Try to delete a department with assigned users/profiles (shows error).
49. **DEPT-T2-4**: Edit visibility rules and verify it saves correctly.
50. **DEPT-T2-5**: Department search with no matching results displays a fallback empty state.
51. **AUDIT-T2-1**: Search for non-existent log entry displays empty state.
52. **AUDIT-T2-2**: Verify logs are read-only (no edit/delete buttons present).
53. **AUDIT-T2-3**: Verify log timestamp sorting (newest first).
54. **AUDIT-T2-4**: Verify that actioning a user status change creates a corresponding entry in role assignments audit log.
55. **AUDIT-T2-5**: Verify pagination of audit logs when logs exceed 10 entries.
56. **THEME-T2-1**: Verify layout responsiveness on small screens.
57. **THEME-T2-2**: Modify shared theme configuration values and verify they propagate to elements.
58. **THEME-T2-3**: Verify status pills use correct colors (e.g. `bg-green-50` for Active).
59. **THEME-T2-4**: Verify primary buttons use black hover state (`hover:bg-gray-800`).
60. **THEME-T2-5**: Verify batch action bar is hidden by default and animate-appears on row selection.

### Tier 3 - Cross-Feature Combinations (N = 6 cases)
61. **COMB-T3-1**: Auth + User Management: Log in as Admin, update a user's profile, log out, log in as that user and verify new profile permissions/view changes.
62. **COMB-T3-2**: User Management + Profile Management: Create a new Profile, assign it to a new User, and verify the user displays that profile.
63. **COMB-T3-3**: Profile Management + Department Management: Create a Department, create a Profile associated with that Department, verify profile list reflects association.
64. **COMB-T3-4**: Department + Audit Logs: Delete a department, check system logs to verify the deletion was logged.
65. **COMB-T3-5**: Auth + Centralized Theming: Log in, change theme to dark mode, log out, verify login page preserves/inherits the dark mode or layout consistency.
66. **COMB-T3-6**: Profile + Audit: Modify profile's security policy, verify it is recorded in the Role Assignments or System Logs.

### Tier 4 - Real-World Application Scenarios (5 cases)
67. **SCEN-T4-1**: **New Department & User Onboarding Flow**: Create a new department `DEPT-SEC-IN`, create a new security policy / profile `PRF-SEC-ADMIN` in that department, create a new user `John Doe` assigned to that profile, log in as John Doe, verify access is restricted/allowed according to profile.
68. **SCEN-T4-2**: **Account Suspension & Re-activation Lifecycles**: Admin logs in, suspends user `AK57716`, user tries to log in (access denied), Admin re-activates user, user successfully logs in, logs out, and checks audit log to confirm both actions were logged.
69. **SCEN-T4-3**: **Multi-User Security Audit & Review**: Admin logs in, updates 3 users' statuses to inactive via bulk actions, views Audit Logs to verify all 3 updates are listed in order, then logs out.
70. **SCEN-T4-4**: **Microfrontend Dynamic Routing and Parity**: Host Shell routing between User, Profile, Department, and Audit logs, ensuring shared state, clean transitions, and correct header highlighting.
71. **SCEN-T4-5**: **Theme Propagated Config Change**: Change the global config variables (primary color `#3b82f6` -> `#ef4444`, rounding `rounded-xl` -> `rounded-none`), verify the updated styles apply correctly to buttons, inputs, and tables across views.
