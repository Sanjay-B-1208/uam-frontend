const fs = require('fs');

let path = 'd:\\UAM frontend\\packages\\uam_departments\\src\\components\\DepartmentsView.jsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Add isAdmin
content = content.replace(
  /const \{ user: currentUser \} = useAuth\(\);/,
  "const { user: currentUser } = useAuth();\n  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';"
);

// 2. Hide "Add Department" button
content = content.replace(
  /<button onClick=\{\(e\) => openDrawer\(e, 'ADD'\)\} className="px-5 py-2.5 bg-\[#3b82f6\]/g,
  "{isAdmin && <button onClick={(e) => openDrawer(e, 'ADD')} className=\"px-5 py-2.5 bg-[#3b82f6]"
);
content = content.replace(
  />\s*<Plus size=\{18\} \/> Add Department\s*<\/button>/g,
  "> <Plus size={18} /> Add Department </button>}"
);

// 3. Hide Checkbox column header (th)
const chkHeader = /<th className="py-4 px-6 w-12 text-center">\s*<input type="checkbox"[\s\S]*?\/>\s*<\/th>/g;
content = content.replace(chkHeader, (match) => `{isAdmin && ${match}}`);

// 4. Hide Checkbox column row (td)
const chkRow = /<td className="py-4 px-6 text-center" onClick=\{\(e\) => e\.stopPropagation\(\)\}>\s*<input \s*type="checkbox"[\s\S]*?\/>\s*<\/td>/g;
content = content.replace(chkRow, (match) => `{isAdmin && ${match}}`);

// 5. Hide Edit and Delete buttons in the row Actions
const editDeleteRegex = /<button \s*onClick=\{\(e\) => openDrawer\(e, 'EDIT', row\)\}[\s\S]*?<\/button>\s*<div title=\{!canDelete \? "Cannot delete: Reassign all users and profiles first\." : "Delete Department"\}>\s*<button \s*onClick=\{\(e\) => canDelete && openPanel\(e, 'DELETE', row\)\}[\s\S]*?<\/button>\s*<\/div>/g;
content = content.replace(editDeleteRegex, (match) => `{isAdmin && (<>\n${match}\n</>)}`);

// 6. Hide Drawer Edit action buttons
content = content.replace(
  /<button onClick=\{\(\) => setDrawer\(\{ \.\.\.drawer, mode: 'EDIT' \}\)\} className="px-6 py-2.5 border rounded-full text-sm font-semibold transition-all/g,
  "{isAdmin && <button onClick={() => setDrawer({ ...drawer, mode: 'EDIT' })} className=\"px-6 py-2.5 border rounded-full text-sm font-semibold transition-all"
);
content = content.replace(
  /hover:bg-gray-50 dark:hover:bg-gray-700">\s*Edit Details\s*<\/button>/g,
  "hover:bg-gray-50 dark:hover:bg-gray-700\">\n                        Edit Details\n                      </button>}"
);

// Also delete button in the drawer?
content = content.replace(
  /<button onClick=\{\(e\) => canDelete && openPanel\(e, 'DELETE', drawer\.dept\)\} disabled=\{!canDelete\}/g,
  "{isAdmin && <button onClick={(e) => canDelete && openPanel(e, 'DELETE', drawer.dept)} disabled={!canDelete}"
);
content = content.replace(
  /hover:bg-red-50 dark:hover:bg-red-900\/20">\s*Delete\s*<\/button>/g,
  "hover:bg-red-50 dark:hover:bg-red-900/20\">\n                        Delete\n                      </button>}"
);


fs.writeFileSync(path, content, 'utf8');
console.log('Fixed DepartmentsView!');
