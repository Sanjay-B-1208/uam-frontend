import { initialUsers, initialProfiles, initialDepartments, initialPolicies } from './data';

const simulatedDelay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

const getLocalStorageItem = (key, defaultVal) => {
  const item = localStorage.getItem(key);
  if (!item) {
    localStorage.setItem(key, JSON.stringify(defaultVal));
    return defaultVal;
  }
  try {
    return JSON.parse(item);
  } catch (e) {
    return defaultVal;
  }
};

const setLocalStorageItem = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

const getActiveUser = () => {
  try {
    const authUser = localStorage.getItem('authUser');
    if (authUser) {
      const parsed = JSON.parse(authUser);
      return parsed.username || parsed.userName || 'system';
    }
  } catch (e) {}
  return 'system';
};

const logMutation = (endpoint, method, status = 'SUCCESS', errorMessage = '') => {
  const logs = getLocalStorageItem('mock_system_logs', []);
  const activeUser = getActiveUser();
  const newLog = {
    id: `sys-${logs.length + 1}`,
    timestamp: new Date().toISOString(),
    performedBy: activeUser,
    httpMethod: method,
    endpoint,
    status
  };
  if (errorMessage) {
    newLog.errorMessage = errorMessage;
  }
  logs.push(newLog);
  setLocalStorageItem('mock_system_logs', logs);
};

const logRoleChange = (action, userId, profileId) => {
  const logs = getLocalStorageItem('mock_role_logs', []);
  const activeUser = getActiveUser();
  const newLog = {
    id: `role-${logs.length + 1}`,
    timestamp: new Date().toISOString(),
    adminUsername: activeUser,
    action, // 'ASSIGNED' or 'REMOVED'
    userId,
    profileId
  };
  logs.push(newLog);
  setLocalStorageItem('mock_role_logs', logs);
};

const initMockDb = () => {
  getLocalStorageItem('mock_users', initialUsers);
  getLocalStorageItem('mock_departments', initialDepartments);
  getLocalStorageItem('mock_profiles', initialProfiles);
  getLocalStorageItem('mock_policies', initialPolicies);
  getLocalStorageItem('mock_system_logs', [
    {
      id: 'sys-1',
      timestamp: '2026-07-06T10:00:00.000Z',
      performedBy: 'ABHIRUP DUTTA',
      httpMethod: 'POST',
      endpoint: '/api/users',
      status: 'SUCCESS'
    },
    {
      id: 'sys-2',
      timestamp: '2026-07-06T09:00:00.000Z',
      performedBy: 'BHAVIK JOSHI',
      httpMethod: 'PUT',
      endpoint: '/api/profiles/0001',
      status: 'FAILED',
      errorMessage: 'Profile locked'
    }
  ]);
  getLocalStorageItem('mock_role_logs', [
    {
      id: 'role-1',
      timestamp: '2026-07-06T10:00:00.000Z',
      adminUsername: 'ABHIRUP DUTTA',
      action: 'ASSIGNED',
      userId: 'AK57716',
      profileId: '0002'
    }
  ]);
};

const isMock = import.meta.env.VITE_API_MODE === 'mock';

if (isMock) {
  initMockDb();
}

// -----------------------------------------------------
// Real API client base implementation
// -----------------------------------------------------
const API_BASE = '/api';

async function fetchApi(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config = {
    ...options,
    cache: 'no-store',
    credentials: 'include',
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      if (response.status === 401) {
        window.dispatchEvent(new CustomEvent('session-expired'));
      }
      const errorText = await response.text();
      throw new Error(`API Error (${response.status}): ${errorText || response.statusText}`);
    }
    
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return null;
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return await response.text();
  } catch (error) {
    console.error(`[API Error] ${options.method || 'GET'} ${url}:`, error);
    throw error;
  }
}

// -----------------------------------------------------
// Metadata APIs
// -----------------------------------------------------
export const metadataApi = {
  getFunctions: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return ['CREATE', 'READ', 'UPDATE', 'DELETE'];
    }
    return fetchApi('/metadata/functions');
  },
  getMessageTypes: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return ['SWIFT', 'ISO20022', 'LOCAL'];
    }
    return fetchApi('/metadata/message-types');
  },
  getSecurityPolicies: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return [
        { id: 'SEC-001', policyName: 'Global Default Policy', refCode: 'SEC-GLOBAL-DEF' },
        { id: 'SEC-002', policyName: 'Strict Financial Policy', refCode: 'SEC-STRICT-FIN' }
      ];
    }
    return fetchApi('/metadata/security-policies');
  },
};

