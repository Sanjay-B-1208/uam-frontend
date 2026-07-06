import React, { useState, useEffect } from 'react';
import { Loader2, Search, Filter, RefreshCw, Shield, Activity, Clock, ChevronDown } from 'lucide-react';
import { auditApi, userApi, profileApi } from 'uam_host/api';

export default function AuditLogsView() {
  const [activeTab, setActiveTab] = useState('SYSTEM'); // 'SYSTEM' or 'ROLES'
  
  const [systemLogs, setSystemLogs] = useState([]);
  const [roleLogs, setRoleLogs] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  const [usersCache, setUsersCache] = useState({});
  const [profilesCache, setProfilesCache] = useState({});

  const fetchData = async (force = false) => {
    setIsLoading(true);
    setError('');
    try {
      if (Object.keys(usersCache).length === 0 || Object.keys(profilesCache).length === 0) {
        try {
          const [usersData, profilesData] = await Promise.all([
            userApi.getAll(),
            profileApi.getAll()
          ]);
          const uMap = {};
          (usersData || []).forEach(u => uMap[String(u.id)] = u);
          setUsersCache(uMap);
          
          const pMap = {};
          (profilesData || []).forEach(p => pMap[String(p.id)] = p);
          setProfilesCache(pMap);
        } catch (e) {
          console.warn("Failed to load user/profile dictionaries", e);
        }
      }

      if (activeTab === 'SYSTEM') {
        if (force || systemLogs.length === 0) {
          const data = await auditApi.getSystemLogs();
          setSystemLogs(data || []);
        }
      } else {
        if (force || roleLogs.length === 0) {
          const data = await auditApi.getRoleAssignments();
          setRoleLogs(data || []);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleRefresh = async () => {
    fetchData(true);
  };

  // Filtered Logs
  const filteredSystemLogs = systemLogs.filter(log => {
    const matchesSearch = !searchQuery || 
      (log.performedBy && log.performedBy.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.endpoint && log.endpoint.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = !filterStatus || log.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredRoleLogs = roleLogs.filter(log => {
    const matchesSearch = !searchQuery || 
      (log.userId && log.userId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.adminUsername && log.adminUsername.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.profileId && log.profileId.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesStatus = !filterStatus || log.action === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <main className="px-6 lg:px-12 py-10 max-w-[1600px] mx-auto w-full font-sans relative text-gray-600 dark:text-gray-400 transition-colors duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-[20px] font-semibold text-gray-900 dark:text-white">Audit & Compliance</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1 text-[13px]">Review system activity and security assignment history.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 overflow-hidden mb-6">
        {/* Tabs */}
        <div className="flex border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 p-2 gap-2 bg-gray-50/50 dark:bg-gray-900/50">
          <button 
            onClick={() => { setActiveTab('SYSTEM'); setSearchQuery(''); setFilterStatus(''); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
              activeTab === 'SYSTEM' 
                ? 'bg-blue-50 text-blue-600 border border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-100 dark:border border-gray-100 dark:border-gray-700-gray-700lue-200/50 font-semibold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-700 hover:text-gray-900 dark:text-white'
            }`}
          >
            <Activity size={16} />
            System Activity Log
          </button>
          <button 
            onClick={() => { setActiveTab('ROLES'); setSearchQuery(''); setFilterStatus(''); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
              activeTab === 'ROLES' 
                ? 'bg-blue-50 text-blue-600 border border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-100 dark:border border-gray-100 dark:border-gray-700-gray-700lue-200/50 font-semibold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-700 hover:text-gray-900 dark:text-white'
            }`}
          >
            <Shield size={16} />
            Role Assignments
          </button>
        </div>

        {/* Filter bar */}
        <div className="p-5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex w-full md:w-auto gap-4 flex-1">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-3 text-[#94a3b8]" size={16} />
              <input 
                type="text" 
                placeholder={activeTab === 'SYSTEM' ? "Search user or endpoint..." : "Search user ID or admin..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg text-[13px] bg-gray-50/50 dark:bg-gray-900/50 border border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-100 dark:border border-gray-100 dark:border-gray-700-gray-700lue-500 transition-all text-gray-900 dark:text-white"
              />
            </div>
            
            <div className="relative min-w-[180px]">
              <Filter className="absolute left-3.5 top-3 text-[#94a3b8]" size={16} />
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full appearance-none pl-10 pr-8 py-2 rounded-lg text-[13px] bg-gray-50/50 dark:bg-gray-900/50 border border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-100 dark:border border-gray-100 dark:border-gray-700-gray-700lue-500 transition-all cursor-pointer text-gray-900 dark:text-white"
              >
                <option value="">All {activeTab === 'SYSTEM' ? 'Statuses' : 'Actions'}</option>
                {activeTab === 'SYSTEM' ? (
                  <>
                    <option value="SUCCESS">Success</option>
                    <option value="FAILED">Failed</option>
                  </>
                ) : (
                  <>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="REMOVED">Removed</option>
                  </>
                )}
              </select>
              <ChevronDown size={14} className="absolute right-3.5 top-3 pointer-events-none text-[#94a3b8]" />
            </div>
          </div>
          <button 
            onClick={handleRefresh}
            className="p-2 rounded-lg border border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 text-gray-500 dark:text-gray-400 hover:bg-slate-50 transition-colors cursor-pointer bg-white dark:bg-gray-800"
            title="Refresh logs"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-left border border-gray-100 dark:border-gray-700-collapse min-w-[900px]">
            <thead>
              <tr className="border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-100 dark:border border-gray-100 dark:border-gray-700-gray-700 text-[10.5px] font-semibold uppercase tracking-wider border border-gray-100 dark:border-gray-700-gray-200 dark:border border-gray-100 dark:border-gray-700-gray-700 text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-900/50">
                {activeTab === 'SYSTEM' ? (
                  <>
                    <th className="py-3 px-6">Timestamp</th>
                    <th className="py-3 px-6">User</th>
                    <th className="py-3 px-6">Method</th>
                    <th className="py-3 px-6">Endpoint</th>
                    <th className="py-3 px-6">Status</th>
                  </>
                ) : (
                  <>
                    <th className="py-3 px-6">Timestamp</th>
                    <th className="py-3 px-6">Admin</th>
                    <th className="py-3 px-6">Action</th>
                    <th className="py-3 px-6">Target User</th>
                    <th className="py-3 px-6">Assigned Profile</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="text-[13px] font-normal divide-y divide-gray-50 dark:divide-gray-700/50 text-gray-600 dark:text-gray-400 divide-[#e2e8f0]">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-[#94a3b8]">
                    <Loader2 className="animate-spin mx-auto mb-2 text-blue-600" size={24} />
                    Loading logs...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-red-600 font-medium bg-[#fef2f2]">{error}</td>
                </tr>
              ) : (activeTab === 'SYSTEM' ? filteredSystemLogs : filteredRoleLogs).length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-[#94a3b8]">
                    <Clock className="mx-auto mb-3 opacity-50 text-[#cbd5e1]" size={32} />
                    No audit logs found matching your criteria
                  </td>
                </tr>
              ) : (
                (activeTab === 'SYSTEM' ? filteredSystemLogs : filteredRoleLogs).map((log, index) => (
                  <tr key={log.id || index} className="group hover:bg-gray-50/50 dark:bg-gray-900/50 transition-colors bg-white dark:bg-gray-800">
                    <td className="py-3.5 px-6 font-mono text-[12px] text-gray-500 dark:text-gray-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    
                    {activeTab === 'SYSTEM' ? (
                      <>
                        <td className="py-3.5 px-6 font-medium text-gray-900 dark:text-white">{log.performedBy}</td>
                        <td className="py-3.5 px-6">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-bold tracking-wider ${
                            log.httpMethod === 'DELETE' ? 'bg-[#fef2f2] text-[#dc2626]' :
                            log.httpMethod === 'POST' ? 'bg-[#ecfdf5] text-[#059669]' :
                            log.httpMethod === 'PUT' || log.httpMethod === 'PATCH' ? 'bg-[#fff8e6] text-[#9a6500]' :
                            'bg-gray-100 dark:bg-gray-700 text-slate-700'
                          }`}>
                            {log.httpMethod}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 font-mono text-[12px] text-gray-600 dark:text-gray-400 truncate max-w-xs" title={log.endpoint}>
                          {log.endpoint}
                        </td>
                        <td className="py-3.5 px-6">
                          {log.status === 'SUCCESS' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ecfdf5] text-[#059669] border border border-gray-100 dark:border-gray-700-green-200/40">
                              Success
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#fef2f2] text-[#dc2626] border border border-gray-100 dark:border-gray-700-red-200/40" title={log.errorMessage}>
                              Failed
                            </span>
                          )}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3.5 px-6 font-medium text-gray-900 dark:text-white">{log.adminUsername}</td>
                        <td className="py-3.5 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-gray-100 dark:border-gray-700 ${
                            log.action === 'ASSIGNED' 
                              ? 'bg-blue-50 text-[#1a5fa3] border border-gray-100 dark:border-gray-700-b border border-gray-100 dark:border-gray-700-gray-100 dark:border border-gray-100 dark:border-gray-700-gray-700lue-200/40' 
                              : 'bg-[#fff8e6] text-[#9a6500] border border-gray-100 dark:border-gray-700-amber-200/40'
                          }`}>
                            {log.action === 'ASSIGNED' ? 'Assigned' : 'Removed'}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-gray-900 dark:text-white font-medium">
                          {(() => {
                            const u = usersCache[String(log.userId)];
                            const name = u ? (u.fullName || u.userName || u.name) : (log.targetUserFullName || log.userFullName || log.targetUserName || log.userName || log.fullName);
                            return name || log.userId;
                          })()}
                        </td>
                        <td className="py-3.5 px-6">
                          {(() => {
                            const p = profilesCache[String(log.profileId)];
                            const pName = p ? p.name : (log.profileName || log.profileId);
                            const pRef = p ? (p.refCode || p.id) : (log.profileRef || log.profileRefCode || log.profileId);
                            return (
                              <div className="flex flex-col">
                                <span className="font-medium text-[13px] text-gray-900 dark:text-white">{pName}</span>
                                <span className="font-mono text-[11px] text-[#94a3b8] mt-0.5">{pRef}</span>
                              </div>
                            );
                          })()}
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
