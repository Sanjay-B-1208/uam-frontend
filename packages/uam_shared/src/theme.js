/**
 * UAM Platform — Theme Provider
 *
 * Reads VITE_THEME_* variables from the merged environment (.env root + local package .env)
 * and applies them as CSS custom properties on :root at runtime.
 *
 * This runs once at app startup (called from main.jsx in each package).
 *
 * To change any theme value globally, edit the root ../../.env file.
 * To override a value for just one MFE, edit that package's own .env file.
 */
export function initTheme() {
  const e = import.meta.env;

  // ── Explicit mapping: VITE_THEME_* → CSS custom property ──────────────────
  // Each entry: [CSS variable, env key, fallback default]
  const tokenMap = [
    // Brand / Primary
    ['--theme-primary',           e.VITE_THEME_PRIMARY,          '#3b82f6'],
    ['--theme-primary-hover',     e.VITE_THEME_PRIMARY_HOVER,    '#2563eb'],
    ['--theme-primary-text',      e.VITE_THEME_PRIMARY_TEXT,     '#ffffff'],
    ['--theme-accent',            e.VITE_THEME_ACCENT,           '#6366f1'],
    ['--theme-accent-hover',      e.VITE_THEME_ACCENT_HOVER,     '#4f46e5'],

    // Text
    ['--theme-heading',           e.VITE_THEME_HEADING,          '#0f172a'],
    ['--theme-body',              e.VITE_THEME_BODY,             '#475569'],
    ['--theme-muted',             e.VITE_THEME_MUTED,            '#64748b'],
    ['--theme-subtle',            e.VITE_THEME_SUBTLE,           '#94a3b8'],

    // Surfaces
    ['--theme-bg-main',           e.VITE_THEME_BG_MAIN,          '#f8fafc'],
    ['--theme-bg-card',           e.VITE_THEME_BG_CARD,          '#ffffff'],
    ['--theme-bg-surface',        e.VITE_THEME_BG_SURFACE,       '#f1f5f9'],

    // Borders
    ['--theme-border',            e.VITE_THEME_BORDER,           '#e2e8f0'],
    ['--theme-border-secondary',  e.VITE_THEME_BORDER_SECONDARY, '#cbd5e1'],

    // States — Success
    ['--theme-success',           e.VITE_THEME_SUCCESS,          '#059669'],
    ['--theme-success-bg',        e.VITE_THEME_SUCCESS_BG,       '#ecfdf5'],
    ['--theme-success-border',    e.VITE_THEME_SUCCESS_BORDER,   '#a7f3d0'],

    // States — Error
    ['--theme-error',             e.VITE_THEME_ERROR,            '#dc2626'],
    ['--theme-error-bg',          e.VITE_THEME_ERROR_BG,         '#fef2f2'],
    ['--theme-error-border',      e.VITE_THEME_ERROR_BORDER,     '#fecaca'],

    // States — Warning
    ['--theme-warning',           e.VITE_THEME_WARNING,          '#9a6500'],
    ['--theme-warning-bg',        e.VITE_THEME_WARNING_BG,       '#fff8e6'],
    ['--theme-warning-border',    e.VITE_THEME_WARNING_BORDER,   '#fde68a'],

    // States — Info
    ['--theme-info',              e.VITE_THEME_INFO,             '#1a5fa3'],
    ['--theme-info-bg',           e.VITE_THEME_INFO_BG,          '#eff6ff'],
    ['--theme-info-border',       e.VITE_THEME_INFO_BORDER,      '#bfdbfe'],

    // Border Radius
    ['--theme-radius-input',      e.VITE_THEME_RADIUS_DEFAULT,   '8px'],
    ['--theme-radius-card',       e.VITE_THEME_RADIUS_CARD,      '12px'],
    ['--theme-radius-button',     e.VITE_THEME_RADIUS_BUTTON,    '14px'],

    // Typography — Fonts
    ['--theme-font-sans',         e.VITE_THEME_FONT_SANS,        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"],
    ['--theme-font-mono',         e.VITE_THEME_FONT_MONO,        "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace"],

    // Typography — Sizes
    ['--theme-font-size-title',   e.VITE_THEME_FONT_SIZE_TITLE,  '20px'],
    ['--theme-font-size-section', e.VITE_THEME_FONT_SIZE_SECTION,'18px'],
    ['--theme-font-size-body',    e.VITE_THEME_FONT_SIZE_BODY,   '13px'],
    ['--theme-font-size-label',   e.VITE_THEME_FONT_SIZE_LABEL,  '12px'],
    ['--theme-font-size-th',      e.VITE_THEME_FONT_SIZE_TH,     '10.5px'],
  ];

  const root = document.documentElement;
  tokenMap.forEach(([cssVar, envValue, fallback]) => {
    root.style.setProperty(cssVar, envValue || fallback);
  });

  if (import.meta.env.DEV) {
    console.info(
      `%c[UAM Theme] Applied — ${e.VITE_APP_NAME || 'UAM Portal'} (module: ${e.VITE_APP_MODULE || 'unknown'})`,
      'color:' + (e.VITE_THEME_PRIMARY || '#3b82f6') + '; font-weight:600'
    );
  }
}
