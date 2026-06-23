// src/data.js

export const initialUsers = [
  { id: 'A601363', name: 'ABHIRUP DUTTA', email: 'ad@gmail.com', profile: 'Sys Maker', dept: 'GTS', auth: 'Native', created: '19-Nov-2023', status: 'Active', lastLogin: '06-Dec-2023 15:57' },
  { id: 'AK57716', name: 'KATHI ANUDEEP', email: 'anu.k@gmail.com', profile: 'Maker', dept: 'TFO', auth: 'Native', created: '16-Nov-2023', status: 'Active', lastLogin: '16-Nov-2023 20:07' },
  { id: 'AW79927', name: 'AMIT WAIKAR', email: 'amit.waikar@gmail.com', profile: 'CASA_Maker', dept: 'ACU', auth: 'Native', created: '18-Jan-2024', status: 'Inactive', lastLogin: '22-Jan-2024 10:15' },
  { id: 'BJ34211', name: 'BHAVIK JOSHI', email: 'bj@gmail.com', profile: 'Checker', dept: 'IT', auth: 'Native', created: '01-Feb-2024', status: 'Active', lastLogin: '05-Feb-2024 09:00' },
  { id: 'CS11223', name: 'CHLOE SMITH', email: 'c.smith@gmail.com', profile: 'Admin', dept: 'HR', auth: 'SSO', created: '15-Mar-2024', status: 'Active', lastLogin: '20-Mar-2024 14:30' },
  { id: 'A9016114', name: 'Test User 1', email: 'test123@xyz.com', profile: 'Viewer_VN_1', dept: 'CRP', auth: 'LDAP', created: '21-Jan-2025', status: 'Pending', lastLogin: '21-Jan-2025 16:40' },
];

export const initialProfiles = [
  { id: 'P_01', name: 'Viewer_VN_1', description: 'Vietnam Read-Only User Group', created: '2025-01-21 16:40:15' },
  { id: 'P_02', name: 'Viewer_VN_2', description: 'Vietnam Tier 2 Observer Group', created: '2025-01-21 16:40:15' },
  { id: 'P_03', name: 'Viewer_SG_1', description: 'Singapore Primary Analytics Group', created: '2025-01-21 16:40:15' },
  { id: 'P_04', name: 'Sys Maker', description: 'Core System Object Creator', created: '2023-11-19 10:00:00' },
  { id: 'P_05', name: 'Maker', description: 'Standard Transaction Initiator', created: '2023-11-16 14:20:00' },
  { id: 'P_06', name: 'Checker', description: 'Transaction Compliance Approver', created: '2024-02-01 09:15:00' },
];

export const initialDepartments = [
  { id: 'D_GTS', code: 'GTS', description: 'Global Treasury Services', created: '2023-11-19 10:00:00' },
  { id: 'D_TFO', code: 'TFO', description: 'Trade Finance Operations', created: '2023-11-16 14:20:00' },
  { id: 'D_ACU', code: 'ACU', description: 'Asian Currency Unit', created: '2024-01-18 08:00:00' },
  { id: 'D_IT',  code: 'IT',  description: 'Core Infrastructure & IT', created: '2024-02-01 09:00:00' },
  { id: 'D_HR',  code: 'HR',  description: 'Human Resources & Identity', created: '2024-03-15 10:00:00' },
  { id: 'D_CRP', code: 'CRP', description: 'Corporate Risk & Policy', created: '2025-01-21 16:40:00' },
];