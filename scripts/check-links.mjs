// بعد از build: همه لینک‌های داخلی dist باید فایل داشته باشند.  node scripts/check-links.mjs
import fs from 'node:fs'; import path from 'node:path';
const D = 'dist', base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/'), bad = new Set(); let n = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(D).filter(f => f.endsWith('.html'))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
    let u = m[1]; if (/^(https?:|mailto:|data:|\/\/)/.test(u) || !u.startsWith(base)) continue; n++;
    const r = path.join(D, u.slice(base.length)); if (!(fs.existsSync(r) && (fs.statSync(r).isFile() || fs.existsSync(path.join(r, 'index.html'))))) bad.add(`${path.relative(D, f)} → ${u}`);
  }
}
if (bad.size) { console.error('✗ لینک مرده:\n' + [...bad].join('\n')); process.exit(1); }
console.log(`✓ ${n} لینک داخلی سالم`);
