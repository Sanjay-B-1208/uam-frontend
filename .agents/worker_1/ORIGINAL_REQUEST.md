## 2026-07-06T10:36:13Z

Set up the workspace environment for the UAM Microfrontend migration.

Your tasks are:
1. Create a root `package.json` in `d:\UAM frontend\` defining an npm workspace containing `packages/*`.
2. Create the folder structures under `d:\UAM frontend\packages/`:
   - `uam_shared/`
   - `uam_host/`
   - `uam_users/`
   - `uam_profiles/`
   - `uam_departments/`
   - `uam_audit/`
3. Create `d:\UAM frontend\.env` at the root directory with the SWIFT Platform visual language colors, sizes, and modes:
   ```env
   VITE_API_MODE=mock
   VITE_THEME_PRIMARY=#3b82f6
   VITE_THEME_PRIMARY_HOVER=#2563eb
   VITE_THEME_PRIMARY_TEXT=#ffffff
   VITE_THEME_HEADING=#0f172a
   VITE_THEME_BODY=#475569
   VITE_THEME_BG_MAIN=#f8fafc
   VITE_THEME_BG_CARD=#ffffff
   VITE_THEME_BORDER_CUSTOM=rgba(241,245,249,1)
   VITE_THEME_SUCCESS=#059669
   VITE_THEME_ERROR=#dc2626
   VITE_THEME_WARNING=#9a6500
   VITE_THEME_INFO=#1a5fa3
   VITE_THEME_RADIUS_INPUT=8px
   VITE_THEME_RADIUS_CARD=12px
   VITE_THEME_RADIUS_BUTTON=14px
   ```
4. Create `packages/uam_shared/styles/theme.css` implementing Tailwind CSS v4 `@theme` configuration mapping these VITE_THEME_* properties to CSS custom properties.
5. Create package.json files for each package. All packages should share the React 19, react-dom 19, react-router-dom 7, lucide-react, and Tailwind v4 dependencies, as well as `@originjs/vite-plugin-federation` in devDependencies or dependencies. Ensure package scripts are set up correctly.
6. Run `npm install` at the root to resolve all workspace dependencies. Verify that the build and dependencies are sound.
