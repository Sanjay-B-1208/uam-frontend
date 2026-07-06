import { useState, useEffect, Fragment } from 'react';
import { 
  Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, X, ChevronDown,
  Eye, Pencil, Copy, Lock, Loader2, ArrowUpDown
} from 'lucide-react';
import { profileApi, metadataApi, departmentApi } from 'uam_host/api';
import { useAuth } from 'uam_host/AuthContext';

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'functions', label: 'Functions' },
  { id: 'messaging', label: 'Messaging' },
  { id: 'limits', label: 'Limits' },
];

export default function ProfilesView() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';
  const [profiles, setProfiles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [functionsMeta, setFunctionsMeta] = useState([]);
  const [messageTypesMeta, setMessageTypesMeta] = useState([]);
  const [securityPolicies, setSecurityPolicies] = useState([]);
  const [expandedGroups, setExpandedGroups] = useState({});
  
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [profs, depts, funcs, msgs, policies] = await Promise.all([
        profileApi.getAll(),
        departmentApi.getAll(),
        metadataApi.getFunctions(),
        metadataApi.getMessageTypes(),
        metadataApi.getSecurityPolicies()
      ]);
      setProfiles(profs || []);
      setDepartments(depts || []);
      setFunctionsMeta(funcs || []);
      setMessageTypesMeta(msgs || []);
      setSecurityPolicies(policies || []);
    } catch (err) {
      setError('Failed to fetch data: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Slide-Over Drawer State
  const [panel, setPanel] = useState({
    isOpen: false,
    action: null, // 'INSPECT' | 'EDIT' | 'CLONE' | 'DELETE'
    formData: {
      id: '', name: '', refCode: '', description: '', deptCode: '',
      entitledSubfunctionIds: [],
      messagePermissions: [],
      currencyLimits: [
        { currency: 'SGD', action: 'CREATE', maxAmount: 1000000, requiresAuth: true },
        { currency: 'USD', action: 'CREATE', maxAmount: 500000, requiresAuth: true }
      ]
    }
  });
  
  const [activeTab, setActiveTab] = useState('general');
  const [isDirty, setIsDirty] = useState(false);

  // Filter Logic
  const filteredProfiles = profiles.filter(p => {
    const pName = p.name || p.profileName || '';
    return pName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      searchTerm === '';
  });

  // Sorting Logic
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const sortedProfiles = [...filteredProfiles].sort((a, b) => {
    // Pin Super Admin Profile
    const checkIsGod = (p) => 
      p.id === '0001' || 
      p.refCode === 'PRF-SUPER' || 
      (p.name && p.name.toLowerCase() === 'super admin') ||
      (p.profileName && p.profileName.toLowerCase() === 'super admin');
      
    const aIsGod = checkIsGod(a);
    const bIsGod = checkIsGod(b);
    if (aIsGod && !bIsGod) return -1;
    if (!aIsGod && bIsGod) return 1;

    if (!sortConfig.key) return 0;

    let aValue = a[sortConfig.key] || '';
    let bValue = b[sortConfig.key] || '';

    if (sortConfig.key === 'name') {
       aValue = a.name || a.profileName || '';
       bValue = b.name || b.profileName || '';
    } else if (sortConfig.key === 'department') {
       aValue = departments.find(d => d.id === a.departmentId)?.code || a.deptCode || 'Global';
       bValue = departments.find(d => d.id === b.departmentId)?.code || b.deptCode || 'Global';
    } else if (sortConfig.key === 'headcount') {
       aValue = a.userCount || 0;
       bValue = b.userCount || 0;
    } else if (sortConfig.key === 'policy') {
       aValue = a.securityPolicy || 'Standard Package';
       bValue = b.securityPolicy || 'Standard Package';
    } else if (sortConfig.key === 'status') {
       aValue = a.status || 'Active';
       bValue = b.status || 'Active';
    }

    if (typeof aValue === 'string') aValue = aValue.toLowerCase();
    if (typeof bValue === 'string') bValue = bValue.toLowerCase();

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Selection Handlers
  const handleSelectAll = (e) => {
    e.target.checked 
      ? setSelectedRows(sortedProfiles.filter(p => p.id !== '0001' && p.refCode !== 'PRF-SUPER').map(p => p.id)) 
      : setSelectedRows([]);
  };

  const handleSelectRow = (id) => {
    if (id === '0001') return; // God-Mode guard
    setSelectedRows(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  // Drawer / Action Handlers
  const openPanel = async (actionType, targetRow = null) => {
    if (actionType === 'ADD') {
      setPanel({ 
        isOpen: true, action: 'ADD', 
        formData: { 
          name: '', refCode: '', description: '', deptId: '', securityPolicyId: '',
          entitledSubfunctionIds: [], messagePermissions: [], 
          currencyLimits: [
            { currency: 'SGD', action: 'CREATE', maxAmount: 1000000, requiresAuth: true },
            { currency: 'USD', action: 'CREATE', maxAmount: 500000, requiresAuth: true }
          ] 
        } 
      });
      setActiveTab('general');
      setIsDirty(false);
      return;
    }

    if (actionType === 'DELETE') {
      setPanel({ isOpen: true, action: 'DELETE', formData: {} });
      return;
    }
    
    const target = targetRow || profiles.find(p => p.id === selectedRows[0]);
    if (!target) return;
    
    // Fetch full profile details to get granular arrays for EDIT/INSPECT
    try {
      const fullProfile = await profileApi.getById(target.id);
      setPanel({ 
        isOpen: true, 
        action: actionType, 
        formData: { 
          ...fullProfile,
          name: fullProfile.profileName || fullProfile.name || '',
          deptId: fullProfile.departmentId || '',
          entitledSubfunctionIds: fullProfile.entitledSubfunctionIds || [],
          messagePermissions: fullProfile.messagePermissions || [],
          currencyLimits: fullProfile.currencyLimits && fullProfile.currencyLimits.length > 0 
            ? fullProfile.currencyLimits 
            : [
                { currency: 'SGD', action: 'CREATE', maxAmount: 1000000, requiresAuth: true },
                { currency: 'USD', action: 'CREATE', maxAmount: 500000, requiresAuth: true }
              ]
        } 
      });
      setActiveTab('general');
      setIsDirty(false);
    } catch (err) {
      alert('Failed to load profile details: ' + err.message);
    }
  };

  const handleClose = () => {
    if (isDirty && !window.confirm("You have unsaved changes to this entitlement package. Discard?")) {
      return;
    }
    setPanel({ isOpen: false, action: null, formData: {} });
    setIsDirty(false);
  };

  const handleInputChange = (e, field) => {
    setIsDirty(true);
    setPanel(prev => ({ 
      ...prev, 
      formData: { ...prev.formData, [field]: e.target.value } 
    }));
  };

  const toggleSubfunction = (subFuncId) => {
    setIsDirty(true);
    setPanel(prev => {
      const current = prev.formData.entitledSubfunctionIds || [];
      const updated = current.includes(subFuncId) 
        ? current.filter(id => id !== subFuncId)
        : [...current, subFuncId];
      return { ...prev, formData: { ...prev.formData, entitledSubfunctionIds: updated } };
    });
  };

  const toggleMessagePermission = (msgTypeId, permField, val) => {
    setIsDirty(true);
    setPanel(prev => {
      const perms = [...(prev.formData.messagePermissions || [])];
      const existingIdx = perms.findIndex(p => p.msgTypeId === msgTypeId);
      if (existingIdx >= 0) {
        perms[existingIdx] = { ...perms[existingIdx], [permField]: val };
      } else {
        perms.push({ msgTypeId, canCreate: false, canView: false, canVerify: false, canAuthorise: false, [permField]: val });
      }
      return { ...prev, formData: { ...prev.formData, messagePermissions: perms } };
    });
  };

  const handlePanelSubmit = async (e) => {
    e.preventDefault();
    const { action, formData } = panel;

    try {
      if (action === 'ADD' || action === 'CLONE') {
        const payload = {
          profile: {
            profileName: formData.name,
            refCode: formData.refCode,
            description: formData.description,
            departmentId: formData.deptId || '',
            securityPolicyId: formData.securityPolicyId || '',
            active: true
          },
          entitledSubfunctionIds: formData.entitledSubfunctionIds,
          messagePermissions: formData.messagePermissions,
          currencyLimits: (formData.currencyLimits || []).map(limit => {
            const newLimit = {
              ...limit,
              canCreate: limit.canCreate !== undefined ? limit.canCreate : true,
              canView: limit.canView !== undefined ? limit.canView : true,
              canVerify: limit.canVerify !== undefined ? limit.canVerify : true,
              canAuthorise: limit.canAuthorise !== undefined ? limit.canAuthorise : true
            };
            if (formData.id) newLimit.profileId = formData.id;
            return newLimit;
          })
        };
        const newProfile = await profileApi.create(payload);
        setProfiles([newProfile, ...profiles]);
      } 
      else if (action === 'EDIT') {
        const payload = {
          profile: {
            profileName: formData.name,
            refCode: formData.refCode,
            description: formData.description,
            departmentId: formData.deptId || '',
            securityPolicyId: formData.securityPolicyId || '',
            active: formData.status !== 'Inactive' && formData.status !== 'Deprecated'
          },
          entitledSubfunctionIds: formData.entitledSubfunctionIds,
          messagePermissions: formData.messagePermissions,
          currencyLimits: (formData.currencyLimits || []).map(limit => ({
            ...limit,
            profileId: formData.id,
            canCreate: limit.canCreate !== undefined ? limit.canCreate : true,
            canView: limit.canView !== undefined ? limit.canView : true,
            canVerify: limit.canVerify !== undefined ? limit.canVerify : true,
            canAuthorise: limit.canAuthorise !== undefined ? limit.canAuthorise : true
          }))
        };
        const updatedProfile = await profileApi.update(formData.id, payload);
        setProfiles(profiles.map(p => p.id === formData.id ? updatedProfile : p));
      } 
      else if (action === 'DELETE') {
        const targets = selectedRows.length > 0 ? selectedRows.filter(id => id !== '0001') : [formData.id];
        for (const id of targets) {
          await profileApi.delete(id);
        }
        setProfiles(profiles.filter(p => !targets.includes(p.id)));
      }

      setPanel({ isOpen: false, action: null, formData: {} });
      setSelectedRows([]);
      setIsDirty(false);
    } catch (err) {
      alert('Error saving profile: ' + err.message);
    }
  };

  const hasSelection = selectedRows.length > 0;
  const isSingleSelection = selectedRows.length === 1;
  const isReadOnly = panel.action === 'INSPECT';

  const panelTitle = panel.action === 'ADD' ? 'Create New Profile' 
    : panel.action === 'INSPECT' ? 'Inspect Profile' 
    : panel.action === 'CLONE' ? 'Clone Profile' 
    : panel.action === 'DELETE' ? 'Delete Profile(s)'
    : 'Edit Profile';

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
          <h2 className="text-3xl font-light tracking-tight text-gray-900 dark:text-white">Profile Groups</h2>
          <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">Define access scopes, viewing tiers, and strict compliance policies.</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <button onClick={() => openPanel('ADD')} className="px-5 py-2.5 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer">
              <Plus size={16} />
              <span>Add Profile</span>
            </button>
          )}
        </div>
      </div>

      {/* --- Search Box --- */}
      <div className="rounded-2xl p-6 sm:p-8 mb-8 border shadow-sm transition-colors duration-300 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
        <div className="max-w-2xl">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Profile Name / Keyword</label>
          <div className="relative mb-4">
            <Search size={16} className="absolute left-4 top-3.5 text-gray-400 dark:text-gray-500" />
            <input 
              type="text" 
              placeholder="Search by profile name or description..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 dark:focus:ring-[#3b82f6]/20 transition-all bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100"
            />
          </div>
          
          <div className="flex justify-end">
            {searchTerm ? (
              <button onClick={() => setSearchTerm('')} className="px-6 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600">
                Clear Filters
              </button>
            ) : (
              <div className="h-[38px]"></div>
            )}
          </div>
        </div>
      </div>

      {/* --- Batch Action Bar --- */}
      <div className={`flex flex-col sm:flex-row items-center gap-4 mb-4 transition-all duration-300 ${hasSelection ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none absolute'}`}>
        <div className="flex flex-wrap items-center gap-4 px-5 py-2.5 rounded-2xl text-sm font-medium shadow-md transition-colors duration-300 bg-gray-900 dark:bg-white text-white dark:text-gray-900">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 dark:bg-black/10">{selectedRows.length} selected</span>
          <div className="w-px h-5 bg-white/20 dark:bg-black/10"></div>
          
          {isSingleSelection && (
            <button onClick={() => openPanel('EDIT')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer hover:bg-white/10 dark:hover:bg-black/5">
              <Edit2 size={16} /> Edit
            </button>
          )}
          
          <button onClick={() => openPanel('DELETE')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-red-400 dark:text-red-500 hover:bg-white/10 dark:hover:bg-red-50">
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      {/* --- Compliance Grid (Data Table) --- */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${!hasSelection ? 'mt-0' : 'mt-4'} bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700`}>
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b text-[12px] font-semibold uppercase tracking-wider border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-900/50">
                <th className="py-4 px-6 w-12 text-center">
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll} 
                    checked={sortedProfiles.length > 0 && selectedRows.length === sortedProfiles.filter(p => p.id !== '0001' && p.refCode !== 'PRF-SUPER').length} 
                    className="rounded-sm cursor-pointer w-4 h-4 transition-all border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700"
                  />
                </th>
                <SortHeader label="Profile Name & Ref" sortKey="name" />
                <SortHeader label="Assigned Dept" sortKey="department" />
                <SortHeader label="Active Headcount" sortKey="headcount" />
                <SortHeader label="Security Policy" sortKey="policy" />
                <SortHeader label="Status" sortKey="status" />
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm font-normal divide-y text-gray-700 dark:text-gray-300 divide-gray-50 dark:divide-gray-700/50">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400 dark:text-gray-500">
                    <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                    Loading profiles...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-red-500">{error}</td>
                </tr>
              ) : sortedProfiles.length > 0 ? sortedProfiles.map((row) => {
                const checkIsGod = (p) => 
                  p.id === '0001' || 
                  p.refCode === 'PRF-SUPER' || 
                  (p.name && p.name.toLowerCase() === 'super admin') ||
                  (p.profileName && p.profileName.toLowerCase() === 'super admin');
                const isGodMode = checkIsGod(row);
                const isChecked = selectedRows.includes(row.id);
                const activeHeadcount = row.userCount || 0;

                return (
                  <tr 
                    key={row.id} 
                    className={`group transition-colors ${isChecked ? 'bg-red-50/40 dark:bg-red-900/20' : 'bg-white dark:bg-gray-800'} ${isGodMode ? 'bg-gray-50/50 dark:bg-gray-800/50' : 'hover:bg-gray-50/80 dark:hover:bg-gray-700/80'}`}
                    title={isGodMode ? "System critical profile cannot be modified." : ""}
                  >
                    <td className="py-4 px-6 text-center">
                      <input 
                        type="checkbox" 
                        checked={isChecked} 
                        onChange={() => handleSelectRow(row.id)} 
                        disabled={isGodMode}
                        className={`rounded-sm w-4 h-4 transition-all border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700 ${isGodMode ? 'cursor-not-allowed opacity-40' : 'cursor-pointer opacity-0 group-hover:opacity-100 checked:opacity-100'}`}
                      />
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-gray-900 dark:text-white">{row.name || row.profileName}</div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono">{row.refCode || row.id}</div>
                    </td>
                    <td className="py-4 px-6 font-medium text-gray-600 dark:text-gray-300">
                      {departments.find(d => d.id === row.departmentId)?.code || row.deptCode || 'Global'}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        [ {activeHeadcount} Users ]
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-600 dark:text-gray-400">
                      {row.securityPolicy || 'Standard Package'}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${
                        row.status === 'Deprecated' || row.status === 'Inactive'
                          ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-800'
                          : 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200/50 dark:border-green-800'
                      }`}>
                        {row.status || 'Active'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2 text-gray-400 dark:text-gray-500">
                        <button 
                          onClick={() => openPanel('INSPECT', row)} 
                          className="p-1.5 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors cursor-pointer"
                          title="Inspect Profile"
                        >
                          <Eye size={16} />
                        </button>
                        {isAdmin && (<>
<button 
                          onClick={() => !isGodMode && openPanel('EDIT', row)} 
                          disabled={isGodMode}
                          className={`p-1.5 rounded-md transition-colors ${isGodMode ? 'opacity-30 cursor-not-allowed' : 'hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'}`}
                          title={isGodMode ? "Cannot edit system profile" : "Edit Profile"}
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={() => !isGodMode && openPanel('CLONE', row)} 
                          disabled={isGodMode}
                          className={`p-1.5 rounded-md transition-colors ${isGodMode ? 'opacity-30 cursor-not-allowed' : 'hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'}`}
                          title={isGodMode ? "Cannot clone system profile" : "Clone Profile"}
                        >
                          <Copy size={16} />
                        </button>
</>)}
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400 dark:text-gray-500">
                    No profiles found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400">
          <div className="flex flex-row items-center gap-2 whitespace-nowrap">
            <span>Rows per page:</span>
            <div className="relative">
              <select className="appearance-none bg-transparent font-medium focus:outline-none cursor-pointer pr-5 py-1 text-gray-700 dark:text-gray-300">
                <option>10</option>
                <option>20</option>
                <option>50</option>
              </select>
              <ChevronDown size={14} className="absolute right-0 top-1 pointer-events-none text-gray-400 dark:text-gray-500" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <span>1 - {filteredProfiles.length} of {profiles.length}</span>
            <div className="flex gap-1">
              <button className="p-1.5 rounded-md transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"><ChevronLeft size={16} /></button>
              <button className="p-1.5 rounded-md transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* --- Batch Delete Modal (Centered) --- */}
      {panel.isOpen && panel.action === 'DELETE' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 backdrop-blur-sm animate-in fade-in duration-200 bg-black/60" onClick={handleClose} />
          <div className="relative w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 bg-white dark:bg-gray-800">
            <div className="px-8 py-5 border-b flex justify-between items-center rounded-t-2xl bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-xl tracking-tight text-gray-900 dark:text-white">Delete Profile(s)</h3>
              <button onClick={handleClose} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"><X size={20} /></button>
            </div>
            <div className="flex-1 px-8 py-6">
              <form id="delete-form" onSubmit={handlePanelSubmit}>
                <div className="border rounded-xl p-6 text-sm bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/50 text-red-800 dark:text-red-200">
                  <p className="font-medium mb-3 text-base">Are you sure you want to delete these profiles?</p>
                  <ul className="list-disc pl-5 space-y-2 opacity-80 mb-6">
                    {selectedRows.map(id => <li key={id}>{profiles.find(p => p.id === id)?.name}</li>)}
                  </ul>
                  <p className="font-bold text-xs uppercase tracking-wider inline-block px-3 py-1 rounded-md text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50">
                    Warning: Users assigned to these profiles will lose associated permissions.
                  </p>
                </div>
              </form>
            </div>
            <div className="px-8 py-5 border-t flex justify-end gap-3 rounded-b-2xl bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
              <button type="button" onClick={handleClose} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
              <button form="delete-form" type="submit" onClick={handlePanelSubmit} className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600">Delete Profiles</button>
            </div>
          </div>
        </div>
      )}

      {/* --- Slide-Over Drawer (Inspect/Edit/Clone) --- */}
      {panel.isOpen && panel.action !== 'DELETE' && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Drawer Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" 
            onClick={handleClose}
          />
          
          {/* Drawer Panel */}
          <div className="relative w-full max-w-2xl sm:max-w-3xl h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 bg-white dark:bg-gray-800">
            
            {/* Drawer Header & Tabs */}
            <div className="px-8 pt-8 border-b shrink-0 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="font-semibold text-2xl tracking-tight text-gray-900 dark:text-white">
                    {panelTitle}
                  </h3>
                  <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">
                    {panel.action === 'ADD' ? 'Configure a new entitlement package.' : isReadOnly ? 'Viewing profile details and permissions.' : 'Modify the entitlement parameters for this package.'}
                  </p>
                </div>
                <button 
                  onClick={handleClose} 
                  className="p-2.5 rounded-full transition-colors cursor-pointer bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex space-x-8">
                {TABS.map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-4 text-sm font-medium transition-colors relative cursor-pointer ${
                      activeTab === tab.id 
                        ? 'text-[#3b82f6] border-b-2 border-[#3b82f6]' 
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Drawer Content Area */}
            <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar bg-gray-50/50 dark:bg-gray-900/50">
              <form id="drawer-form" onSubmit={handlePanelSubmit}>
                
                {/* TAB 1: General */}
                {activeTab === 'general' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Profile Name <span className="text-[#3b82f6]">*</span></label>
                        <input 
                          type="text" 
                          required 
                          disabled={isReadOnly}
                          value={panel.formData.name || ''} 
                          onChange={e => handleInputChange(e, 'name')} 
                          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Ref Code <span className="text-[#3b82f6]">*</span></label>
                        <input 
                          type="text" 
                          required 
                          disabled={isReadOnly}
                          value={panel.formData.refCode || panel.formData.id} 
                          onChange={e => handleInputChange(e, 'refCode')} 
                          className="w-full font-mono px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Assigned Department</label>
                        <div className="relative">
                          <select 
                            disabled={isReadOnly}
                            value={panel.formData.deptId || ''} 
                            onChange={e => handleInputChange(e, 'deptId')} 
                            className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100"
                          >
                            <option value="">Global (All Departments)</option>
                            {departments.map(d => (
                              <option key={d.id} value={d.id}>{d.name || d.deptName}</option>
                            ))}
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Security Policy</label>
                        <div className="relative">
                          <select 
                            disabled={isReadOnly}
                            value={panel.formData.securityPolicyId || ''} 
                            onChange={e => handleInputChange(e, 'securityPolicyId')} 
                            className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100"
                          >
                            <option value="" disabled>Select Security Policy</option>
                            {securityPolicies.map(p => {
                              const val = typeof p === 'string' ? p : p.id || p.code;
                              const label = typeof p === 'string' ? p : p.policyName || p.name || p.description || p.id;
                              return <option key={val} value={val}>{label}</option>
                            })}
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Scope & Description <span className="text-[#3b82f6]">*</span></label>
                      <textarea 
                        required 
                        rows={4} 
                        disabled={isReadOnly}
                        value={panel.formData.description || ''} 
                        onChange={e => handleInputChange(e, 'description')} 
                        className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all resize-none disabled:opacity-70 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                      />
                    </div>
                  </div>
                )}

                {/* TAB 2: Functions (Dynamic from Metadata API) */}
                {activeTab === 'functions' && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    {functionsMeta.length > 0 ? functionsMeta.map(funcGroup => (
                      <div key={funcGroup.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
                        <h4 className="text-sm font-bold mb-5 border-b pb-3 text-gray-900 dark:text-white border-gray-100 dark:border-gray-700">
                          {funcGroup.functionName}
                        </h4>
                        <div className="space-y-4">
                          {funcGroup.subfunctions && funcGroup.subfunctions.map(sub => {
                            const isBlocked = sub.permanentBlock || sub.isPermanentBlock || sub.refCode === 'S-002';
                            return (
                              <label key={sub.id} className={`flex items-center justify-between text-sm ${isReadOnly || isBlocked ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer hover:text-[#3b82f6]'}`}>
                                <div className="flex items-center gap-3">
                                  <input 
                                    type="checkbox" 
                                    disabled={isReadOnly || isBlocked} 
                                    checked={isBlocked ? false : (panel.formData.entitledSubfunctionIds || []).includes(sub.id)}
                                    onChange={() => toggleSubfunction(sub.id)} 
                                    className="rounded-sm w-4 h-4 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 disabled:opacity-50" 
                                  />
                                  <span className="font-medium text-gray-700 dark:text-gray-300">{sub.name || sub.subfunctionName}</span>
                                </div>
                                {isBlocked && (
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
                                    SoD Blocked
                                  </span>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )) : (
                      <p className="text-gray-500 dark:text-gray-400 text-sm">No function metadata available.</p>
                    )}
                  </div>
                )}

                {/* TAB 3: Messaging */}
                {activeTab === 'messaging' && (() => {
                  const getMessageGroup = (msgTypeCode) => {
                    const code = msgTypeCode || '';
                    if (code.startsWith('MT')) {
                      const categoryDigit = code.charAt(2);
                      return `MT ${categoryDigit}xx`;
                    }
                    const dotIdx = code.indexOf('.');
                    if (dotIdx !== -1) {
                      return code.substring(0, dotIdx);
                    }
                    return 'Other';
                  };

                  const groupedMessages = {};
                  messageTypesMeta.forEach(msg => {
                    const group = getMessageGroup(msg.msgTypeCode);
                    if (!groupedMessages[group]) groupedMessages[group] = [];
                    groupedMessages[group].push(msg);
                  });

                  const toggleGroupPermission = (groupName, field, checked) => {
                    setIsDirty(true);
                    const msgsInGroup = groupedMessages[groupName] || [];
                    setPanel(prev => {
                      const perms = [...(prev.formData.messagePermissions || [])];
                      msgsInGroup.forEach(msg => {
                        const idx = perms.findIndex(p => p.msgTypeId === msg.id);
                        if (idx >= 0) {
                          perms[idx] = { ...perms[idx], [field]: checked };
                        } else {
                          perms.push({
                            msgTypeId: msg.id,
                            canCreate: false,
                            canView: false,
                            canVerify: false,
                            canAuthorise: false,
                            [field]: checked
                          });
                        }
                      });
                      return { ...prev, formData: { ...prev.formData, messagePermissions: perms } };
                    });
                  };

                  return (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
                        <h4 className="text-sm font-bold mb-5 border-b pb-3 text-gray-900 dark:text-white border-gray-100 dark:border-gray-700">SWIFT & ISO 20022 Messages</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm text-gray-700 dark:text-gray-300">
                            <thead>
                              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
                                <th className="py-2">Message Group / Type</th>
                                <th className="py-2 text-center w-20">Create</th>
                                <th className="py-2 text-center w-20">View</th>
                                <th className="py-2 text-center w-20">Verify</th>
                                <th className="py-2 text-center w-20">Authorise</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                              {Object.keys(groupedMessages).map(groupName => {
                                const msgs = groupedMessages[groupName];
                                const isExpanded = !!expandedGroups[groupName];
                                
                                const isAllChecked = (field) => msgs.every(msg => {
                                  const perm = (panel.formData.messagePermissions || []).find(p => p.msgTypeId === msg.id);
                                  return perm && perm[field];
                                });

                                return (
                                  <Fragment key={groupName}>
                                    <tr className="bg-gray-50/50 dark:bg-gray-900/30">
                                      <td className="py-3 font-semibold text-gray-900 dark:text-white">
                                        <div className="flex items-center gap-2">
                                          <button 
                                            type="button"
                                            onClick={() => setExpandedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }))}
                                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors cursor-pointer"
                                          >
                                            <ChevronDown size={14} className={`transform transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                                          </button>
                                          <span>{groupName} ({msgs.length})</span>
                                        </div>
                                      </td>
                                      {['canCreate', 'canView', 'canVerify', 'canAuthorise'].map(field => (
                                        <td key={field} className="py-3 text-center">
                                          <input 
                                            type="checkbox" 
                                            disabled={isReadOnly}
                                            checked={isAllChecked(field)}
                                            onChange={(e) => toggleGroupPermission(groupName, field, e.target.checked)}
                                            className="rounded-sm w-4 h-4 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                                          />
                                        </td>
                                      ))}
                                    </tr>

                                    {isExpanded && msgs.map(msg => {
                                      const perm = (panel.formData.messagePermissions || []).find(p => p.msgTypeId === msg.id) || {};
                                      return (
                                        <tr key={msg.id} className="hover:bg-gray-50/30 dark:hover:bg-gray-800/10">
                                          <td className="py-2.5 pl-8 text-xs font-medium text-gray-600 dark:text-gray-400">
                                            <span className="font-semibold text-gray-800 dark:text-gray-200">{msg.msgTypeCode}</span>
                                            {msg.description && <span className="ml-2 opacity-80">- {msg.description}</span>}
                                          </td>
                                          {['canCreate', 'canView', 'canVerify', 'canAuthorise'].map(field => (
                                            <td key={field} className="py-2.5 text-center">
                                              <input 
                                                type="checkbox" 
                                                disabled={isReadOnly}
                                                checked={!!perm[field]}
                                                onChange={(e) => toggleMessagePermission(msg.id, field, e.target.checked)}
                                                className="rounded-sm w-4 h-4 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                                              />
                                            </td>
                                          ))}
                                        </tr>
                                      );
                                    })}
                                  </Fragment>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* TAB 4: Limits */}
                {activeTab === 'limits' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
                      <h4 className="text-sm font-bold mb-5 border-b pb-3 text-gray-900 dark:text-white border-gray-100 dark:border-gray-700">Financial Authorization Limits</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {(panel.formData.currencyLimits || []).map((limit, idx) => (
                          <div key={idx}>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Max {limit.currency} Limit</label>
                            <div className="relative">
                              <span className="absolute left-4 top-3.5 text-gray-400 dark:text-gray-500 font-medium">{limit.currency === 'USD' || limit.currency === 'SGD' ? '$' : '€'}</span>
                              <input 
                                type="number" 
                                disabled={isReadOnly}
                                value={limit.maxAmount}
                                onChange={(e) => {
                                  const newLimits = [...panel.formData.currencyLimits];
                                  newLimits[idx].maxAmount = Number(e.target.value);
                                  handleInputChange({ target: { value: newLimits }}, 'currencyLimits');
                                }}
                                className="w-full pl-8 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:border-[#3b82f6] dark:focus:border-[#3b82f6] text-gray-900 dark:text-gray-100"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </form>
            </div>

            {/* Drawer Footer */}
            <div className="px-8 py-5 border-t flex justify-between items-center shrink-0 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
              <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                Last modified by admin.sys on 14-Jun-2026
              </span>
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={handleClose} 
                  className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  {isReadOnly ? 'Close' : 'Cancel'}
                </button>
                {!isReadOnly && (
                  <button 
                    form="drawer-form" 
                    type="submit" 
                    onClick={handlePanelSubmit}
                    className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer bg-[#3b82f6] hover:bg-[#2563eb]"
                  >
                    {panel.action === 'ADD' ? 'Create Profile' : panel.action === 'CLONE' ? 'Save as Clone' : 'Save Profile'}
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
