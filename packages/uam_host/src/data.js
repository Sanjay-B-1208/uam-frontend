// src/data.js
// Single Source of Truth Mock Data — Aligned 1:1 with Excel Schema v5.0

export const initialDepartments = [
  { 
    id: '0001', 
    code: 'DEPT-OPS-SG', 
    name: 'Operations - SG Payments', 
    description: 'Primary wire drafting floor and domestic settlement unit',
    visibilityRule: 'SAME',
    created: '2023-11-16 10:00:00' 
  },
  { 
    id: '0002', 
    code: 'DEPT-TRS-FX', 
    name: 'Treasury FX', 
    description: 'Foreign exchange desk and cross-border verification unit',
    visibilityRule: 'CROSS',
    created: '2023-11-19 14:00:00' 
  },
  { 
    id: '0003', 
    code: 'DEPT-CMP-AUD', 
    name: 'Compliance & Audit', 
    description: 'Internal governance, system logging, and read-only oversight',
    visibilityRule: 'ALL',
    created: '2024-03-15 09:00:00' 
  }
];

// NEW: Security Policies (Mapped from Excel Sheet 7)
export const initialPolicies = [
  { 
    id: '0001', 
    code: 'POL-001', 
    name: 'High Security Policy', 
    timeout: 30, 
    allowSSO: false, 
    description: 'Critical — LDAP+2FA; all financial actions' 
  },
  { 
    id: '0002', 
    code: 'POL-002', 
    name: 'Standard Policy',      
    timeout: 60, 
    allowSSO: true,  
    description: 'Standard — SSO allowed; limited value actions' 
  },
  { 
    id: '0003', 
    code: 'POL-003', 
    name: 'Observer Policy',      
    timeout: 15, 
    allowSSO: false, 
    description: 'Read-only access with strict timeout' 
  }
];

// UPDATED: Pre-joined with deptName, deptCode, policyId, and status
export const initialProfiles = [
  { 
    id: '0001', refCode: 'PRF-SUPER', name: 'Admin', 
    deptId: '0001', deptCode: 'DEPT-OPS-SG', deptName: 'Operations - SG Payments', 
    policyId: '0001', policyName: 'High Security Policy', 
    description: 'System-wide UAM Administrator & Identity Control', status: 'Active', created: '2024-03-15 10:00' 
  },
  { 
    id: '0002', refCode: 'PRF-SYS-MKR', name: 'Sys Maker', 
    deptId: '0001', deptCode: 'DEPT-OPS-SG', deptName: 'Operations - SG Payments', 
    policyId: '0001', policyName: 'High Security Policy', 
    description: 'Core System Object Creator & System Configurations', status: 'Active', created: '2023-11-19 10:00' 
  },
  { 
    id: '0003', refCode: 'PRF-MAKER', name: 'Maker', 
    deptId: '0001', deptCode: 'DEPT-OPS-SG', deptName: 'Operations - SG Payments', 
    policyId: '0001', policyName: 'High Security Policy', 
    description: 'Standard SWIFT & ISO20022 Wire Transaction Initiator', status: 'Active', created: '2023-11-16 14:20' 
  },
  { 
    id: '0004', refCode: 'PRF-CASA-MKR', name: 'CASA_Maker', 
    deptId: '0001', deptCode: 'DEPT-OPS-SG', deptName: 'Operations - SG Payments', 
    policyId: '0002', policyName: 'Standard Policy', 
    description: 'Current & Savings Account Settlement Initiator', status: 'Deprecated', created: '2024-01-18 08:00' 
  },
  { 
    id: '0005', refCode: 'PRF-CHKR', name: 'Checker', 
    deptId: '0002', deptCode: 'DEPT-TRS-FX', deptName: 'Treasury FX', 
    policyId: '0001', policyName: 'High Security Policy', 
    description: 'Treasury Compliance & Transaction Verification Approver', status: 'Active', created: '2024-02-01 09:15' 
  },
  { 
    id: '0006', refCode: 'PRF-VWR-VN1', name: 'Viewer_VN_1', 
    deptId: '0003', deptCode: 'DEPT-CMP-AUD', deptName: 'Compliance & Audit', 
    policyId: '0003', policyName: 'Observer Policy', 
    description: 'Vietnam Read-Only Audit & Policy Observer Group', status: 'Active', created: '2025-01-21 16:40' 
  },
];

export const initialUsers = [
  { id: 'A601363', name: 'ABHIRUP DUTTA', email: 'ad@gmail.com',         profile: 'Sys Maker',   profileId: '0002', dept: 'Operations - SG Payments', deptId: '0001', auth: 'LDAP', created: '19-Nov-2023', status: 'Active',   lastLogin: '06-Dec-2023 15:57' },
  { id: 'AK57716', name: 'KATHI ANUDEEP', email: 'anu.k@gmail.com',      profile: 'Maker',       profileId: '0003', dept: 'Operations - SG Payments', deptId: '0001', auth: 'LDAP', created: '16-Nov-2023', status: 'Inactive',   lastLogin: '16-Nov-2023 20:07' },
  { id: 'AW79927', name: 'AMIT WAIKAR',   email: 'amit.waikar@gmail.com',profile: 'CASA_Maker',  profileId: '0004', dept: 'Operations - SG Payments', deptId: '0001', auth: 'LDAP', created: '18-Jan-2024', status: 'Inactive', lastLogin: '22-Jan-2024 10:15' },
  { id: 'BJ34211', name: 'BHAVIK JOSHI',  email: 'bj@gmail.com',         profile: 'Checker',     profileId: '0005', dept: 'Treasury FX',              deptId: '0002', auth: 'LDAP', created: '01-Feb-2024', status: 'Active',   lastLogin: '05-Feb-2024 09:00' },
  { id: 'CS11223', name: 'CHLOE SMITH',   email: 'c.smith@gmail.com',    profile: 'Admin',       profileId: '0001', dept: 'Operations - SG Payments', deptId: '0001', auth: 'SSO',    created: '15-Mar-2024', status: 'Active',   lastLogin: '20-Mar-2024 14:30' },
  { id: 'A9016114',name: 'Test User 1',   email: 'test123@xyz.com',      profile: 'Viewer_VN_1', profileId: '0006', dept: 'Compliance & Audit',       deptId: '0003', auth: 'LDAP',   created: '21-Jan-2025', status: 'Inactive', lastLogin: '21-Jan-2025 16:40' },
];
