import React from 'react'

export default function App() {
  return (
    <div className="p-6 bg-bg-card rounded-card border border-gray-100 shadow-md">
      <h2 className="text-xl font-bold text-heading mb-2">Departments Module</h2>
      <p className="text-sm text-body mb-4">This module handles department directory and structural organization hierarchy.</p>
      <button className="px-4 py-2 bg-primary text-primary-text rounded-button hover:bg-primary-hover transition-colors shadow-sm">
        Add Department
      </button>
    </div>
  )
}
