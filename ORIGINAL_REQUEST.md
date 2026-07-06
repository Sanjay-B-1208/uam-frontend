# Original User Request

## Initial Request — 2026-07-06T10:31:59+05:30

# Teamwork Project Prompt — Draft

> Status: Launched
> Goal: Execute the requirements via the teamwork multi-agent system

Convert the existing monolithic UAM React Vite frontend into a Microfrontend (MFE) architecture (Host Shell + 4 Remotes) using Vite Module Federation. Simultaneously, overhaul the entire UI to strictly match the "SWIFT Platform" enterprise design language, driven centrally by shared configuration.

Working directory: d:\UAM frontend
Integrity mode: development

## Requirements

### R1. Microfrontend Architecture via Vite Federation
- Split the monolithic app into 5 separate projects: a Host Shell (`uam_host`), and four Remotes (`uam_users`, `uam_profiles`, `uam_departments`, `uam_audit`).
- Use `@originjs/vite-plugin-federation` for module federation.
- The Host must handle Routing and provide the global `AuthContext`.
- The Remotes must consume the `AuthContext` from the Host to ensure a single shared state across all microfrontends (simulating cross-domain hosting).
- **CRITICAL**: Maintain 100% functional parity. All buttons, tables, filters, and API integrations must work exactly as they did in the monolithic architecture.

### R2. SWIFT Platform Enterprise UI Overhaul
- Restyle all components to match the SWIFT Platform visual language.
- **Colors**: Primary `#3b82f6`, Accent `#6366f1`, Heading `#0f172a`, Body `#475569`, Background `#f8fafc`.
- **States**: Success `#059669`, Error `#dc2626`, Warning `#9a6500`, Info `#1a5fa3`.
- **Typography**: `-apple-system` stack. Title 20px semibold, Section 18px semibold, Body 13px, Labels 12px, Table headers 10.5px uppercase tracked. Monospace for IDs/codes.
- **Aesthetics**: Clean, dense, production-like. Soft enterprise shadows, 8px/12px/14px rounded corners, thin borders, compact action buttons and tables. No trendy gradients.

### R3. Centralized Env-Based Theming
- The design tokens (colors, border radiuses, typography rules) must be driven by `.env` files (or a centralized configuration system shared across the workspace).
- Changing a variable in this shared configuration must reflect across the Host Shell and all Microfrontends simultaneously without breaking the application.

## Acceptance Criteria

### Architecture & State
- [ ] Running the dev servers for all 5 applications simultaneously (on different ports) succeeds without errors.
- [ ] The Host Shell successfully dynamically imports and renders the Remote views.
- [ ] Authentication state (`AuthContext`) is successfully shared: logging in via the Host allows the Remote components to read the user's session without Context duplication errors.
- [ ] Full functional parity is confirmed (e.g., API calls, table filtering, drawer toggles all work perfectly within the federated remotes).

### UI & Theming
- [ ] The UI strictly adheres to the SWIFT enterprise design guidelines (correct fonts, colors, spacing, and soft shadows).
- [ ] Table headers, status pills, and buttons reflect the new dense, professional typography and color scales.
- [ ] Modifying a primary color or rounding value in the shared `.env`/config immediately propagates the change to both the Host and all Remotes.
