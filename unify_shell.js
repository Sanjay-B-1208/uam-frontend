const fs = require('fs');
const path = 'd:\\UAM frontend\\packages\\uam_host\\src\\App.jsx';
let content = fs.readFileSync(path, 'utf8');

// Replacements for consistency with standard Tailwind grays used in inner components
content = content.replace(/dark:bg-\[\#0f1117\]/g, 'dark:bg-gray-900');
content = content.replace(/dark:bg-\[\#1a1d23\]/g, 'dark:bg-gray-800');
content = content.replace(/dark:bg-\[\#1e2128\]/g, 'dark:bg-gray-800');
content = content.replace(/dark:border-\[\#2d3139\]/g, 'dark:border-gray-700');
content = content.replace(/dark:hover:bg-\[\#2d3139\]/g, 'dark:hover:bg-gray-700');

fs.writeFileSync(path, content, 'utf8');
console.log('App.jsx unified with standard Tailwind grays!');
