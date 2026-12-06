// Bundles index.html + css + js into ONE file: dist/OperationLastStand.html
// Usage:  node build.js
const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');
h = h.replace(/<link rel="stylesheet" href="(.*?)">/g, (m, f) => '<style>\n' + fs.readFileSync(f, 'utf8') + '</style>');
h = h.replace(/<script src="((?:js|shared)\/.*?)"><\/script>/g, (m, f) => '<script>\n' + fs.readFileSync(f, 'utf8') + '\n</script>');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/OperationLastStand.html', h);
console.log('built dist/OperationLastStand.html', h.length, 'bytes');
