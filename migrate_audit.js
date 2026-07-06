const fs = require('fs');

const path = 'd:\\UAM frontend\\packages\\uam_audit\\src\\components\\AuditLogsView.jsx';
let content = fs.readFileSync(path, 'utf8');

// Colors
content = content.replace(/text-\[\#0f172a\]/g, 'text-gray-900 dark:text-white');
content = content.replace(/text-\[\#475569\]/g, 'text-gray-600 dark:text-gray-400');
content = content.replace(/bg-\[\#f8fafc\]/g, 'bg-gray-50/50 dark:bg-gray-900/50');
content = content.replace(/border-\[\#e2e8f0\]/g, 'border-gray-200 dark:border-gray-700');
content = content.replace(/bg-white/g, 'bg-white dark:bg-gray-800');
content = content.replace(/bg-slate-100/g, 'bg-gray-100 dark:bg-gray-700');
content = content.replace(/text-\[\#64748b\]/g, 'text-gray-500 dark:text-gray-400');

// Divide and Border defaults
content = content.replace(/divide-y(?!\s+divide-)/g, 'divide-y divide-gray-50 dark:divide-gray-700/50');
content = content.replace(/border-b(?!\s+border-)/g, 'border-b border-gray-100 dark:border-gray-700');
content = content.replace(/border-t(?!\s+border-)/g, 'border-t border-gray-100 dark:border-gray-700');
content = content.replace(/border(?!\s+border-)/g, 'border border-gray-100 dark:border-gray-700');

fs.writeFileSync(path, content, 'utf8');
console.log('Done!');
