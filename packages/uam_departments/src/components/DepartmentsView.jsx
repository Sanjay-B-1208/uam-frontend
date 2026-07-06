import { useState, useEffect } from 'react';
import { Search, Plus, Trash2, ChevronLeft, ChevronRight, X, ChevronDown, Pencil, Eye, Loader2, ArrowUpDown } from 'lucide-react';
import { departmentApi } from 'uam_host/api';
import { useAuth } from 'uam_host/AuthContext';

export default function DepartmentsView() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';
  const [departments, setDepartments] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const data = await departmentApi.getAll();
      setDepartments(data || []);
      setError(null);
    } catch (err) {
      setError('Failed to fetch departments: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Centered Modal State (Retained ONLY for DELETE Guard & Batch Actions)
  const [panel, setPanel] = useState({
    isOpen: false,
    action: null, 
    formData: { id: '', code: '', name: '', description: '', visibilityRule: 'SAME' }
  });

  // Unified Drawer State Manager
  const [drawer, setDrawer] = useState({ 
    isOpen: false, 
    mode: 'VIEW', // 'VIEW' | 'EDIT' | 'ADD'
    dept: null 
  });

  // Filter Logic
  const filteredDepts = departments.filter(d => {
    const name = d.name || d.description || '';
    const code = d.code || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           code.toLowerCase().includes(searchQuery.toLowerCase()) ||
           searchQuery === '';
  });

  // Sorting Logic
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const sortedDepts = [...filteredDepts].sort((a, b) => {
    if (!sortConfig.key) return 0;

    let aValue = a[sortConfig.key] || '';
    let bValue = b[sortConfig.key] || '';

    if (sortConfig.key === 'name') {
       aValue = a.name || a.deptName || a.description || '';
       bValue = b.name || b.deptName || b.description || '';
    } else if (sortConfig.key === 'profileCount') {
       aValue = a.profileCount || 0;
       bValue = b.profileCount || 0;
    } else if (sortConfig.key === 'headcount') {
       aValue = a.headcount || 0;
       bValue = b.headcount || 0;
    } else if (sortConfig.key === 'visibilityRule') {
       aValue = a.visibilityRule || 'SAME';
       bValue = b.visibilityRule || 'SAME';
    } else if (sortConfig.key === 'createdDate') {
       aValue = a.createdDate ? new Date(a.createdDate).getTime() : 0;
       bValue = b.createdDate ? new Date(b.createdDate).getTime() : 0;
    }

    if (typeof aValue === 'string') aValue = aValue.toLowerCase();
    if (typeof bValue === 'string') bValue = bValue.toLowerCase();

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Selection Handlers
  const handleSelectAll = (e) => {
    e.target.checked ? setSelectedRows(sortedDepts.map(d => d.id)) : setSelectedRows([]);
  };

  const handleSelectRow = (e, id) => {
    if (e) e.stopPropagation();
    setSelectedRows(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  // -----------------------------------------------------
  // Slide-Over Drawer Logic
  // -----------------------------------------------------
  const openDrawer = (e, mode, dept = null) => {
    if (e) e.stopPropagation();
    
    if (mode === 'ADD') {
      setDrawer({ 
        isOpen: true, 
        mode: 'ADD', 
        dept: { id: '', code: '', name: '', description: '', visibilityRule: 'SAME' } 
      });
      return;
    }
    
    setDrawer({ 
      isOpen: true, 
      mode, 
      dept: { 
        ...dept,
        name: dept.name || dept.deptName || dept.description || '', 
        code: dept.code || dept.refCode || '',
        visibilityRule: dept.visibilityRule || 'SAME'
      } 
    });
  };

  const closeDrawer = () => {
    setDrawer({ isOpen: false, mode: 'VIEW', dept: null });
  };

  const handleDrawerSubmit = async (e) => {
    e.preventDefault();
    const { mode, dept } = drawer;

    try {
      if (mode === 'ADD') {
        const payload = {
          deptName: dept.name,
          description: dept.description,
          visibilityRule: dept.visibilityRule,
          refCode: dept.code ? dept.code.toUpperCase() : '',
          active: true
        };
        const newDept = await departmentApi.create(payload);
        setDepartments([newDept, ...departments]);
        setDrawer({ 
          isOpen: true, 
          mode: 'VIEW', 
          dept: {
            ...newDept,
            name: newDept.name || newDept.deptName || newDept.description || '',
            code: newDept.code || newDept.refCode || '',
            visibilityRule: newDept.visibilityRule || 'SAME'
          } 
        });
      } 
      else if (mode === 'EDIT') {
        const payload = {
          deptName: dept.name,
          description: dept.description,
          visibilityRule: dept.visibilityRule,
          refCode: dept.code ? dept.code.toUpperCase() : '',
          active: dept.active !== false
        };
        const updatedDept = await departmentApi.update(dept.id, payload);
        setDepartments(departments.map(d => String(d.id) === String(updatedDept.id) ? updatedDept : d));
        setDrawer({ 
          isOpen: true, 
          mode: 'VIEW', 
          dept: {
            ...updatedDept,
            name: updatedDept.name || updatedDept.deptName || updatedDept.description || '',
            code: updatedDept.code || updatedDept.refCode || '',
            visibilityRule: updatedDept.visibilityRule || 'SAME'
          } 
        });
      }
    } catch (err) {
      alert('Error saving department: ' + err.message);
    }
  };

  // -----------------------------------------------------
  // Delete Panel Logic
  // -----------------------------------------------------
  const openPanel = (e, actionType, targetRow = null) => {
    if (e) e.stopPropagation();
    const target = targetRow || departments.find(d => d.id === selectedRows[0]);
    setPanel({ 
      isOpen: true, 
      action: actionType, 
      formData: target ? { ...target, name: target.name || target.description } : {} 
    });
  };

  const handlePanelSubmit = async (e) => {
    e.preventDefault();
    if (panel.action === 'DELETE') {
      const targets = selectedRows.length > 0 ? selectedRows : [panel.formData.id];
      try {
        for (const id of targets) {
          await departmentApi.delete(id);
        }
        setDepartments(departments.filter(d => !targets.includes(d.id)));
      } catch (err) {
        alert('Error deleting department(s): ' + err.message);
      }
    }
    setPanel({ isOpen: false, action: null, formData: {} });
    setSelectedRows([]);
  };

  const closePanel = () => setPanel({ isOpen: false, action: null, formData: {} });

  const hasSelection = selectedRows.length > 0;
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');

  // Dynamic calculations for drawer containment from API response
  let boundProfiles = [];
  let boundUsers = [];
  if (drawer.dept) {
    boundProfiles = drawer.dept.assignedProfileNames || [];
    boundUsers = drawer.dept.assignedUserNames || [];
  }

  const SortHeader = ({ label, sortKey, className = "" }) => (
    <th className={`py-4 px-6 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${className}`} onClick={() => handleSort(sortKey)}>
      <div className="flex items-center gap-1">
        {label}
        <ArrowUpDown size={14} className={sortConfig.key === sortKey ? 'text-[#3b82f6]' : 'text-gray-400 opacity-50'} />
      </div>
    </th>
  );

  return (
    <main className="px-6 lg:px-12 py-10 max-w-[1600px] mx-auto w-full font-sans relative text-gray-900 dark:text-gray-100 transition-colors duration-300">
      
      {/* --- Header --- */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-gray-900 dark:text-white">Business Departments</h2>
          <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">Manage organizational units, division codes, and data silos.</p>
        </div>
      </div>

      {/* --- Search Box & Add Action --- */}
      <div className="rounded-2xl p-6 sm:p-8 mb-8 border shadow-sm transition-colors duration-300 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="w-full max-w-2xl">
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Department Code / Unit Name</label>
            <div className="relative">
              <Search size={16} className="absolute left-4 top-3.5 text-gray-400 dark:text-gray-500" />
              <input 
                type="text" 
                placeholder="Search by department name or code..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')} 
                className="px-5 py-3 text-sm font-medium rounded-full transition-colors cursor-pointer bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Clear Filters
              </button>
            )}
            {isAdmin && (
              <button 
                onClick={(e) => openDrawer(e, 'ADD')} 
                className="px-5 py-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Plus size={16} />
                <span>Add Department</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- Batch Action Bar --- */}
      <div className={`flex flex-col sm:flex-row items-center gap-4 mb-4 transition-all duration-300 ${hasSelection ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none absolute'}`}>
        <div className="flex flex-wrap items-center gap-4 px-5 py-2.5 rounded-2xl text-sm font-medium shadow-md transition-colors duration-300 bg-gray-900 dark:bg-white text-white dark:text-gray-900">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 dark:bg-black/10">{selectedRows.length} selected</span>
          <div className="w-px h-5 bg-white/20 dark:bg-black/10"></div>
          <button onClick={(e) => openPanel(e, 'DELETE')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-red-400 dark:text-red-500 hover:bg-white/10 dark:hover:bg-red-50">
            <Trash2 size={16} /> Delete Selected
          </button>
        </div>
      </div>

      {/* --- Silo Summary (Data Table) --- */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${!hasSelection ? 'mt-0' : 'mt-4'} bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700`}>
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b text-[12px] font-semibold uppercase tracking-wider border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-900/50">
                {isAdmin && <th className="py-4 px-6 w-12 text-center">
                  <input type="checkbox" onChange={handleSelectAll} checked={sortedDepts.length > 0 && selectedRows.length === sortedDepts.length} className="rounded-sm cursor-pointer w-4 h-4 transition-all border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700"/>
                </th>}
                <SortHeader label="Department Name & Code" sortKey="name" />
                <SortHeader label="Assigned Profiles" sortKey="profileCount" />
                <SortHeader label="Active Headcount" sortKey="headcount" />
                <SortHeader label="Visibility Rule" sortKey="visibilityRule" />
                <SortHeader label="Creation Date" sortKey="createdDate" />
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm font-normal divide-y text-gray-700 dark:text-gray-300 divide-gray-50 dark:divide-gray-700/50">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400 dark:text-gray-500">
                    <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                    Loading departments...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : sortedDepts.length > 0 ? sortedDepts.map((row) => {
                const isChecked = selectedRows.includes(row.id);
                const deptName = row.name || row.deptName || row.description || 'Unknown Department';
                
                // Use API provided counts
                const profileCount = row.profileCount || 0;
                const userCount = row.headcount || 0;
                
                // Safe Delete Guard Logic
                const canDelete = profileCount === 0 && userCount === 0;
                const visibilityRule = row.visibilityRule || 'SAME';

                return (
                  <tr 
                    key={row.id} 
                    className={`group transition-colors ${isChecked ? 'bg-red-50/40 dark:bg-red-900/20' : 'bg-white dark:bg-gray-800'} hover:bg-gray-50/80 dark:hover:bg-gray-700/80`}
                  >
                    {isAdmin && <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={isChecked} 
                        onChange={(e) => handleSelectRow(e, row.id)} 
                        className="rounded-sm cursor-pointer w-4 h-4 transition-all opacity-0 group-hover:opacity-100 checked:opacity-100 border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700"
                      />
                    </td>}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-gray-900 dark:text-white">{deptName}</div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono tracking-wider">{row.code || row.deptCode || row.refCode || '-'}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                        {profileCount} Profiles
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        {userCount} Users
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${
                        visibilityRule === 'SAME' ? 'bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700' :
                        visibilityRule === 'CROSS' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' :
                        'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                      }`}>
                        {visibilityRule}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs font-mono text-gray-500 dark:text-gray-400">
                      {row.createdDate ? new Date(row.createdDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2 text-gray-400 dark:text-gray-500">
                        <button 
                          onClick={(e) => openDrawer(e, 'VIEW', row)} 
                          className="p-1.5 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors cursor-pointer"
                          title="Inspect Department"
                        >
                          <Eye size={16} />
                        </button>
                        {isAdmin && (<>
<button 
                          onClick={(e) => openDrawer(e, 'EDIT', row)} 
                          className="p-1.5 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors cursor-pointer"
                          title="Edit Department"
                        >
                          <Pencil size={16} />
                        </button>
                        <div title={!canDelete ? "Cannot delete: Reassign all users and profiles first." : "Delete Department"}>
                          <button 
                            onClick={(e) => canDelete && openPanel(e, 'DELETE', row)} 
                            disabled={!canDelete}
                            className={`p-1.5 rounded-md transition-colors ${!canDelete ? 'opacity-30 cursor-not-allowed' : 'hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer'}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
</>)}
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400 dark:text-gray-500">
                    No departments found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- Floating Centered Modal (ONLY FOR DELETE NOW) --- */}
      {panel.isOpen && panel.action === 'DELETE' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 backdrop-blur-sm animate-in fade-in duration-200 bg-gray-900/40 dark:bg-black/60" onClick={closePanel} />
          
          <div className="relative w-full max-w-lg rounded-2xl shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 bg-white dark:bg-gray-800">
            <div className="px-8 py-5 border-b flex justify-between items-center rounded-t-2xl bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-xl tracking-tight text-gray-900 dark:text-white">Delete Department(s)</h3>
              <button onClick={closePanel} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                <X size={20} />
              </button>
            </div>

            <div className="px-8 py-6 bg-white dark:bg-gray-800">
              <form id="delete-form" onSubmit={handlePanelSubmit}>
                <div className="border rounded-xl p-6 text-sm bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/50 text-red-800 dark:text-red-200">
                  <p className="font-medium mb-3 text-base">Confirm deletion of this department?</p>
                  <ul className="list-disc pl-5 space-y-2 opacity-80 mb-6 font-medium">
                    {selectedRows.length > 0 ? selectedRows.map(id => (
                       <li key={id}>{id} - {departments.find(d => d.id === id)?.name}</li>
                    )) : (
                       <li>{panel.formData.code} - {panel.formData.name || panel.formData.description}</li>
                    )}
                  </ul>
                  <p className="font-bold text-xs uppercase tracking-wider inline-block px-3 py-1 rounded-md text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50">
                    Warning: This action permanently removes the silo boundary.
                  </p>
                </div>
              </form>
            </div>

            <div className="px-8 py-5 border-t flex justify-end gap-3 rounded-b-2xl bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
              <button type="button" onClick={closePanel} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button form="delete-form" type="submit" onClick={handlePanelSubmit} className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Dual-Mode Slide-Over Side Drawer --- */}
      {drawer.isOpen && drawer.dept && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div 
            className="absolute inset-0 backdrop-blur-sm bg-gray-900/40 dark:bg-black/60 transition-opacity animate-in fade-in duration-300" 
            onClick={closeDrawer} 
          />
          
          <div className="relative w-full max-w-xl h-full bg-white dark:bg-gray-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-100 dark:border-gray-700">
            
            {drawer.mode === 'VIEW' ? (
              <>
                <div className="px-8 py-8 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-2xl text-gray-900 dark:text-white tracking-tight">{drawer.dept.name || drawer.dept.deptName}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-mono tracking-wider">{drawer.dept.code || drawer.dept.deptCode || drawer.dept.refCode || '-'}</p>
                    </div>
                    <button onClick={closeDrawer} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                      <X size={20} />
                    </button>
                  </div>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${
                    drawer.dept.visibilityRule === 'SAME' ? 'bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700' :
                    drawer.dept.visibilityRule === 'CROSS' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' :
                    'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                  }`}>
                    {drawer.dept.visibilityRule}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar bg-white dark:bg-gray-800 space-y-8">
                  
                  {/* Metadata Grid */}
                  <div>
                    <h4 className="text-[11px] font-bold tracking-widest uppercase border-b pb-2 mb-6 border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500">
                      Department Metadata
                    </h4>
                    <div className="grid grid-cols-2 gap-y-6 gap-x-6">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Creation Date</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {drawer.dept.createdDate ? new Date(drawer.dept.createdDate).toLocaleDateString() : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Visibility Scope</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{drawer.dept.visibilityRule}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Description</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{drawer.dept.description || 'No description provided.'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Silo Containment Overview */}
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
                    <h4 className="text-sm font-bold tracking-tight text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      Silo Containment Overview
                    </h4>
                    
                    <div className="space-y-6">
                      <div>
                        <h5 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 border-b border-gray-200 dark:border-gray-700 pb-1">
                          Bound Profiles ({boundProfiles.length})
                        </h5>
                        {boundProfiles.length > 0 ? (
                          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 mt-2">
                            {boundProfiles.map((p, idx) => <li key={idx}>• {p}</li>)}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-400 dark:text-gray-500 italic mt-2">No active profiles assigned to this silo.</p>
                        )}
                      </div>
                      
                      <div>
                        <h5 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 border-b border-gray-200 dark:border-gray-700 pb-1">
                          Active Headcount ({boundUsers.length})
                        </h5>
                        {boundUsers.length > 0 ? (
                          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 mt-2">
                            {boundUsers.map((u, idx) => <li key={idx}>• {u}</li>)}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-400 dark:text-gray-500 italic mt-2">No active users assigned to this silo.</p>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

                <div className="px-8 py-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 flex justify-end shrink-0">
                  {isAdmin && (
                    <button onClick={() => setDrawer({ ...drawer, mode: 'EDIT' })} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      Edit Department
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-white dark:bg-gray-800 shrink-0">
                  <h3 className="font-semibold text-xl text-gray-900 dark:text-white">
                    {drawer.mode === 'ADD' ? 'Create New Territory Silo' : `Edit Department: ${drawer.dept.name || drawer.dept.deptName}`}
                  </h3>
                  <button onClick={closeDrawer} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar bg-white dark:bg-gray-800">
                  <form id="drawer-form" onSubmit={handleDrawerSubmit} className="space-y-6">
                    <h4 className="text-[11px] font-bold tracking-widest uppercase border-b pb-2 mb-4 border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500">
                      {drawer.mode === 'ADD' ? 'NEW TERRITORY DETAILS' : `EDITING ${drawer.dept.code || drawer.dept.deptCode || drawer.dept.refCode || '-'}`}
                    </h4>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Department Code</label>
                      <input 
                        type="text" maxLength={15} value={drawer.dept.code || ''} 
                        onChange={(e) => setDrawer({ ...drawer, dept: { ...drawer.dept, code: e.target.value } })} 
                        placeholder="e.g. DEPT-05 (Optional)" 
                        className="w-full font-mono uppercase px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Department Name <span className="text-[#3b82f6]">*</span></label>
                      <input 
                        type="text" required value={drawer.dept.name} 
                        onChange={(e) => setDrawer({ ...drawer, dept: { ...drawer.dept, name: e.target.value } })} 
                        placeholder="e.g. Retail Banking" 
                        className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100" 
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Data Visibility Scope <span className="text-[#3b82f6]">*</span></label>
                      <div className="relative">
                        <select 
                          value={drawer.dept.visibilityRule} 
                          onChange={(e) => setDrawer({ ...drawer, dept: { ...drawer.dept, visibilityRule: e.target.value } })} 
                          className="w-full appearance-none px-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all cursor-pointer bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100"
                        >
                          <option value="SAME">SAME</option>
                          <option value="CROSS">CROSS</option>
                          <option value="ALL">ALL</option>
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-2">
                        {drawer.dept.visibilityRule === 'SAME' && 'Users can only view records created within this specific department.'}
                        {drawer.dept.visibilityRule === 'CROSS' && 'Users can view records from this department and explicitly linked sister departments.'}
                        {drawer.dept.visibilityRule === 'ALL' && 'Grants global read-only access across all departments.'}
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Description</label>
                      <textarea 
                        rows={4} value={drawer.dept.description} 
                        onChange={(e) => setDrawer({ ...drawer, dept: { ...drawer.dept, description: e.target.value } })} 
                        placeholder="Optional details about this organizational unit..." 
                        className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all resize-none bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100" 
                      />
                    </div>
                  </form>
                </div>

                <div className="px-8 py-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 flex justify-between items-center shrink-0">
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                    Last modified by admin.sys
                  </span>
                  <div className="flex gap-3">
                    <button type="button" onClick={closeDrawer} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      Cancel
                    </button>
                    <button type="submit" form="drawer-form" onClick={handleDrawerSubmit} className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer bg-[#3b82f6] hover:bg-[#2563eb]">
                      {drawer.mode === 'ADD' ? 'Create Department' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
