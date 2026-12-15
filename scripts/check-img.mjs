// npm run check:img [-- --fix]  ← بررسی زنده‌بودن تصاویر بیرونی (روی سیستم خودت اجرا کن)
import fs from 'node:fs'; import path from 'node:path'; import YAML from 'yaml';
const D = 'data/games', fix = process.argv.includes('--fix'), bad = [], ok = [];
const test = async u => { for (const m of ['HEAD', 'GET']) { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  const r = await fetch(u, { method: m, signal: c.signal, headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/*' } }); clearTimeout(t);
  if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) return true; } catch {} } return false; };
for (const id of fs.readdirSync(D)) { const f = path.join(D, id, 'media.yaml'); if (!fs.existsSync(f)) continue;
  const m = YAML.parse(fs.readFileSync(f, 'utf8')); if (!m?.images?.length) continue; const keep = [];
  for (const im of m.images) { if (!/^https?:/.test(im.src)) { keep.push(im); continue; }
    if (await test(im.src)) { ok.push(im.src); keep.push(im); } else bad.push({ id, src: im.src }); }
  if (fix && keep.length !== m.images.length) fs.writeFileSync(f, '# تصاویر این بازی؛ منبع هر تصویر زیرش نمایش داده می‌شود.\n' + YAML.stringify({ ...m, images: keep }, { lineWidth: 0 })); }
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/IMG-REPORT.md', `# گزارش تصاویر\nسالم: ${ok.length} · خراب: ${bad.length}\n\n` + bad.map(b => `- ${b.id}: ${b.src}`).join('\n'));
console.log(`ok ${ok.length} · bad ${bad.length} → docs/IMG-REPORT.md` + (fix ? ' (خرابها حذف شدند)' : ' (برای حذف خودکار: -- --fix)'));
