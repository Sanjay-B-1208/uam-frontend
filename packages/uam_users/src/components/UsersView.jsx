import { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit2, ChevronDown, X, CheckCircle, XCircle, Lock, Eye, Pencil, Loader2, ArrowUpDown
} from 'lucide-react';
import { userApi, departmentApi, profileApi } from 'uam_host/api';
import { useAuth } from 'uam_host/AuthContext';

const LOGIN_TYPES = ['LDAP', 'Local', 'SSO', 'Native'];

export default function UsersView() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [profiles, setProfiles] = useState([]);
  
  const [selectedRows, setSelectedRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [usrData, deptData, profData] = await Promise.all([
        userApi.getAll(),
        departmentApi.getAll(),
        profileApi.getAll()
      ]);
      setUsers(usrData || []);
      setDepartments(deptData || []);
      setProfiles(profData || []);
    } catch (err) {
      setError('Failed to fetch data: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Search Filters
  const [searchQuery, setSearchQuery] = useState(''); 
  const [searchDept, setSearchDept] = useState('');   
  const [searchProfile, setSearchProfile] = useState('');
  const [searchStatus, setSearchStatus] = useState('');

  // Batch / Add Modal State
  const [panel, setPanel] = useState({
    isOpen: false,
    action: null,
    formData: { id: '', name: '', email: '', loginType: 'LDAP', departmentId: '', profileIds: [] }
  });

  // Dual-Mode Slide-Over Drawer State
  const [drawer, setDrawer] = useState({ 
    isOpen: false, 
    mode: 'VIEW', 
    user: null 
  });

  const getUserStatus = (user) => {
    if (!user.status) return 'Pending Approval';
    return user.status.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  // Filtering Logic
  const filteredUsers = users.filter(u => {
    const statusStr = getUserStatus(u);
    const uName = u.fullName || u.userName || u.name || '';
    const uRefCode = u.refCode || u.id || '';
    const uEmail = u.email || u.emailId || '';

    const matchesQuery = searchQuery === '' || 
      String(uRefCode).toLowerCase().includes(searchQuery.toLowerCase()) ||
      uName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      uEmail.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = searchDept === '' || (u.departmentId === searchDept || u.departmentName === searchDept);
    const matchesProfile = searchProfile === '' || (u.profileIds && u.profileIds.includes(searchProfile)) || (u.profileNames && u.profileNames.includes(searchProfile));
    const matchesStatus = searchStatus === '' || statusStr.toLowerCase() === searchStatus.toLowerCase();

    return matchesQuery && matchesDept && matchesProfile && matchesStatus;
  });

  // Sorting Logic
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    // Pin Super Admin to the top
    const checkIsSuperAdmin = (u) => 
      (u.profileIds && u.profileIds.includes('0001')) || 
      (u.profileIds && u.profileIds.includes('PRF-SUPER')) ||
      (u.refCode && u.refCode.toLowerCase() === 'usr-001') || 
      u.id === 'superadmin' || 
      u.role === 'SUPER_ADMIN' ||
      (u.profileName && u.profileName.toLowerCase() === 'super admin') ||
      (u.profile && u.profile.toLowerCase() === 'super admin');

    const aIsSuper = checkIsSuperAdmin(a);
    const bIsSuper = checkIsSuperAdmin(b);
    
    if (aIsSuper && !bIsSuper) return -1;
    if (!aIsSuper && bIsSuper) return 1;

    if (!sortConfig.key) return 0;

    let aValue = a[sortConfig.key] || '';
    let bValue = b[sortConfig.key] || '';

    if (sortConfig.key === 'name') {
       aValue = a.fullName || a.userName || a.name || '';
       bValue = b.fullName || b.userName || b.name || '';
    } else if (sortConfig.key === 'email') {
       aValue = a.email || a.emailId || '';
       bValue = b.email || b.emailId || '';
    } else if (sortConfig.key === 'profile') {
       aValue = a.profileName || a.profile || '';
       bValue = b.profileName || b.profile || '';
    } else if (sortConfig.key === 'department') {
       aValue = a.departmentName || a.dept || '';
       bValue = b.departmentName || b.dept || '';
    } else if (sortConfig.key === 'status') {
       aValue = getUserStatus(a);
       bValue = getUserStatus(b);
    } else if (sortConfig.key === 'createdDate') {
       aValue = a.createdDate ? new Date(a.createdDate).getTime() : 0;
       bValue = b.createdDate ? new Date(b.createdDate).getTime() : 0;
    } else if (sortConfig.key === 'lastLoginAt') {
       aValue = a.lastLoginAt ? new Date(a.lastLoginAt).getTime() : 0;
       bValue = b.lastLoginAt ? new Date(b.lastLoginAt).getTime() : 0;
    } else if (sortConfig.key === 'refCode') {
       aValue = a.refCode || a.id || '';
       bValue = b.refCode || b.id || '';
    }

    if (typeof aValue === 'string') aValue = aValue.toLowerCase();
    if (typeof bValue === 'string') bValue = bValue.toLowerCase();

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Handlers
  const handleSelectAll = (e) => e.target.checked ? setSelectedRows(sortedUsers.map(u => u.id)) : setSelectedRows([]);
  
  const handleSelectRow = (e, id) => {
    if (e) e.stopPropagation();
    setSelectedRows(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };
  
  const handleClearSearch = () => { setSearchQuery(''); setSearchDept(''); setSearchProfile(''); setSearchStatus(''); };

  // -----------------------------------------------------
  // Batch / Add Panel Logic
  // -----------------------------------------------------
  const openPanel = (actionType, overrideUser = null) => {
    if (actionType === 'ADD') {
      setPanel({ 
        isOpen: true, 
        action: 'ADD', 
        targetIds: [],
        formData: { id: '', username: '', name: '', email: '', loginType: 'LDAP', departmentId: '', profileIds: [], password: '' } 
      });
      return;
    }
    const isBatch = !overrideUser && selectedRows.length > 1;
    const targetUser = overrideUser || users.find(u => u.id === selectedRows[0]);
    const targetIds = overrideUser ? [overrideUser.id] : selectedRows;
    
    if (targetUser || targetIds.length > 0) {
      setPanel({ 
        isOpen: true, 
        action: actionType, 
        targetIds,
        formData: targetUser ? { 
          ...targetUser, 
          username: targetUser.username || targetUser.userName || '',
          name: targetUser.fullName || targetUser.name || '',
          email: targetUser.email || targetUser.emailId || '',
          loginType: targetUser.authMethod || targetUser.auth || targetUser.loginType || 'LDAP',
          departmentId: targetUser.departmentId || '',
          profileIds: targetUser.profileIds || [],
          password: ''
        } : {} 
      });
    }
  };

  const handlePanelSubmit = async (e) => {
    e.preventDefault();
    const { action, formData } = panel;
    const isSingle = selectedRows.length <= 1;

    try {
      if (action === 'ADD') {
        const payload = {
          username: formData.username,
          fullName: formData.name,
          email: formData.email,
          departmentId: formData.departmentId,
          profileIds: formData.profileIds,
          authMethod: formData.loginType,
          status: 'PENDING_APPROVAL'
        };
        if (formData.loginType === 'Local') {
          payload.password = formData.password;
        }
        const newUser = await userApi.create(payload);
        setUsers([newUser, ...users]);
      } 
      else if (action === 'EDIT') {
        const payload = {
          username: formData.username,
          fullName: formData.name,
          email: formData.email,
          departmentId: formData.departmentId,
          profileIds: formData.profileIds,
          authMethod: formData.loginType,
          status: formData.status || 'PENDING_APPROVAL'
        };
        if (formData.loginType === 'Local') {
          payload.password = formData.password;
        }
        const updatedUser = await userApi.update(formData.id, payload);
        setUsers(users.map(u => String(u.id) === String(updatedUser.id) ? updatedUser : u));
      }
      else if (['DISABLE', 'ENABLE', 'LOCK'].includes(action)) {
        const newStatus = action === 'ENABLE' ? 'ACTIVE' : (action === 'LOCK' ? 'LOCKED' : 'DISABLED');
        const targets = panel.targetIds && panel.targetIds.length > 0 ? panel.targetIds : (isSingle ? [formData.id] : selectedRows);
        
        await userApi.bulkUpdateStatus(targets, newStatus);
        
        setUsers(users.map(u => targets.includes(u.id) ? { ...u, status: newStatus } : u));
        
        if (drawer.isOpen && drawer.user && targets.includes(drawer.user.id)) {
          setDrawer(prev => ({ ...prev, user: { ...prev.user, status: newStatus } }));
        }
      }

      setPanel({ isOpen: false, action: null, targetIds: [], formData: { id: '', name: '', email: '', loginType: 'LDAP', departmentId: '', profileIds: [] } });
      setSelectedRows([]);
    } catch (err) {
      alert('Action failed: ' + err.message);
    }
  };

  // -----------------------------------------------------
  // Slide-Over Drawer Logic
  // -----------------------------------------------------
  const openDrawer = (e, mode, user) => {
    if (e) e.stopPropagation();
    // Deep clone the user to prevent un-saved edits from polluting state
    setDrawer({ isOpen: true, mode, user: { ...user } });
  };

  const closeDrawer = () => {
    setDrawer({ isOpen: false, mode: 'VIEW', user: null });
  };

  const updateDrawerUserStatus = async (newStatus) => {
    try {
      await userApi.updateStatus(drawer.user.id, newStatus);
      const updatedUser = { ...drawer.user, status: newStatus };
      setDrawer({ ...drawer, user: updatedUser });
      setUsers(users.map(u => String(u.id) === String(updatedUser.id) ? updatedUser : u));
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleQuickApprove = async (e, userId) => {
    e.stopPropagation();
    try {
      await userApi.updateStatus(userId, 'ACTIVE');
      setUsers(users.map(u => String(u.id) === String(userId) ? { ...u, status: 'ACTIVE' } : u));
    } catch (err) {
      alert('Failed to approve user: ' + err.message);
    }
  };

  const handleDrawerSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        username: drawer.user.username || (drawer.user.email ? drawer.user.email.split('@')[0] : 'user'),
        fullName: drawer.user.fullName || drawer.user.userName || drawer.user.name,
        email: drawer.user.email || drawer.user.emailId,
        departmentId: drawer.user.departmentId,
        profileIds: drawer.user.profileIds || [],
        authMethod: drawer.user.authMethod || drawer.user.auth || drawer.user.loginType,
        status: drawer.user.status || 'PENDING_APPROVAL'
      };
      if (payload.authMethod === 'Local') {
        payload.password = drawer.user.password;
      }
      const updatedUser = await userApi.update(drawer.user.id, payload);
      setUsers(users.map(u => String(u.id) === String(updatedUser.id) ? updatedUser : u));
      setDrawer({ ...drawer, user: updatedUser, mode: 'VIEW' });
    } catch (err) {
      alert('Error updating user: ' + err.message);
    }
  };

  // -----------------------------------------------------
  // Utilities
  // -----------------------------------------------------
  const getStatusClasses = (status) => {
    const s = status.toUpperCase().replace(/\s/g, '_');
    if (s === 'ACTIVE') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200/50 dark:border-green-800';
    if (s === 'INACTIVE' || s === 'DISABLED') return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 border border-gray-200/50 dark:border-gray-600';
    if (s === 'LOCKED') return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200/50 dark:border-red-800';
    if (s === 'PENDING_APPROVAL') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200/50 dark:border-yellow-800';
    return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 border border-gray-200/50 dark:border-gray-600';
  };

  const hasSelection = selectedRows.length > 0;
  const isSingleSelection = selectedRows.length === 1;
  const isReadOnlyPanel = ['LOCK', 'DISABLE', 'ENABLE'].includes(panel.action);

  const panelTitle = panel.action === 'ADD' ? 'Add User' 
    : panel.action === 'EDIT' ? 'Edit User' 
    : panel.action === 'LOCK' ? 'Lock User'
    : panel.action === 'ENABLE' ? 'Enable User'
    : panel.action === 'DISABLE' ? 'Disable User'
    : 'User Action';

  const SortHeader = ({ label, sortKey, className = "" }) => (
    <th className={`py-4 px-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${className}`} onClick={() => handleSort(sortKey)}>
      <div className="flex items-center gap-1">
        {label}
        <ArrowUpDown size={14} className={sortConfig.key === sortKey ? 'text-[#3b82f6]' : 'text-gray-400 opacity-50'} />
      </div>
    </th>
  );

  return (
    <main className="px-6 lg:px-12 py-10 max-w-[1600px] mx-auto w-full font-sans relative text-gray-900 dark:text-gray-100 transition-colors duration-300">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-gray-900 dark:text-white">Users</h2>
          <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">Manage employee access, roles, and status.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {isAdmin && (
            <button onClick={() => openPanel('ADD')} className="px-5 py-2.5 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer">
              <Plus size={16} />
              <span>Add User</span>
            </button>
          )}
        </div>
      </div>

      {/* --- Responsive Filters --- */}
      <div className="rounded-2xl p-6 sm:p-8 mb-8 border shadow-sm transition-colors duration-300 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Search</label>
            <div className="relative">
              <Search size={16} className="absolute left-4 top-3.5 text-gray-400 dark:text-gray-500" />
              <input 
                type="text" placeholder="LAN ID, Name, Email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Department</label>
            <div className="relative">
              <select 
                value={searchDept} onChange={(e) => setSearchDept(e.target.value)}
                className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer transition-all bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200"
              >
                <option value="">All Departments</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name || d.deptName}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Profile</label>
            <div className="relative">
              <select 
                value={searchProfile} onChange={(e) => setSearchProfile(e.target.value)}
                className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer transition-all bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200"
              >
                <option value="">All Profiles</option>
                {profiles.map(p => <option key={p.id} value={p.id}>{p.name || p.profileName}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Status</label>
            <div className="relative">
              <select 
                value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)}
                className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer transition-all bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Locked">Locked</option>
                <option value="Pending">Pending</option>
              </select>
              <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          { (searchQuery || searchDept || searchProfile || searchStatus) ? (
            <button onClick={handleClearSearch} className="px-6 py-2.5 border text-sm font-medium rounded-lg transition-colors cursor-pointer border-red-500 dark:border-red-500 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
              Clear Filters
            </button>
          ) : (
            <div className="h-[38px]"></div>
          )}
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
          <button onClick={() => openPanel('ENABLE')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-green-400 dark:text-green-600 hover:bg-white/10 dark:hover:bg-green-50">
            <CheckCircle size={16} /> Enable
          </button>
          <button onClick={() => openPanel('DISABLE')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:bg-white/10 dark:hover:bg-gray-50">
            <XCircle size={16} /> Disable
          </button>
          
          <div className="w-px h-5 bg-white/20 dark:bg-black/10"></div>
          
          <button onClick={() => openPanel('LOCK')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer text-red-400 dark:text-red-600 hover:bg-white/10 dark:hover:bg-red-50">
            <Lock size={16} /> Lock
          </button>
        </div>
      </div>

      {/* --- Data Table --- */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${!hasSelection ? 'mt-0' : 'mt-4'} bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700`}>
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1300px]">
            <thead>
              <tr className="border-b text-[12px] font-semibold uppercase tracking-wider border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-900/50">
                {isAdmin && <th className="py-4 px-4 w-12 text-center"><input type="checkbox" onChange={handleSelectAll} checked={sortedUsers.length > 0 && selectedRows.length === sortedUsers.length} className="rounded-sm cursor-pointer w-4 h-4 transition-all border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700"/></th>}
                <SortHeader label="Name" sortKey="name" />
                <SortHeader label="Email ID" sortKey="email" />
                <SortHeader label="Profile" sortKey="profile" />
                <SortHeader label="Department" sortKey="department" />
                <SortHeader label="Authentication" sortKey="authMethod" />
                <SortHeader label="Creation Date" sortKey="createdDate" className="whitespace-nowrap" />
                <SortHeader label="Status" sortKey="status" />
                <SortHeader label="Last login" sortKey="lastLoginAt" className="whitespace-nowrap" />
                {isAdmin && <th className="py-4 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="text-sm font-normal divide-y text-gray-700 dark:text-gray-300 divide-gray-50 dark:divide-gray-700/50">
              {isLoading ? (
                <tr>
                  <td colSpan="11" className="py-12 text-center text-gray-400 dark:text-gray-500">
                    <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                    Loading users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="11" className="py-12 text-center text-red-500">{error}</td>
                </tr>
              ) : sortedUsers.length > 0 ? sortedUsers.map((row) => {
                const isChecked = selectedRows.includes(row.id);
                const checkIsSuperAdmin = (u) => 
                  String(u.profileId) === '0001' || 
                  u.profileId === 'PRF-SUPER' ||
                  (u.refCode && u.refCode.toLowerCase() === 'usr-001') || 
                  u.id === 'superadmin' || 
                  u.role === 'SUPER_ADMIN' ||
                  (u.profileName && u.profileName.toLowerCase() === 'super admin') ||
                  (u.profile && u.profile.toLowerCase() === 'super admin');
                const isSuperAdmin = checkIsSuperAdmin(row);
                
                return (
                  <tr 
                    key={row.id} 
                    className={`group transition-colors ${isChecked ? 'bg-red-50/40 dark:bg-red-900/20' : isSuperAdmin ? 'bg-indigo-50/20 dark:bg-indigo-900/10' : 'bg-white dark:bg-gray-800'} hover:bg-gray-50/80 dark:hover:bg-gray-700/80`}
                  >
                    {isAdmin && <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                      {!isSuperAdmin && (
                        <input type="checkbox" checked={isChecked} onChange={(e) => handleSelectRow(e, row.id)} className="rounded-sm cursor-pointer w-4 h-4 transition-all opacity-0 group-hover:opacity-100 checked:opacity-100 border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700"/>
                      )}
                    </td>}
                    <td className="py-4 px-4">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900 dark:text-white">{row.fullName || row.name || '-'}</span>
                        {isSuperAdmin && <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-[10px] font-bold tracking-widest uppercase">Admin</span>}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono">{row.refCode || row.id}</div>
                    </td>
                    <td className="py-4 px-4 text-gray-500 dark:text-gray-400">{row.email || row.emailId}</td>
                    <td className="py-4 px-4 font-medium text-gray-800 dark:text-gray-200">
                      {row.profileNames?.length ? (
                        [...new Set(row.profileNames)].join(', ')
                      ) : (row.profileName || row.profile)}
                    </td>
                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400">{row.departmentName || row.dept}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-mono ${(row.authMethod || row.loginType || row.auth) === 'SSO' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700'}`}>
                        {row.authMethod || row.loginType || row.auth}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[13px] whitespace-nowrap text-gray-500 dark:text-gray-400">
                      {row.createdDate ? new Date(row.createdDate).toLocaleDateString() : row.created}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase ${getStatusClasses(getUserStatus(row))}`}>
                          {getUserStatus(row)}
                        </span>
                        {getUserStatus(row) === 'Pending Approval' && (currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'ADMIN') && (
                          <button onClick={(e) => handleQuickApprove(e, row.id)} className="text-[10px] font-bold text-green-600 dark:text-green-500 hover:text-green-700 dark:hover:text-green-400 hover:underline cursor-pointer flex items-center gap-1 ml-1 transition-colors">
                            <CheckCircle size={12} /> Approve
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[13px] whitespace-nowrap text-gray-500 dark:text-gray-400">
                      {row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString() : (row.lastLogin || '-')}
                    </td>
                    <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2 text-gray-400 dark:text-gray-500">
                        {isSuperAdmin ? (
                          <span className="p-1.5 text-indigo-400 dark:text-indigo-500/50" title="System Locked">
                            <Lock size={16} />
                          </span>
                        ) : (
                          <>
                            <button 
                              onClick={(e) => openDrawer(e, 'VIEW', row)} 
                              className="p-1.5 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors cursor-pointer"
                              title="Inspect User"
                            >
                              <Eye size={16} />
                            </button>
                            <button 
                              onClick={(e) => openDrawer(e, 'EDIT', row)} 
                              className="p-1.5 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors cursor-pointer"
                              title="Edit User"
                            >
                              <Pencil size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="11" className="py-12 text-center text-gray-400 dark:text-gray-500">
                    No users found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- Batch / Add Centered Modal --- */}
      {panel.isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 backdrop-blur-sm animate-in fade-in duration-200 bg-gray-900/40 dark:bg-black/60" onClick={() => setPanel({ isOpen: false })} />
          
          <div className="relative w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 bg-white dark:bg-gray-800">
            
            <div className="px-8 py-5 border-b flex justify-between items-center rounded-t-2xl bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-xl tracking-tight text-gray-900 dark:text-white">{panelTitle}</h3>
              <button onClick={() => setPanel({ isOpen: false })} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar bg-white dark:bg-gray-800">
              <form id="panel-form" onSubmit={handlePanelSubmit} className="space-y-6">
                
                {isReadOnlyPanel && selectedRows.length > 1 ? (
                  <div className={`border rounded-xl p-6 text-sm ${
                    panel.action === 'LOCK' ? 'bg-red-50 border-red-100 text-red-800 dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-200' :
                    panel.action === 'DISABLE' ? 'bg-gray-50 border-gray-100 text-gray-800 dark:bg-gray-900/20 dark:border-gray-900/50 dark:text-gray-200' :
                    'bg-green-50 border-green-100 text-green-800 dark:bg-green-900/20 dark:border-green-900/50 dark:text-green-200'
                  }`}>
                    <p className="font-medium mb-3 text-base">Are you sure you want to {panel.action.toLowerCase()} the following users?</p>
                    <ul className="list-disc pl-5 space-y-2 opacity-80">
                      {selectedRows.map(id => (
                        <li key={id}>{id} - {users.find(u => u.id === id)?.fullName || users.find(u => u.id === id)?.userName || users.find(u => u.id === id)?.name}</li>
                      ))}
                    </ul>
                    {panel.action === 'LOCK' && (
                      <p className="mt-6 font-bold text-xs uppercase tracking-wider inline-block px-3 py-1 rounded-md text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50">Warning: This action requires admin intervention to unlock.</p>
                    )}
                  </div>
                ) : (
                  <>
                    <h4 className="text-[11px] font-bold tracking-widest uppercase border-b pb-2 mb-4 border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500">ENTER USER INFORMATION</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {panel.action !== 'ADD' && (
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">User Ref Code</label>
                          <input 
                            type="text" disabled value={panel.formData.refCode || panel.formData.id} 
                            className="w-full px-4 py-3 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100" 
                          />
                        </div>
                      )}
                      
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Full Name {panel.action === 'ADD' && <span className="text-red-500">*</span>}</label>
                        <input 
                          type="text" disabled={isReadOnlyPanel} value={panel.formData.name} 
                          onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, name: e.target.value } })} 
                          placeholder="Enter Full Name" 
                          className="w-full px-4 py-3 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100" required 
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Username {panel.action === 'ADD' && <span className="text-red-500">*</span>}</label>
                        <input 
                          type="text" disabled={isReadOnlyPanel} value={panel.formData.username} 
                          onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, username: e.target.value } })} 
                          placeholder="Enter Username" 
                          className="w-full px-4 py-3 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100" required 
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Email ID {panel.action === 'ADD' && <span className="text-red-500">*</span>}</label>
                        <input 
                          type="email" disabled={isReadOnlyPanel} value={panel.formData.email} 
                          onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, email: e.target.value } })} 
                          placeholder="user@bank.com" 
                          className="w-full px-4 py-3 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100" required 
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Login Type</label>
                        <div className="relative">
                          <select 
                            disabled={isReadOnlyPanel} value={panel.formData.loginType} 
                            onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, loginType: e.target.value } })} 
                            className="w-full appearance-none px-4 py-3 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all cursor-pointer bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
                          >
                            {LOGIN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-2">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Assigned Department</label>
                        <div className="relative">
                          <select 
                            disabled={isReadOnlyPanel} value={panel.formData.departmentId} 
                            onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, departmentId: e.target.value } })} 
                            className="w-full appearance-none px-4 py-3 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all cursor-pointer bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
                            required
                          >
                            <option value="" disabled>Select Department</option>
                            {departments.map(d => <option key={d.id} value={d.id}>{d.name || d.deptName}</option>)}
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                        </div>
                      </div>
                      
                      <div className="flex flex-col h-full">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Security Profile Scope</label>
                        <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-y-auto max-h-[140px] bg-gray-50 dark:bg-gray-900 p-2 custom-scrollbar">
                          {profiles
                            .filter(p => {
                              const isGodProfile = p.id === '0001' || p.refCode === 'PRF-SUPER' || 
                                (p.name && p.name.toLowerCase() === 'super admin') || 
                                (p.profileName && p.profileName.toLowerCase() === 'super admin');
                              return !isGodProfile;
                            })
                            .map(p => (
                              <label key={p.id} className="flex items-center gap-3 p-2 hover:bg-white dark:hover:bg-gray-800 rounded-lg cursor-pointer transition-colors">
                                <input 
                                  type="checkbox" 
                                  disabled={isReadOnlyPanel}
                                  checked={panel.formData.profileIds.includes(p.id)}
                                  onChange={(e) => {
                                    const newIds = e.target.checked 
                                      ? [...panel.formData.profileIds, p.id] 
                                      : panel.formData.profileIds.filter(id => id !== p.id);
                                    setPanel({ ...panel, formData: { ...panel.formData, profileIds: newIds } });
                                  }}
                                  className="rounded-sm w-4 h-4 border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700 disabled:opacity-60 disabled:cursor-not-allowed"
                                />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{p.name || p.profileName}</span>
                              </label>
                            ))}
                        </div>
                      </div>
                    </div>

                    {(panel.action === 'ADD' || panel.action === 'EDIT') && panel.formData.loginType === 'Local' && (
                      <div className="mt-6 border-t border-gray-100 dark:border-gray-700 pt-6">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">
                          {panel.action === 'EDIT' ? 'New Password' : 'Initial Password'} <span className="text-red-500">*</span>
                        </label>
                        <input 
                          type="text" 
                          value={panel.formData.password || ''} 
                          onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, password: e.target.value } })} 
                          placeholder={panel.action === 'EDIT' ? "Enter new password" : "Enter initial password for the user"} 
                          className="w-full sm:w-1/2 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100" 
                          required 
                        />
                        <p className="mt-2 text-xs text-gray-500">
                          {panel.action === 'EDIT' ? 'This password will be required when the user logs in next time.' : 'This password will be required when the user logs in for the first time.'}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </form>
            </div>

            <div className="px-8 py-5 border-t flex justify-end gap-3 shrink-0 rounded-b-2xl bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-700">
              <button 
                type="button" onClick={() => setPanel({ isOpen: false })} 
                className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500"
              >
                Cancel
              </button>
              <button 
                form="panel-form" type="submit" onClick={handlePanelSubmit}
                className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer bg-[#3b82f6] hover:bg-[#2563eb]"
              >
                {panel.action === 'ADD' ? 'Create User' : panel.action === 'EDIT' ? 'Save Changes' : 'Confirm'}
              </button>
            </div>
            
          </div>
        </div>
      )}

      {/* --- Dual-Mode Slide-Over Drawer --- */}
      {drawer.isOpen && drawer.user && (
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
                      <h3 className="font-semibold text-2xl text-gray-900 dark:text-white tracking-tight">{drawer.user.fullName || drawer.user.name || '-'}</h3>
                      {(currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'ADMIN') && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-mono tracking-wider">Username: {drawer.user.username || drawer.user.userName || '-'}</p>
                      )}
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono tracking-wider">ID: {drawer.user.refCode || drawer.user.id}</p>
                    </div>
                    <button onClick={closeDrawer} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                      <X size={20} />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase ${getStatusClasses(getUserStatus(drawer.user))}`}>
                      {getUserStatus(drawer.user)}
                    </span>
                    {isAdmin && getUserStatus(drawer.user) === 'Pending Approval' && (
                      <button onClick={(e) => { e.stopPropagation(); handleQuickApprove(e, drawer.user.id); closeDrawer(); }} className="text-[11px] font-bold text-green-600 dark:text-green-500 hover:text-green-700 dark:hover:text-green-400 hover:underline cursor-pointer flex items-center gap-1 transition-colors bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full border border-green-100 dark:border-green-800/50">
                        <CheckCircle size={12} /> Approve
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar bg-white dark:bg-gray-800">
                  <h4 className="text-[11px] font-bold tracking-widest uppercase border-b pb-2 mb-6 border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500">
                    Identity & Access Metadata
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-y-8 gap-x-6">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Email Address</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{drawer.user.email || drawer.user.emailId}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Auth Method</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-mono inline-block ${(drawer.user.authMethod || drawer.user.auth || drawer.user.loginType) === 'SSO' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700'}`}>
                        {drawer.user.authMethod || drawer.user.auth || drawer.user.loginType}
                      </span>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Assigned Profile(s)</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {drawer.user.profileNames?.length 
                          ? drawer.user.profileNames.join(', ') 
                          : (drawer.user.profileName || drawer.user.profile || '-')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Department</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{drawer.user.departmentName || drawer.user.dept}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Creation Date</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{drawer.user.createdDate ? new Date(drawer.user.createdDate).toLocaleDateString() : drawer.user.created}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Last Login</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{drawer.user.lastLoginAt ? new Date(drawer.user.lastLoginAt).toLocaleString() : (drawer.user.lastLogin || '-')}</p>
                    </div>
                  </div>
                </div>

                <div className="px-8 py-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 flex gap-3 justify-between shrink-0">
                  <div className="flex gap-2">
                    {isAdmin && getUserStatus(drawer.user) === 'Active' && (
                      <>
                        <button onClick={() => openPanel('LOCK', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-amber-500 hover:bg-amber-600 text-white shadow-sm">
                          Lock
                        </button>
                        <button onClick={() => openPanel('DISABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer border border-red-500 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                          Disable
                        </button>
                      </>
                    )}
                    {isAdmin && ['Inactive', 'Disabled'].includes(getUserStatus(drawer.user)) && (
                      <button onClick={() => openPanel('ENABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-green-600 hover:bg-green-700 text-white shadow-sm">
                        Enable
                      </button>
                    )}
                    {isAdmin && getUserStatus(drawer.user) === 'Locked' && (
                      <>
                        <button onClick={() => openPanel('ENABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-green-600 hover:bg-green-700 text-white shadow-sm">
                          Unlock
                        </button>
                        <button onClick={() => openPanel('DISABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer border border-red-500 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                          Disable
                        </button>
                      </>
                    )}
                    {isAdmin && getUserStatus(drawer.user) === 'Pending Approval' && (
                      <button onClick={() => openPanel('ENABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-green-600 hover:bg-green-700 text-white shadow-sm">
                        Enable
                      </button>
                    )}
                  </div>
                  <div className="flex gap-3">
                    {isAdmin && (
                      <button onClick={() => setDrawer({ ...drawer, mode: 'EDIT' })} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                        {getUserStatus(drawer.user) === 'Pending Approval' ? 'Edit' : 'Edit Access'}
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-white dark:bg-gray-800 shrink-0">
                  <h3 className="font-semibold text-xl text-gray-900 dark:text-white">Edit Employee Access</h3>
                  <button onClick={closeDrawer} className="p-2 -mr-2 rounded-full transition-colors cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar bg-white dark:bg-gray-800">
                  <form id="drawer-form" onSubmit={handleDrawerSave} className="space-y-6">
                    <h4 className="text-[11px] font-bold tracking-widest uppercase border-b pb-2 mb-4 border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500">
                      EDITING {drawer.user.id}
                    </h4>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Full Name <span className="text-red-500">*</span></label>
                      <input 
                        type="text" required value={drawer.user.fullName || drawer.user.userName || drawer.user.name} 
                        onChange={(e) => setDrawer({ ...drawer, user: { ...drawer.user, fullName: e.target.value } })} 
                        className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Email ID <span className="text-red-500">*</span></label>
                      <input 
                        type="email" required value={drawer.user.email || drawer.user.emailId} 
                        onChange={(e) => setDrawer({ ...drawer, user: { ...drawer.user, email: e.target.value } })} 
                        className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100" 
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Auth Method</label>
                      <div className="relative">
                        <select 
                          value={drawer.user.authMethod || drawer.user.auth || drawer.user.loginType} 
                          onChange={(e) => setDrawer({ ...drawer, user: { ...drawer.user, authMethod: e.target.value } })} 
                          className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all cursor-pointer bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
                        >
                          {LOGIN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Assigned Department</label>
                      <div className="relative">
                        <select 
                          value={drawer.user.departmentId} 
                          onChange={(e) => setDrawer({ ...drawer, user: { ...drawer.user, departmentId: e.target.value } })} 
                          className="w-full appearance-none px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all cursor-pointer bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
                          required
                        >
                          <option value="" disabled>Select Department</option>
                          {departments.map(d => <option key={d.id} value={d.id}>{d.name || d.deptName}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-3.5 pointer-events-none text-gray-400 dark:text-gray-500" />
                      </div>
                    </div>
                    
                    <div className="flex flex-col h-full">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">Security Profile Scope</label>
                      <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-y-auto max-h-[140px] bg-gray-50 dark:bg-gray-900 p-2 custom-scrollbar">
                        {profiles.map(p => {
                          const isGodProfile = p.id === '0001' || p.refCode === 'PRF-SUPER' || 
                            (p.name && p.name.toLowerCase() === 'super admin') || 
                            (p.profileName && p.profileName.toLowerCase() === 'super admin');
                          
                          if (isGodProfile) return null;
                          
                          return (
                            <label key={p.id} className="flex items-center gap-3 p-2 hover:bg-white dark:hover:bg-gray-800 rounded-lg cursor-pointer transition-colors">
                              <input 
                                type="checkbox" 
                                checked={(drawer.user.profileIds || []).includes(p.id)}
                                onChange={(e) => {
                                  const currentIds = drawer.user.profileIds || [];
                                  const newIds = e.target.checked 
                                    ? [...currentIds, p.id] 
                                    : currentIds.filter(id => id !== p.id);
                                  setDrawer({ ...drawer, user: { ...drawer.user, profileIds: newIds } });
                                }}
                                className="rounded-sm w-4 h-4 border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700"
                              />
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{p.name || p.profileName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {(drawer.user.authMethod || drawer.user.auth || drawer.user.loginType) === 'Local' && (
                      <div className="mt-6 border-t border-gray-100 dark:border-gray-700 pt-6">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-2 text-gray-500 dark:text-gray-400">New Password <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          value={drawer.user.password || ''} 
                          onChange={(e) => setDrawer({ ...drawer, user: { ...drawer.user, password: e.target.value } })} 
                          placeholder="Enter new password" 
                          className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] transition-all bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100" 
                          required 
                        />
                        <p className="mt-2 text-xs text-gray-500">This password will be required for Local authentication.</p>
                      </div>
                    )}
                  </form>
                </div>

                <div className="px-8 py-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 flex gap-3 justify-between shrink-0">
                  <div className="flex gap-2">
                    {isAdmin && getUserStatus(drawer.user) === 'Active' && (
                      <>
                        <button type="button" onClick={() => openPanel('LOCK', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-amber-500 hover:bg-amber-600 text-white shadow-sm">Lock</button>
                        <button type="button" onClick={() => openPanel('DISABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer border border-red-500 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">Disable</button>
                      </>
                    )}
                    {isAdmin && ['Inactive', 'Disabled'].includes(getUserStatus(drawer.user)) && (
                      <button type="button" onClick={() => openPanel('ENABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-green-600 hover:bg-green-700 text-white shadow-sm">Enable</button>
                    )}
                    {isAdmin && getUserStatus(drawer.user) === 'Locked' && (
                      <>
                        <button type="button" onClick={() => openPanel('ENABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-green-600 hover:bg-green-700 text-white shadow-sm">Unlock</button>
                        <button type="button" onClick={() => openPanel('DISABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer border border-red-500 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">Disable</button>
                      </>
                    )}
                    {isAdmin && getUserStatus(drawer.user) === 'Pending Approval' && (
                      <button type="button" onClick={() => openPanel('ENABLE', drawer.user)} className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer bg-green-600 hover:bg-green-700 text-white shadow-sm">Enable</button>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={closeDrawer} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
                    <button type="submit" form="drawer-form" onClick={handleDrawerSave} className="px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer bg-[#3b82f6] hover:bg-[#2563eb]">Save Changes</button>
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
