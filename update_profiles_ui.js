const fs = require('fs');

let path = 'd:\\UAM frontend\\packages\\uam_profiles\\src\\components\\ProfilesView.jsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Add isAdmin
content = content.replace(
  /const \{ user: currentUser \} = useAuth\(\);/,
  "const { user: currentUser } = useAuth();\n  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';"
);

// 2. Hide "Add Profile" button
content = content.replace(
  /<button onClick=\{\(\) => openPanel\('ADD'\)\} className="px-5 py-2.5 bg-\[#3b82f6\]/g,
  "{isAdmin && <button onClick={() => openPanel('ADD')} className=\"px-5 py-2.5 bg-[#3b82f6]"
);
content = content.replace(
  />\s*<Plus size=\{18\} \/> Add Profile\s*<\/button>/g,
  "> <Plus size={18} /> Add Profile </button>}"
);

// 3. Hide Checkbox column header (th)
const chkHeader = /<th className="py-4 px-6 w-12 text-center border-r border-gray-100 dark:border-gray-700">\s*<input type="checkbox".*?\/>\s*<\/th>/g;
content = content.replace(chkHeader, (match) => `{isAdmin && ${match}}`);

// 4. Hide Checkbox column row (td)
const chkRow = /<td className=\{`py-4 px-6 text-center border-r border-gray-100 dark:border-gray-700 transition-colors \$\{isChecked \? 'bg-red-50\/20 dark:bg-red-900\/10' : ''\}`\} onClick=\{\(e\) => e\.stopPropagation\(\)\}>\s*<div className="relative flex items-center justify-center">\s*<input type="checkbox"[\s\S]*?<\/div>\s*<\/td>/g;
content = content.replace(chkRow, (match) => `{isAdmin && ${match}}`);

// 5. Hide Edit and Clone buttons in the row Actions
const editCloneRegex = /<button \s*onClick=\{\(\) => !isGodMode && openPanel\('EDIT', row\)\}[\s\S]*?<\/button>\s*<button \s*onClick=\{\(\) => !isGodMode && openPanel\('CLONE', row\)\}[\s\S]*?<\/button>/g;
content = content.replace(editCloneRegex, (match) => `{isAdmin && (<>\n${match}\n</>)}`);

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed ProfilesView!');
