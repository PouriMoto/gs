// npm run rank [-- views.csv]  ← docs/REVIEW-PLAN.md را می‌سازد (اولویت بازنگری: بازدید بالقوهٔ بیشتر ← کمتر)
// بدون داده بازدید واقعی: امتیاز تقریبی از DB. با CSV (ستون‌ها: id,views — خروجی Umami/Plausible) امتیاز واقعی جایگزین می‌شود.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import YAML from 'yaml';
import { games, gameImages, hasPrint } from '../src/lib/data.mjs';
const db = new DatabaseSync('data/_raw/gs.db'), boost = new Set((YAML.parse(fs.readFileSync('data/review-boost.yaml', 'utf8')).known) || []);
const csv = process.argv[2] && fs.existsSync(process.argv[2]) ? Object.fromEntries(fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map(l => l.split(',')).map(([i, v]) => [i.trim(), +v])) : null;
const rows = [];
for (const g of games().filter(g => g.status === 'ready')) {
  const slug = g.source.replace(/\/$/, '').split('/').pop(), p = db.prepare('select id,url,words from posts where slug=? or url like ?').get(slug, '%/' + slug + '/');
  const inl = db.prepare("select count(distinct post_id) c from links where kind='int' and url like ? and post_id<>?").get('%/' + slug + '%', p.id).c;
  const core = db.prepare("select count(*) c from cats where post_id=? and slug='core-games'").get(p.id).c;
  const ext = db.prepare("select count(*) c from links where post_id=? and kind='ext'").get(p.id).c;
  const nimg = db.prepare('select count(*) c from images where post_id=?').get(p.id).c;
  const wide = (g.people[1] >= 12 ? 5 : 0) + (g.formats.length > 1 ? 5 : 0) + (g.minutes[1] <= 30 ? 5 : 0); // کاربرد گسترده‌تر ← مخاطب بیشتر
  const known = boost.has(g.id) || boost.has(slug) ? 30 : 0;
  const est = inl * 4 + core * 25 + Math.min(ext, 20) * 1.5 + Math.min(p.words / 100, 15) + Math.min(nimg, 5) * 2 + wide + known;
  const score = csv ? (csv[g.id] ?? 0) : est;
  rows.push({ id: g.id, t: g.tx.fa.title, stage: g.stage, score: Math.round(score), why: `ورودی ${inl}·هسته ${core}·منبع ${ext}·کلمه ${p.words}·${known ? 'شناخته ' : ''}${gameImages(g.id).length ? '🖼' : '—'}${hasPrint(g) ? '·کاربرگ' : ''}` });
}
rows.sort((a, b) => b.score - a.score);
const N = rows.length, tier = i => i < 25 ? 'A' : i < 70 ? 'B' : 'C', B = 10;
let md = `# برنامهٔ بازنگری بازی‌ها (اولویت: بازدید بالقوهٔ بیشتر ← کمتر)\n\nمنبع امتیاز: ${csv ? 'بازدید واقعی (CSV)' : 'تخمین از دیتابیس خزنده (لینک ورودی، دستهٔ هسته، تعداد منبع، حجم متن، تصویر، گستردگی کاربرد، فهرست «شناخته‌شده»)'}. برای امتیاز واقعی: Umami/Plausible را روشن کن، بعد \`npm run rank -- views.csv\` (ستون‌ها id,views).\n\n## چک‌لیست هر بازی (≈ ۱۵ دقیقه)\n1. متن fa را بلند بخوان؛ اشتباه/ترجمهٔ سفت را درست کن (en فقط اگر خطا دارد).\n2. صحنهٔ \`art\` با گام‌ها بخواند (تکراری نباشد) یا تصویر واقعی گام را بگذار.\n3. تصاویر واقعی و ذکر منبع زیرشان درست باشد (\`data/images.yaml\`؛ خراب = حذف سطر).\n4. کاربرگ را یک‌بار واقعاً چاپ بگیر (A4).\n5. محصول A1: قیمت/موجودی واقعی.\n6. ویدیو (آپارات) اگر ضبط کردی.\n\n## دسته‌ها\n- **A (۲۵ بازی اول)**: اول بازنگری شوند؛ بیشترین ورودی‌ها از جستجو/لینک.\n- **B (۴۵ بعدی)**: بعد از A.\n- **C (باقی)**: آخر؛ اغلب کانواس‌هایی که فقط هدف منبع را داشتیم → بازنویسی واقعی لازم است ولی بازدید بالقوه کمتر.\n\n`;
for (let s = 0; s * B < N; s++) { const sl = rows.slice(s * B, s * B + B); md += `## دستهٔ ${s + 1} (${tier(s * B)}${tier(s * B) !== tier(Math.min(N - 1, s * B + B - 1)) ? '/' + tier(Math.min(N - 1, s * B + B - 1)) : ''})\n| # | بازی | id | امتیاز | نشانه‌ها |\n|---|---|---|---|---|\n` + sl.map((r, i) => `| ${s * B + i + 1} | ${r.t} | \`${r.id}\` | ${r.score} | ${r.why} |`).join('\n') + '\n\n'; }
fs.writeFileSync('docs/REVIEW-PLAN.md', md); console.log('docs/REVIEW-PLAN.md · ', rows.slice(0, 8).map(r => r.id + ':' + r.score).join(' '));
