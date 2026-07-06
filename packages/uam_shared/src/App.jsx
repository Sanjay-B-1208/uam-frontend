import React from 'react'

export default function App() {
  return (
    <div className="min-h-screen bg-bg-main p-8 text-body font-sans">
      <div className="max-w-4xl mx-auto bg-bg-card p-8 rounded-card shadow-md border border-gray-100">
        <h1 className="text-2xl font-bold text-heading mb-2">SWIFT Visual System Preview</h1>
        <p className="text-sm text-body/80 mb-8">Design tokens, colors, and geometries mapped to CSS custom variables via Tailwind CSS v4.</p>

        <section className="mb-8">
          <h2 className="text-lg font-semibold text-heading mb-4 border-b border-gray-100 pb-2">Color Palette</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-card bg-primary text-primary-text flex flex-col justify-end h-24">
              <span className="text-xs opacity-75">Primary</span>
              <span className="font-mono text-xs">VITE_THEME_PRIMARY</span>
            </div>
            <div className="p-4 rounded-card bg-primary-hover text-primary-text flex flex-col justify-end h-24">
              <span className="text-xs opacity-75">Primary Hover</span>
              <span className="font-mono text-xs">PRIMARY_HOVER</span>
            </div>
            <div className="p-4 rounded-card bg-success text-white flex flex-col justify-end h-24">
              <span className="text-xs opacity-75">Success</span>
              <span className="font-mono text-xs">VITE_THEME_SUCCESS</span>
            </div>
            <div className="p-4 rounded-card bg-error text-white flex flex-col justify-end h-24">
              <span className="text-xs opacity-75">Error</span>
              <span className="font-mono text-xs">VITE_THEME_ERROR</span>
            </div>
            <div className="p-4 rounded-card bg-warning text-white flex flex-col justify-end h-24">
              <span className="text-xs opacity-75">Warning</span>
              <span className="font-mono text-xs">VITE_THEME_WARNING</span>
            </div>
            <div className="p-4 rounded-card bg-info text-white flex flex-col justify-end h-24">
              <span className="text-xs opacity-75">Info</span>
              <span className="font-mono text-xs">VITE_THEME_INFO</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-heading mb-4 border-b border-gray-100 pb-2">Geometry & Layout</h2>
          <div className="flex flex-wrap gap-4 items-center">
            <button className="px-6 py-3 bg-primary text-primary-text rounded-button shadow-sm font-medium hover:bg-primary-hover transition-colors">
              Button (Radius Button)
            </button>
            <div className="p-4 border border-border-custom bg-bg-main rounded-input text-sm">
              Input Box (Radius Input)
            </div>
            <div className="p-6 border border-border-custom bg-bg-card rounded-card shadow-sm text-sm">
              Card (Radius Card)
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
