const fs = require('fs');

const path = 'd:\\UAM frontend\\packages\\uam_users\\src\\components\\UsersView.jsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Remove the Ref Code column header
content = content.replace(
  /<SortHeader label="User Ref Code" sortKey="refCode" \/>\s*/g,
  ''
);

// 2. Remove the Ref Code td and modify the Name td
// Old:
// <td className="py-4 px-4 font-medium text-gray-900 dark:text-gray-100">
//   {row.refCode || row.id}
//   {isSuperAdmin && <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-[10px] font-bold tracking-widest uppercase">Admin</span>}
// </td>
// <td className="py-4 px-4 font-medium text-gray-800 dark:text-gray-100">{row.fullName || row.name || '-'}</td>
const oldCellRegex = /<td className="py-4 px-4 font-medium text-gray-900 dark:text-gray-100">[\s\S]*?<\/td>\s*<td className="py-4 px-4 font-medium text-gray-800 dark:text-gray-100">\{row\.fullName \|\| row\.name \|\| '-'\}<\/td>/g;

const newCell = `<td className="py-4 px-4">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900 dark:text-white">{row.fullName || row.name || '-'}</span>
                        {isSuperAdmin && <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-[10px] font-bold tracking-widest uppercase">Admin</span>}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono">{row.refCode || row.id}</div>
                    </td>`;

content = content.replace(oldCellRegex, newCell);

// 3. Fix Auth Method badge colors (slate -> gray)
content = content.replace(
  /'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'/g,
  "'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700'"
);

// 4. Fix Ref Code text color in drawer
content = content.replace(
  /<p className="text-xs text-gray-400 mt-1 font-mono tracking-wider">ID: \{drawer\.user\.refCode/g,
  '<p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono tracking-wider">ID: {drawer.user.refCode'
);

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed UsersView!');
