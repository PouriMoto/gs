// npm run check:img            ← سالم/خراب‌بودن تصاویر بیرونی را می‌سنجد → docs/IMG-REPORT.md
// npm run check:img -- --fix   ← خراب‌ها را از media.yaml حذف می‌کند
// npm run check:img -- --download ← تصاویر سالم را در data/games/<id>/media/ref-N.* ذخیره و src را محلی می‌کند (منبع by/by_url می‌ماند)
// نکته: اگر سایت‌های بیرونی (i0.wp.com، فلیکر) در شبکهٔ تو فیلتر است، با VPN اجرا کن وگرنه همه «خراب» دیده می‌شوند.
import fs from 'node:fs'; import path from 'node:path'; import YAML from 'yaml';
const D = 'data/games', fix = process.argv.includes('--fix'), dl = process.argv.includes('--download'), CONC = 10, TMO = 10000;
const ext = ct => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' }[ct.split(';')[0].trim()]);
async function get(u) { const c = new AbortController(), t = setTimeout(() => c.abort(), TMO);
  try { const r = await fetch(u, { signal: c.signal, headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/*' } }); const ct = r.headers.get('content-type') || '';
    if (!r.ok || !ext(ct)) return null; return { ext: ext(ct), buf: dl ? Buffer.from(await r.arrayBuffer()) : null }; } catch { return null; } finally { clearTimeout(t); } }
const jobs = []; const files = {};
for (const id of fs.readdirSync(D).filter(x => !x.startsWith('_'))) { const f = path.join(D, id, 'media.yaml'); if (!fs.existsSync(f)) continue;
  const m = YAML.parse(fs.readFileSync(f, 'utf8')) || {}; files[id] = { f, m }; (m.images || []).forEach((im, i) => /^https?:/.test(im.src) && jobs.push({ id, i, im })); }
console.log(`${jobs.length} تصویر بیرونی برای بررسی (همزمان ${CONC}، مهلت ${TMO / 1000}ث)…`);
let done = 0, ok = 0, bad = []; const q = [...jobs];
await Promise.all(Array.from({ length: CONC }, async () => { while (q.length) { const j = q.shift(), r = await get(j.im.src); done++;
  if (r) { ok++; if (dl) { const name = `ref-${j.i + 1}.${r.ext}`, dir = path.join(D, j.id, 'media'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), r.buf); j.im.src = name; } } else { bad.push(j); j.bad = true; }
  if (done % 10 === 0 || done === jobs.length) process.stdout.write(`\r${done}/${jobs.length}  سالم ${ok} · خراب ${bad.length}   `); } }));
console.log('');
for (const { f, m } of Object.values(files)) { if (fix) m.images = (m.images || []).filter((_, i) => !bad.some(b => b.im === m.images[i])); if (fix || dl) fs.writeFileSync(f, '# تصاویر این بازی؛ منبع هر تصویر زیرش نمایش داده می‌شود.\n' + YAML.stringify(m, { lineWidth: 0 })); }
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/IMG-REPORT.md', `# گزارش تصاویر\nسالم: ${ok} · خراب: ${bad.length}\n\n` + bad.map(b => `- ${b.id}: ${b.im.src}`).join('\n'));
console.log(`سالم ${ok} · خراب ${bad.length} → docs/IMG-REPORT.md` + (ok === 0 && jobs.length ? '\n⚠ هیچ تصویری باز نشد؛ احتمالاً اینترنت/فیلتر است. VPN را روشن کن و دوباره اجرا کن.' : ''));
