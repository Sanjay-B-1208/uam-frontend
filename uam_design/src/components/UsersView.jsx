import { useState } from 'react';
import { 
  Search, Plus, Edit2, ChevronDown, ChevronLeft, ChevronRight, X, Trash2, CheckCircle, XCircle
} from 'lucide-react';
import { initialUsers } from '../data';

export default function UsersView() {
  const [users, setUsers] = useState(initialUsers);
  const [selectedRows, setSelectedRows] = useState([]);
  
  // Search Filters
  const [searchId, setSearchId] = useState('');
  const [searchProfile, setSearchProfile] = useState('');
  const [searchStatus, setSearchStatus] = useState('');

  // Modal State (Floating above screen)
  const [panel, setPanel] = useState({
    isOpen: false,
    action: null,
    formData: { id: '', name: '', email: '', loginType: 'Native', dept: 'GTS', profile: 'Maker' }
  });

  // Filtering Logic
  const filteredUsers = users.filter(u => {
    return (u.id.toLowerCase().includes(searchId.toLowerCase()) || searchId === '') &&
           (u.profile.toLowerCase().includes(searchProfile.toLowerCase()) || searchProfile === '') &&
           (u.status.toLowerCase() === searchStatus.toLowerCase() || searchStatus === '');
  });

  // Handlers
  const handleSelectAll = (e) => e.target.checked ? setSelectedRows(filteredUsers.map(u => u.id)) : setSelectedRows([]);
  const handleSelectRow = (id) => setSelectedRows(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const handleClearSearch = () => { setSearchId(''); setSearchProfile(''); setSearchStatus(''); };

  const openPanel = (actionType) => {
    if (actionType === 'ADD') return setPanel({ isOpen: true, action: 'ADD', formData: { id: '', name: '', email: '', loginType: 'Native', dept: 'GTS', profile: 'Maker' } });
    const targetUser = users.find(u => u.id === selectedRows[0]);
    if (targetUser) setPanel({ isOpen: true, action: actionType, formData: { ...targetUser, loginType: targetUser.auth || 'Native' } });
  };

  const handlePanelSubmit = (e) => {
    e.preventDefault();
    const { action, formData } = panel;
    if (action === 'ADD') {
      const newUser = {
        id: formData.id || `A${Math.floor(100000 + Math.random() * 900000)}`,
        name: formData.name, email: formData.email, profile: formData.profile, dept: formData.dept, auth: formData.loginType,
        created: new Date().toLocaleDateString('en-CA') + ' ' + new Date().toLocaleTimeString('en-GB', {hour: '2-digit', minute:'2-digit', second:'2-digit'}), 
        status: 'Active', 
        lastLogin: '-'
      };
      setUsers([newUser, ...users]);
    } 
    else if (action === 'EDIT') setUsers(users.map(u => u.id === formData.id ? { ...u, name: formData.name, email: formData.email, profile: formData.profile, dept: formData.dept } : u));
    else if (action === 'DISABLE') setUsers(users.map(u => selectedRows.includes(u.id) ? { ...u, status: 'Inactive' } : u));
    else if (action === 'ENABLE') setUsers(users.map(u => selectedRows.includes(u.id) ? { ...u, status: 'Active' } : u));
    else if (action === 'PURGE') setUsers(users.map(u => selectedRows.includes(u.id) ? { ...u, status: 'Purged' } : u));

    setPanel({ isOpen: false, action: null, formData: { id: '', name: '', email: '', loginType: 'Native', dept: 'GTS', profile: 'Maker' } });
    setSelectedRows([]);
  };

  const hasSelection = selectedRows.length > 0;
  const isSingleSelection = selectedRows.length === 1;

  // Render actions
  const panelTitle = panel.action === 'ADD' ? 'Add New User' 
    : panel.action === 'EDIT' ? 'Edit User Details' 
    : panel.action === 'PURGE' ? 'Purge Users'
    : panel.action === 'ENABLE' ? 'Enable Users'
    : panel.action === 'DISABLE' ? 'Disable Users'
    : 'User Action';

  return (
    <main className="px-6 lg:px-12 py-10 max-w-[1600px] mx-auto w-full font-sans text-gray-900 relative">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <h2 className="text-3xl font-light text-gray-900 tracking-tight">Users</h2>
          <p className="text-sm text-gray-500 mt-1">Manage employee access, roles, and status.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={() => openPanel('ADD')} className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer">
            <Plus size={16} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* --- Responsive Filters --- */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 mb-8 border border-gray-100 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">User ID</label>
            <div className="relative">
              <Search size={16} className="absolute left-4 top-3.5 text-gray-400" />
              <input 
                type="text" placeholder="Search ID..." value={searchId} onChange={(e) => setSearchId(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Profile</label>
            <div className="relative">
              <select 
                value={searchProfile} onChange={(e) => setSearchProfile(e.target.value)}
                className="w-full appearance-none px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 text-gray-700 cursor-pointer transition-all"
              >
                <option value="">All Profiles</option>
                <option value="Maker">Maker</option>
                <option value="Sys Maker">Sys Maker</option>
                <option value="Checker">Checker</option>
                <option value="Admin">Admin</option>
                <option value="CASA_Maker">CASA_Maker</option>
              </select>
              <ChevronDown size={16} className="absolute right-4 top-3.5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Status</label>
            <div className="relative">
              <select 
                value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)}
                className="w-full appearance-none px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 text-gray-700 cursor-pointer transition-all"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
              <ChevronDown size={16} className="absolute right-4 top-3.5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Clear Button */}
        <div className="flex justify-end">
          { (searchId || searchProfile || searchStatus) ? (
            <button onClick={handleClearSearch} className="px-6 py-2.5 bg-gray-100 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer">
              Clear Filters
            </button>
          ) : (
            <div className="h-[38px]"></div>
          )}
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
          <button onClick={() => openPanel('ENABLE')} className="flex items-center gap-2 text-green-400 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <CheckCircle size={16} /> Enable
          </button>
          <button onClick={() => openPanel('DISABLE')} className="flex items-center gap-2 text-orange-400 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <XCircle size={16} /> Disable
          </button>
          
          <div className="w-px h-5 bg-white/20"></div>
          
          <button onClick={() => openPanel('PURGE')} className="flex items-center gap-2 text-red-400 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <Trash2 size={16} /> Purge
          </button>
        </div>
      </div>

      {/* --- Data Table --- */}
      <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 ${!hasSelection ? 'mt-0' : 'mt-4'}`}>
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead>
              <tr className="border-b border-gray-100 text-[12px] font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/50">
                <th className="py-4 px-4 w-12 text-center">
                  <input type="checkbox" onChange={handleSelectAll} checked={filteredUsers.length > 0 && selectedRows.length === filteredUsers.length} className="rounded-sm border-gray-300 text-black focus:ring-black cursor-pointer w-4 h-4 transition-all"/>
                </th>
                <th className="py-4 px-4">User LAN ID</th>
                <th className="py-4 px-4">Name</th>
                <th className="py-4 px-4">Email ID</th>
                <th className="py-4 px-4">Profile</th>
                <th className="py-4 px-4">Department</th>
                <th className="py-4 px-4">Authentication</th>
                <th className="py-4 px-4 whitespace-nowrap">Creation Date</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4 whitespace-nowrap">Last login</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700 font-normal divide-y divide-gray-50">
              {filteredUsers.length > 0 ? filteredUsers.map((row) => {
                const isChecked = selectedRows.includes(row.id);
                return (
                  <tr key={row.id} className={`group hover:bg-gray-50/80 transition-colors ${isChecked ? 'bg-gray-50' : 'bg-white'}`}>
                    <td className="py-4 px-4 text-center">
                      <input type="checkbox" checked={isChecked} onChange={() => handleSelectRow(row.id)} className="rounded-sm border-gray-300 text-black focus:ring-black cursor-pointer w-4 h-4 transition-all opacity-0 group-hover:opacity-100 checked:opacity-100"/>
                    </td>
                    <td className="py-4 px-4 font-medium text-blue-600 hover:underline cursor-pointer">{row.id}</td>
                    <td className="py-4 px-4 font-medium text-gray-800">{row.name}</td>
                    <td className="py-4 px-4 text-gray-500">{row.email}</td>
                    <td className="py-4 px-4 text-gray-700">{row.profile}</td>
                    <td className="py-4 px-4 text-gray-600">{row.dept}</td>
                    <td className="py-4 px-4 text-gray-500 text-[13px]">{row.auth}</td>
                    <td className="py-4 px-4 text-gray-500 text-[13px] whitespace-nowrap">{row.created}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase ${
                        row.status === 'Active' ? 'bg-green-50 text-green-700 border border-green-200/50' :
                        row.status === 'Inactive' ? 'bg-orange-50 text-orange-700 border border-orange-200/50' :
                        row.status === 'Pending' ? 'bg-blue-50 text-blue-700 border border-blue-200/50' :
                        'bg-gray-100 text-gray-600 border border-gray-200/50'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-500 text-[13px] whitespace-nowrap">{row.lastLogin}</td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="10" className="py-12 text-center text-gray-400">
                    No users found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Perfected Pagination */}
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
            <span>1 - {filteredUsers.length} of {users.length}</span>
            <div className="flex gap-1">
              <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"><ChevronLeft size={16} /></button>
              <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* --- Floating Centered Modal (Above Screen) --- */}
      {panel.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div 
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200" 
            onClick={() => setPanel({ isOpen: false })}
          />
          
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            
            <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-2xl">
              <div>
                <h3 className="font-semibold text-gray-900 text-xl tracking-tight">{panelTitle}</h3>
                {['PURGE', 'DISABLE', 'ENABLE'].includes(panel.action) && (
                  <p className="text-sm text-gray-500 mt-1">Applying to {selectedRows.length} selected user(s)</p>
                )}
              </div>
              <button onClick={() => setPanel({ isOpen: false })} className="p-2 -mr-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">
              <form id="panel-form" onSubmit={handlePanelSubmit} className="space-y-6">
                
                {['PURGE', 'DISABLE', 'ENABLE'].includes(panel.action) ? (
                  <div className={`border rounded-xl p-6 text-sm ${
                    panel.action === 'PURGE' ? 'bg-red-50 border-red-100 text-red-800' :
                    panel.action === 'DISABLE' ? 'bg-orange-50 border-orange-100 text-orange-800' :
                    'bg-green-50 border-green-100 text-green-800'
                  }`}>
                    <p className="font-medium mb-3 text-base">Are you sure you want to {panel.action.toLowerCase()} the following users?</p>
                    <ul className="list-disc pl-5 space-y-2 opacity-80">
                      {selectedRows.map(id => (
                        <li key={id}>{id} - {users.find(u => u.id === id)?.name}</li>
                      ))}
                    </ul>
                    {panel.action === 'PURGE' && (
                      <p className="mt-6 text-red-600 font-bold text-xs uppercase tracking-wider bg-red-100 inline-block px-3 py-1 rounded-md">Warning: This action cannot be undone.</p>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">User ID <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          disabled={panel.action !== 'ADD'} 
                          value={panel.formData.id} 
                          onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, id: e.target.value } })} 
                          placeholder="e.g. A601363" 
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400" 
                          required 
                        />
                      </div>
                      
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">Full Name <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          value={panel.formData.name} 
                          onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, name: e.target.value } })} 
                          placeholder="e.g. John Doe" 
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400" 
                          required 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">Email Address <span className="text-red-500">*</span></label>
                      <input 
                        type="email" 
                        value={panel.formData.email} 
                        onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, email: e.target.value } })} 
                        placeholder="john@example.com" 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all placeholder-gray-400" 
                        required 
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">Department</label>
                        <div className="relative">
                          <select 
                            value={panel.formData.dept} 
                            onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, dept: e.target.value } })} 
                            className="w-full appearance-none px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all cursor-pointer"
                          >
                            <option value="GTS">GTS</option>
                            <option value="TFO">TFO</option>
                            <option value="ACU">ACU</option>
                            <option value="IT">IT</option>
                            <option value="HR">HR</option>
                            <option value="CRP">CRP</option>
                            <option value="PBO">PBO</option>
                            <option value="VNVX">VNVX</option>
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-3.5 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">Profile</label>
                        <div className="relative">
                          <select 
                            value={panel.formData.profile} 
                            onChange={(e) => setPanel({ ...panel, formData: { ...panel.formData, profile: e.target.value } })} 
                            className="w-full appearance-none px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-400 transition-all cursor-pointer"
                          >
                            <option value="Maker">Maker</option>
                            <option value="Sys Maker">Sys Maker</option>
                            <option value="CASA_Maker">CASA_Maker</option>
                            <option value="Checker">Checker</option>
                            <option value="Admin">Admin</option>
                            <option value="Viewer_VN_1">Viewer_VN_1</option>
                            <option value="Viewer_VN_2">Viewer_VN_2</option>
                            <option value="Viewer_SG_1">Viewer_SG_1</option>
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-3.5 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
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
                form="panel-form" 
                type="submit" 
                className={`px-8 py-2.5 rounded-full text-sm font-semibold text-white transition-all shadow-sm cursor-pointer ${
                  panel.action === 'PURGE' ? 'bg-red-600 hover:bg-red-700' : 
                  panel.action === 'DISABLE' ? 'bg-orange-600 hover:bg-orange-700' : 
                  panel.action === 'ENABLE' ? 'bg-green-600 hover:bg-green-700' :
                  'bg-black hover:bg-gray-800'
                }`}
              >
                {['PURGE', 'DISABLE', 'ENABLE'].includes(panel.action) ? 'Confirm' : 'Save Details'}
              </button>
            </div>
            
          </div>
        </div>
      )}
    </main>
  );
}