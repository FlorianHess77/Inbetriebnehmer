// Schreibt Prüfsummen in index.html (?v=…) und sw.js. Mit --check nur prüfen.
const fs = require('fs'), path = require('path'), { createHash } = require('crypto'), R = path.join(__dirname, '..') + path.sep;
const sum = b => createHash('sha256').update(b).digest('hex').slice(0, 12), read = f => fs.readFileSync(R + f);
const html0 = read('index.html') + '', sw0 = read('sw.js') + '';
const html = html0.replace(/((?:src|href)=")([\w-]+\.(?:js|css))(?:\?v=\w*)?"/g, (_, a, f) => `${a}${f}?v=${sum(read(f))}"`);
const files = ['style.css', ...fs.readdirSync(R).filter(f => f.endsWith('.js') && f !== 'sw.js'), 'manifest.webmanifest',
  ...['icons', 'fonts'].flatMap(d => fs.readdirSync(R + d).filter(f => /\.(png|woff2)$/.test(f)).map(f => d + '/' + f))];
const sums = { 'index.html': sum(html) }; for (const f of files) sums[f] = sum(read(f));
const sw = sw0.replace(/const SUMS = \{[^}]*\};/, () => 'const SUMS = ' + JSON.stringify(sums, null, 1) + ';');
if (process.argv.includes('--check')) { const ok = html === html0 && sw === sw0; console.log(ok ? 'Version stimmt' : 'Prüfsummen veraltet: node tests/version.js ausführen'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(R + 'index.html', html); fs.writeFileSync(R + 'sw.js', sw); console.log('Version', sums['index.html'], files.length + 1, 'Dateien');
