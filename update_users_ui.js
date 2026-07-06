const fs = require('fs');

let path = 'd:\\UAM frontend\\packages\\uam_users\\src\\components\\UsersView.jsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Add isAdmin
content = content.replace(
  /const { user: currentUser } = useAuth\(\);/,
  "const { user: currentUser } = useAuth();\n  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';"
);

// 2. Hide "Add User" button
content = content.replace(
  /<button onClick=\{\(\) => openPanel\('ADD'\)\} className="px-5 py-2.5 bg-\[#3b82f6\]/g,
  "{isAdmin && <button onClick={() => openPanel('ADD')} className=\"px-5 py-2.5 bg-[#3b82f6]"
);
content = content.replace(
  />\s*<UserPlus size=\{18\} \/> Add User\s*<\/button>/g,
  "> <UserPlus size={18} /> Add User </button>}"
);

// 3. Hide Checkbox column header (th)
content = content.replace(
  /<th className="py-4 px-4 w-12 text-center">\s*<input type="checkbox" onChange=\{handleSelectAll\}.*?\/>\s*<\/th>/g,
  "{isAdmin && <th className=\"py-4 px-4 w-12 text-center\"><input type=\"checkbox\" onChange={handleSelectAll} checked={sortedUsers.length > 0 && selectedRows.length === sortedUsers.length} className=\"rounded-sm cursor-pointer w-4 h-4 transition-all border-gray-300 dark:border-gray-600 text-[#3b82f6] focus:ring-[#3b82f6] bg-white dark:bg-gray-700\"/></th>}"
);

// 4. Hide Checkbox column row (td)
content = content.replace(
  /<td className="py-4 px-4 text-center" onClick=\{\(e\) => e\.stopPropagation\(\)\}>\s*\{!isSuperAdmin && \(\s*<input type="checkbox"/g,
  "{isAdmin && <td className=\"py-4 px-4 text-center\" onClick={(e) => e.stopPropagation()}>\n                      {!isSuperAdmin && (\n                        <input type=\"checkbox\""
);
content = content.replace(
  /bg-white dark:bg-gray-700"\/>\s*\)\}\s*<\/td>/g,
  "bg-white dark:bg-gray-700\"/>\n                      )}\n                    </td>}"
);

// 6. Hide Drawer Action buttons
content = content.replace(
  /\{getUserStatus\(drawer\.user\) === 'Active' && \(/g,
  "{isAdmin && getUserStatus(drawer.user) === 'Active' && ("
);
content = content.replace(
  /\{getUserStatus\(drawer\.user\) === 'Pending Approval' && \(currentUser\?\.role === 'SUPER_ADMIN' \|\| currentUser\?\.role === 'ADMIN'\) && \(/g,
  "{isAdmin && getUserStatus(drawer.user) === 'Pending Approval' && ("
);

// 7. Hide Actions column
content = content.replace(
  /<th className="py-4 px-4 text-right">Actions<\/th>/g,
  "{isAdmin && <th className=\"py-4 px-4 text-right\">Actions</th>}"
);

const rowActionsRegex = /<td className="py-4 px-4 text-right relative">[\s\S]*?<\/td>/g;
content = content.replace(rowActionsRegex, (match) => {
  return `{isAdmin && ${match}}`;
});

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed UsersView!');
