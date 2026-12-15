// تصاویر خودت را در پوشهٔ inbox/ بریز و بزن: npm run inbox
//   inbox/<id>.jpg          ← تصویر مرجع ۱ (کاور کارت) همان بازی      مثال: dot-voting.jpg
//   inbox/<id>-2.png        ← تصویر مرجع ۲ (گالری)                     مثال: dot-voting-2.png
//   inbox/<id>-cover.webp   ← کاور اختصاصی کارت
//   inbox/<id>-step3.webp   ← تصویر گام ۳ (جای صحنهٔ SVG)
// پسوندها: jpg jpeg png webp gif svg avif. فایل‌ها به data/games/<id>/media/ منتقل و media.yaml به‌روز می‌شود.
// npm run inbox -- --list  ← فهرست نام‌فایل ← لینک اصلی همهٔ تصاویر بیرونی در docs/IMG-DOWNLOAD.md
import fs from 'node:fs'; import path from 'node:path'; import YAML from 'yaml';
const G = 'data/games', IN = 'inbox', EXT = /\.(jpe?g|png|webp|gif|svg|avif)$/i, rd = f => fs.existsSync(f) ? YAML.parse(fs.readFileSync(f, 'utf8')) || {} : {};
const HDR = '# تصاویر این بازی (cover/images/steps)؛ فایل‌های محلی در پوشهٔ media/ کنار همین فایل‌اند. URL بیرونی ⇒ by و by_url اجباری.\n';
const ids = fs.readdirSync(G).filter(x => !x.startsWith('_') && fs.existsSync(path.join(G, x, 'game.yaml')));
if (process.argv.includes('--list')) { let o = '# فهرست دانلود: فایل را با نام «ستون اول» (پسوند دلخواه) در inbox/ بگذار\n\n';
  for (const id of ids) { const m = rd(path.join(G, id, 'media.yaml')); (m.images || []).forEach((im, i) => /^https?:/.test(im.src) && (o += `- ${id}${i ? '-' + (i + 1) : ''} ← ${im.src}\n`)); }
  fs.mkdirSync('docs', { recursive: true }); fs.writeFileSync('docs/IMG-DOWNLOAD.md', o); console.log('docs/IMG-DOWNLOAD.md ساخته شد (' + (o.match(/\n- /g) || []).length + ' مورد)'); process.exit(0); }
fs.mkdirSync(IN, { recursive: true }); const files = fs.readdirSync(IN).filter(f => EXT.test(f)); let ok = 0; const bad = [];
const byLen = [...ids].sort((a, b) => b.length - a.length); // شناسه‌های بلندتر اول (مثلاً five-whys قبل از five)
for (const f of files) {
  const base = f.replace(EXT, '').toLowerCase(), ex = path.extname(f).toLowerCase().slice(1).replace('jpeg', 'jpg'), id = byLen.find(i => base === i || base.startsWith(i + '-'));
  if (!id) { bad.push(f + ' ← بازی پیدا نشد'); continue; }
  const rest = base.slice(id.length + 1), mf = path.join(G, id, 'media.yaml'), m = rd(mf), dir = path.join(G, id, 'media'); let kind, n, name;
  if (rest === '') { kind = 'img'; n = 1; } else if (/^\d+$/.test(rest)) { kind = 'img'; n = +rest; } else if (rest === 'cover') kind = 'cover'; else if (/^step\d+$/.test(rest)) { kind = 'step'; n = +rest.slice(4); } else { bad.push(f + ' ← نام نامعتبر'); continue; }
  name = kind === 'cover' ? `cover.${ex}` : kind === 'step' ? `step${n}.${ex}` : `ref-${n}.${ex}`;
  fs.mkdirSync(dir, { recursive: true }); for (const o of fs.readdirSync(dir)) if (o.replace(EXT, '') === name.replace(EXT, '') && o !== name) fs.rmSync(path.join(dir, o));
  fs.copyFileSync(path.join(IN, f), path.join(dir, name)); fs.rmSync(path.join(IN, f));
  if (kind === 'cover') m.cover = { src: name, alt: m.cover?.alt };
  else if (kind === 'step') { m.steps ||= []; while (m.steps.length < n) m.steps.push(null); m.steps[n - 1] = { src: name, alt: m.steps[n - 1]?.alt }; }
  else { m.images ||= []; const old = m.images[n - 1]; if (old) { const { w, h, ...keep } = old; m.images[n - 1] = { ...keep, src: name }; } else { while (m.images.length < n - 1) m.images.push(null); m.images[n - 1] = { src: name }; } m.images = m.images.filter(Boolean); }
  for (const k of ['cover']) if (m[k] && !m[k].alt) delete m[k].alt; (m.steps || []).forEach(s => s && !s.alt && delete s.alt);
  fs.writeFileSync(mf, HDR + YAML.stringify(m, { lineWidth: 0 })); ok++; console.log(`✓ ${f} → ${id}/media/${name}`);
}
console.log(`\n${ok} فایل جایگذاری شد` + (files.length === 0 ? ` (پوشهٔ ${IN}/ خالی است)` : '') + (bad.length ? `\n⚠ ناموفق:\n  ` + bad.join('\n  ') : ''));