// -----------------------------------------------------
// Department APIs
// -----------------------------------------------------
export const departmentApi = {
  getAll: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return getLocalStorageItem('mock_departments', initialDepartments);
    }
    return fetchApi('/departments');
  },
  getById: async (id) => {
    if (isMock) {
      await simulatedDelay(200);
      const depts = getLocalStorageItem('mock_departments', initialDepartments);
      const dept = depts.find(item => item.id === id);
      if (!dept) throw new Error('Department not found');
      return dept;
    }
    return fetchApi(`/departments/${id}`);
  },
  create: async (data) => {
    if (isMock) {
      await simulatedDelay(200);
      if (!data.code || !data.name) {
        throw new Error('Code and Name are required');
      }
      const depts = getLocalStorageItem('mock_departments', initialDepartments);
      if (depts.some(d => d.code === data.code)) {
        throw new Error('Duplicate department code');
      }
      const newDept = {
        id: String(depts.length + 1).padStart(4, '0'),
        ...data,
        created: new Date().toISOString().substring(0, 19).replace('T', ' ')
      };
      depts.push(newDept);
      setLocalStorageItem('mock_departments', depts);
      logMutation('/api/departments', 'POST', 'SUCCESS');
      return newDept;
    }
    return fetchApi('/departments', { method: 'POST', body: JSON.stringify(data) });
  },
  update: async (id, data) => {
    if (isMock) {
      await simulatedDelay(200);
      const depts = getLocalStorageItem('mock_departments', initialDepartments);
      const idx = depts.findIndex(item => item.id === id);
      if (idx === -1) throw new Error('Department not found');
      const updated = { ...depts[idx], ...data };
      depts[idx] = updated;
      setLocalStorageItem('mock_departments', depts);
      logMutation(`/api/departments/${id}`, 'PUT', 'SUCCESS');
      return updated;
    }
    return fetchApi(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: async (id) => {
    if (isMock) {
      await simulatedDelay(200);
      const depts = getLocalStorageItem('mock_departments', initialDepartments);
      const dept = depts.find(item => item.id === id);
      if (!dept) throw new Error('Department not found');
      
      const users = getLocalStorageItem('mock_users', initialUsers);
      const profiles = getLocalStorageItem('mock_profiles', initialProfiles);
      const hasUsers = users.some(u => u.deptId === id || u.dept === dept.name);
      const hasProfiles = profiles.some(p => p.deptId === id || p.deptName === dept.name);
      if (hasUsers || hasProfiles) {
        throw new Error('Cannot delete department with assigned users or profiles');
      }
      
      const filtered = depts.filter(item => item.id !== id);
      setLocalStorageItem('mock_departments', filtered);
      logMutation(`/api/departments/${id}`, 'DELETE', 'SUCCESS');
      return { success: true };
    }
    return fetchApi(`/departments/${id}`, { method: 'DELETE' });
  },
};

// -----------------------------------------------------
// Profile APIs
// -----------------------------------------------------
export const profileApi = {
  getAll: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return getLocalStorageItem('mock_profiles', initialProfiles);
    }
    return fetchApi('/profiles');
  },
  getById: async (id) => {
    if (isMock) {
      await simulatedDelay(200);
      const profiles = getLocalStorageItem('mock_profiles', initialProfiles);
      const p = profiles.find(item => item.id === id);
      if (!p) throw new Error('Profile not found');
      return p;
    }
    return fetchApi(`/profiles/${id}`);
  },
  create: async (data) => {
    if (isMock) {
      await simulatedDelay(200);
      if (!data.name || !data.refCode || !data.deptId) {
        throw new Error('Name, Ref Code, and Department are required');
      }
      const profiles = getLocalStorageItem('mock_profiles', initialProfiles);
      if (profiles.some(p => p.refCode === data.refCode)) {
        throw new Error('Duplicate reference code');
      }
      const depts = getLocalStorageItem('mock_departments', initialDepartments);
      const dept = depts.find(d => d.id === data.deptId) || {};
      const newProfile = {
        id: String(profiles.length + 1).padStart(4, '0'),
        status: 'Active',
        created: new Date().toISOString().substring(0, 16).replace('T', ' '),
        deptCode: dept.code || '',
        deptName: dept.name || '',
        policyName: 'Standard Policy',
        policyId: '0002',
        ...data
      };
      profiles.push(newProfile);
      setLocalStorageItem('mock_profiles', profiles);
      logMutation('/api/profiles', 'POST', 'SUCCESS');
      return newProfile;
    }
    return fetchApi('/profiles', { method: 'POST', body: JSON.stringify(data) });
  },
  update: async (id, data) => {
    if (isMock) {
      await simulatedDelay(200);
      const profiles = getLocalStorageItem('mock_profiles', initialProfiles);
      const idx = profiles.findIndex(item => item.id === id);
      if (idx === -1) throw new Error('Profile not found');
      const oldProfile = profiles[idx];
      const updated = { ...oldProfile, ...data };
      profiles[idx] = updated;
      setLocalStorageItem('mock_profiles', profiles);
      logMutation(`/api/profiles/${id}`, 'PUT', 'SUCCESS');
      return updated;
    }
    return fetchApi(`/profiles/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  delete: async (id) => {
    if (isMock) {
      await simulatedDelay(200);
      const profiles = getLocalStorageItem('mock_profiles', initialProfiles);
      const profile = profiles.find(item => item.id === id);
      if (!profile) throw new Error('Profile not found');
      
      const users = getLocalStorageItem('mock_users', initialUsers);
      const isAssigned = users.some(u => u.profileId === id || u.profile === profile.name);
      if (isAssigned) {
        throw new Error('Cannot delete profile assigned to active users');
      }
      
      const filtered = profiles.filter(item => item.id !== id);
      setLocalStorageItem('mock_profiles', filtered);
      logMutation(`/api/profiles/${id}`, 'DELETE', 'SUCCESS');
      return { success: true };
    }
    return fetchApi(`/profiles/${id}`, { method: 'DELETE' });
  },
};

// -----------------------------------------------------
// User APIs
// -----------------------------------------------------
export const userApi = {
  getAll: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return getLocalStorageItem('mock_users', initialUsers);
    }
    return fetchApi('/users');
  },
  getById: async (id) => {
    if (isMock) {
      await simulatedDelay(200);
      const users = getLocalStorageItem('mock_users', initialUsers);
      const u = users.find(item => item.id === id);
      if (!u) throw new Error('User not found');
      return u;
    }
    return fetchApi(`/users/${id}`);
  },
  create: async (data) => {
    if (isMock) {
      await simulatedDelay(200);
      if (!data.id || !data.name || !data.email) {
        throw new Error('ID, Name, and Email are required');
      }
      const users = getLocalStorageItem('mock_users', initialUsers);
      if (users.some(u => u.id === data.id)) {
        throw new Error('User with this ID already exists');
      }
      const newUser = {
        created: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-'),
        status: 'Active',
        lastLogin: 'Never',
        ...data
      };
      users.push(newUser);
      setLocalStorageItem('mock_users', users);
      
      if (data.profileId) {
        logRoleChange('ASSIGNED', data.id, data.profileId);
      }
      logMutation('/api/users', 'POST', 'SUCCESS');
      return newUser;
    }
    return fetchApi('/users', { method: 'POST', body: JSON.stringify(data) });
  },
  update: async (id, data) => {
    if (isMock) {
      await simulatedDelay(200);
      const users = getLocalStorageItem('mock_users', initialUsers);
      const idx = users.findIndex(item => item.id === id);
      if (idx === -1) throw new Error('User not found');
      const oldUser = users[idx];
      const updated = { ...oldUser, ...data };
      users[idx] = updated;
      setLocalStorageItem('mock_users', users);
      
      if (data.profileId && data.profileId !== oldUser.profileId) {
        if (oldUser.profileId) {
          logRoleChange('REMOVED', id, oldUser.profileId);
        }
        logRoleChange('ASSIGNED', id, data.profileId);
      }
      logMutation(`/api/users/${id}`, 'PUT', 'SUCCESS');
      return updated;
    }
    return fetchApi(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  updateStatus: async (id, status) => {
    if (isMock) {
      await simulatedDelay(200);
      const users = getLocalStorageItem('mock_users', initialUsers);
      const user = users.find(item => item.id === id);
      if (!user) throw new Error('User not found');
      user.status = status;
      setLocalStorageItem('mock_users', users);
      logMutation(`/api/users/${id}/status`, 'PATCH', 'SUCCESS');
      return user;
    }
    return fetchApi(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
  bulkUpdateStatus: async (userIds, status) => {
    if (isMock) {
      await simulatedDelay(200);
      const users = getLocalStorageItem('mock_users', initialUsers);
      userIds.forEach(id => {
        const user = users.find(item => item.id === id);
        if (user) {
          user.status = status;
          logMutation(`/api/users/bulk/status`, 'POST', 'SUCCESS');
        }
      });
      setLocalStorageItem('mock_users', users);
      return { success: true };
    }
    return fetchApi('/users/bulk/status', { method: 'POST', body: JSON.stringify({ userIds, status }) });
  },
  delete: async (id) => {
    if (isMock) {
      await simulatedDelay(200);
      const users = getLocalStorageItem('mock_users', initialUsers);
      const user = users.find(item => item.id === id);
      if (!user) throw new Error('User not found');
      const filtered = users.filter(item => item.id !== id);
      setLocalStorageItem('mock_users', filtered);
      
      if (user.profileId) {
        logRoleChange('REMOVED', id, user.profileId);
      }
      logMutation(`/api/users/${id}`, 'DELETE', 'SUCCESS');
      return { success: true };
    }
    return fetchApi(`/users/${id}`, { method: 'DELETE' });
  },
};

// -----------------------------------------------------
// Auth APIs
// -----------------------------------------------------
export const authApi = {
  login: async (username, password) => {
    if (isMock) {
      await simulatedDelay(200);
      if (!username || !password) {
        throw new Error('Username and password are required');
      }
      if (password === 'wrong') {
        throw new Error('Invalid credentials');
      }
      
      const users = getLocalStorageItem('mock_users', initialUsers);
      const user = users.find(u => u.id === username || u.name.toLowerCase() === username.toLowerCase());
      
      let role = 'ADMIN';
      let auth = 'LDAP';
      let id = 'CS11223';
      let name = username;
      let email = 'admin@nxd.com';
      let dept = 'Operations - SG Payments';
      
      if (user) {
        id = user.id;
        name = user.name;
        email = user.email;
        auth = user.auth || 'LDAP';
        dept = user.dept;
        if (user.status === 'Inactive') {
          throw new Error('Account suspended');
        }
        if (id === 'A9016114' || user.profile.toLowerCase().includes('viewer')) {
          role = 'USER';
        }
      } else {
        if (username === 'superadmin') {
          role = 'ADMIN';
          auth = 'LDAP';
        } else if (username === 'localuser') {
          role = 'ADMIN';
          auth = 'LOCAL';
        } else if (username === 'ssouser') {
          role = 'ADMIN';
          auth = 'SSO';
        } else if (username === 'normaluser') {
          role = 'USER';
          auth = 'LOCAL';
        }
      }
      
      const logged = { id, username: name, role, auth, email, dept };
      return logged;
    }
    return fetchApi('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
  },
  logout: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return { success: true };
    }
    return fetchApi('/auth/logout', { method: 'POST' });
  },
};

// -----------------------------------------------------
// Audit APIs
// -----------------------------------------------------
export const auditApi = {
  getRoleAssignments: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return getLocalStorageItem('mock_role_logs', []);
    }
    return fetchApi('/audit/role-assignments');
  },
  getSystemLogs: async () => {
    if (isMock) {
      await simulatedDelay(200);
      return getLocalStorageItem('mock_system_logs', []);
    }
    return fetchApi('/audit/system-logs');
  },
};

// -----------------------------------------------------
// Self-Service APIs
// -----------------------------------------------------
export const selfServiceApi = {
  getMe: async () => {
    if (isMock) {
      await simulatedDelay(200);
      const authUser = localStorage.getItem('authUser');
      let cur = {
        id: 'A601363',
        username: 'ABHIRUP DUTTA',
        role: 'ADMIN',
        auth: 'LOCAL',
        email: 'ad@gmail.com',
        dept: 'Operations - SG Payments'
      };
      if (authUser) {
        try {
          const parsed = JSON.parse(authUser);
          cur = {
            id: parsed.id || cur.id,
            username: parsed.username || cur.username,
            role: parsed.role || cur.role,
            auth: parsed.auth || cur.auth,
            email: parsed.email || cur.email,
            dept: parsed.dept || cur.dept
          };
        } catch (e) {}
      }
      return {
        id: cur.id,
        userName: cur.username,
        fullName: cur.username,
        email: cur.email,
        authMethod: cur.auth,
        status: 'ACTIVE',
        dept: cur.dept
      };
    }
    return fetchApi('/users/me');
  },
  updateMe: async (data) => {
    if (isMock) {
      await simulatedDelay(200);
      const authUserStr = localStorage.getItem('authUser');
      if (authUserStr) {
        try {
          const authUser = JSON.parse(authUserStr);
          authUser.username = data.fullName;
          authUser.email = data.email;
          localStorage.setItem('authUser', JSON.stringify(authUser));
        } catch(e) {}
      }
      logMutation('/users/me', 'PUT', 'SUCCESS');
      return {
        id: data.id || 'A601363',
        userName: data.fullName,
        fullName: data.fullName,
        email: data.email,
        authMethod: 'LOCAL',
        status: 'ACTIVE',
        dept: 'Operations - SG Payments'
      };
    }
    return fetchApi('/users/me', { method: 'PUT', body: JSON.stringify(data) });
  },
  changePassword: async (data) => {
    if (isMock) {
      await simulatedDelay(200);
      if (data.oldPassword === 'incorrect') {
        throw new Error('Incorrect current password');
      }
      if (data.newPassword !== data.confirmPassword) {
        throw new Error('New passwords do not match.');
      }
      logMutation('/users/me/password', 'POST', 'SUCCESS');
      return { success: true };
    }
    return fetchApi('/users/me/password', { method: 'POST', body: JSON.stringify(data) });
  },
};
