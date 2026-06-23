import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, X, ChevronDown } from 'lucide-react';
import { initialDepartments } from '../data';

export default function DepartmentsView() {
  const [departments, setDepartments] = useState(initialDepartments);
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Panel State (Floating Modal)
  const [panel, setPanel] = useState({
    isOpen: false,
    action: null,
    formData: { id: '', code: '', description: '' }
  });

  // Filter Logic
  const filteredDepts = departments.filter(d => 
    d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    searchQuery === ''
  );

  // Selection Handlers
  const handleSelectAll = (e) => {
    e.target.checked ? setSelectedRows(filteredDepts.map(d => d.id)) : setSelectedRows([]);
  };

  const handleSelectRow = (id) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  // Panel Handlers
  const openPanel = (actionType) => {
    if (actionType === 'ADD') {
      setPanel({ isOpen: true, action: 'ADD', formData: { id: '', code: '', description: '' } });
      return;
    }
    const target = departments.find(d => d.id === selectedRows[0]);
    if (!target) return;
    setPanel({ isOpen: true, action: actionType, formData: { ...target } });
  };

  const handlePanelSubmit = (e) => {
    e.preventDefault();
    const { action, formData } = panel;

    if (action === 'ADD') {
      const newDept = {
        id: 'D_' + formData.code.toUpperCase(),
        code: formData.code.toUpperCase(),
        description: formData.description,
        created: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      setDepartments([newDept, ...departments]);
    } else if (action === 'EDIT') {
      setDepartments(departments.map(d => d.id === formData.id ? { ...d, code: formData.code.toUpperCase(), description: formData.description } : d));
    } else if (action === 'DELETE') {
      setDepartments(departments.filter(d => !selectedRows.includes(d.id)));
    }

    setPanel({ isOpen: false, action: null, formData: { id: '', code: '', description: '' } });
    setSelectedRows([]);
  };

  const hasSelection = selectedRows.length > 0;
  const isSingleSelection = selectedRows.length === 1;

  const panelTitle = panel.action === 'ADD' ? 'Register New Unit' 
    : panel.action === 'EDIT' ? 'Update Unit Details' 
    : 'Decommission Unit(s)';

  return (
    <main className="px-6 lg:px-12 py-10 max-w-[1600px] mx-auto w-full font-sans text-gray-900 relative">
      
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <h2 className="text-3xl font-light text-gray-900 tracking-tight">Business Departments</h2>
          <p className="text-sm text-gray-500 mt-1">Manage organizational units, division codes, and corporate groupings.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={() => openPanel('ADD')} className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer">
            <Plus size={16} />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {/* --- Search Box --- */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 mb-8 border border-gray-100 shadow-sm">
        <div className="max-w-2xl">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Department Code / Unit Name</label>
          <div className="relative mb-4">
            <Search size={16} className="absolute left-4 top-3.5 text-gray-400" />
            <input 
              type="text" 
              placeholder="e.g. 'GTS' or 'Global Treasury'..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400"
            />
          </div>
          
          <div className="flex justify-end">
            {searchQuery ? (
              <button onClick={() => setSearchQuery('')} className="px-6 py-2.5 bg-gray-100 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer">
                Clear Filters
              </button>
            ) : (
              <div className="h-[38px]"></div> /* Placeholder */
            )}
          </div>
        </div>
      </div>

      {/* --- Batch Action Bar --- */}
      <div className={`flex flex-col sm:flex-row items-center gap-4 mb-4 transition-all duration-300 ${hasSelection ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none absolute'}`}>
        <div className="flex flex-wrap items-center gap-4 bg-gray-900 text-white px-5 py-2.5 rounded-2xl text-sm font-medium shadow-md">
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">{selectedRows.length} selected</span>
          <div className="w-px h-5 bg-white/20"></div>
          
          {isSingleSelection && (
            <button onClick={() => openPanel('EDIT')} className="flex items-center gap-2 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
              <Edit2 size={16} /> Edit
            </button>
          )}
          
          <button onClick={() => openPanel('DELETE')} className="flex items-center gap-2 text-red-400 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <Trash2 size={16} /> Decommission
          </button>
        </div>
      </div>

      {/* --- Data Table --- */}
      <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 ${!hasSelection ? 'mt-0' : 'mt-4'}`}>
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-gray-100 text-[12px] font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/50">
                <th className="py-4 px-6 w-12 text-center">
                  <input type="checkbox" onChange={handleSelectAll} checked={filteredDepts.length > 0 && selectedRows.length === filteredDepts.length} className="rounded-sm border-gray-300 text-black focus:ring-black cursor-pointer w-4 h-4 transition-all"/>
                </th>
                <th className="py-4 px-6 w-32">Unit Code</th>
                <th className="py-4 px-6">Official Department Name</th>
                <th className="py-4 px-6 w-48 text-right">Record Created</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700 font-normal divide-y divide-gray-50">
              {filteredDepts.length > 0 ? filteredDepts.map((row) => {
                const isChecked = selectedRows.includes(row.id);
                return (
                  <tr key={row.id} className={`group hover:bg-gray-50/80 transition-colors ${isChecked ? 'bg-gray-50' : 'bg-white'}`}>
                    <td className="py-4 px-6 text-center">
                      <input type="checkbox" checked={isChecked} onChange={() => handleSelectRow(row.id)} className="rounded-sm border-gray-300 text-black focus:ring-black cursor-pointer w-4 h-4 transition-all opacity-0 group-hover:opacity-100 checked:opacity-100"/>
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-mono font-bold bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-md text-[11px] tracking-widest text-gray-800">
                        {row.code}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-medium text-gray-900">{row.description}</td>
                    <td className="py-4 px-6 text-right text-gray-400 text-xs font-mono">{row.created}</td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-gray-400">
                    No departments found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex flex-row items-center gap-2 whitespace-nowrap">
            <span>Rows per page:</span>
            <div className="relative">
              <select className="appearance-none bg-transparent font-medium text-gray-700 focus:outline-none cursor-pointer pr-5 py-1">
                <option>10</option>
                <option>20</option>
                <option>50</option>
              </select>
              <ChevronDown size={14} className="absolute right-0 top-1 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <span>1 - {filteredDepts.length} of {departments.length}</span>
            <div className="flex gap-1">
              <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"><ChevronLeft size={16} /></button>
              <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* --- Floating Centered Modal --- */}
      {panel.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div 
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200" 
            onClick={() => setPanel({ isOpen: false })}
          />
          
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            
            <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-2xl">
              <div>
                <h3 className="font-semibold text-gray-900 text-xl tracking-tight">{panelTitle}</h3>
              </div>
              <button onClick={() => setPanel({ isOpen: false })} className="p-2 -mr-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">
              <form id="dept-form" onSubmit={handlePanelSubmit} className="space-y-6">
                
                {panel.action === 'DELETE' ? (
                  <div className="border border-red-100 bg-red-50 rounded-xl p-6 text-sm text-red-800">
                    <p className="font-medium mb-3 text-base">Confirm decommission of these departments?</p>
                    <ul className="list-disc pl-5 space-y-2 opacity-80 mb-6 font-medium">
                      {selectedRows.map(id => {
                        const d = departments.find(x => x.id === id);
                        return <li key={id}>{d?.code} - {d?.description}</li>;
                      })}
                    </ul>
                    <p className="text-red-600 font-bold text-xs uppercase tracking-wider bg-red-100 inline-block px-3 py-1 rounded-md">
                      Warning: Active personnel tied to these units will be flagged as unassigned.
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">3-5 Letter Unit Code <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        maxLength={5}
                        required 
                        value={panel.formData.code} 
                        onChange={e => setPanel({...panel, formData: {...panel.formData, code: e.target.value}})} 
                        placeholder="e.g. ENG or GTS" 
                        className="w-full uppercase font-mono px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">Full Division Name <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required 
                        value={panel.formData.description} 
                        onChange={e => setPanel({...panel, formData: {...panel.formData, description: e.target.value}})} 
                        placeholder="e.g. Global Treasury Services" 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400"
                      />
                    </div>
                  </>
                )}
              </form>
            </div>

            <div className="px-8 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0 rounded-b-2xl">
              <button 
                type="button" 
                onClick={() => setPanel({ isOpen: false })} 
                className="px-6 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                form="dept-form" 
                type="submit" 
                className={`px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer ${
                  panel.action === 'DELETE' ? 'bg-red-600 hover:bg-red-700' : 'bg-black hover:bg-gray-800'
                }`}
              >
                {panel.action === 'DELETE' ? 'Decommission Unit' : 'Commit Department'}
              </button>
            </div>
            
          </div>
        </div>
      )}
    </main>
  );
}