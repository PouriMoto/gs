// تست دودی داده‌ها: node scripts/check-data.mjs
import fs from 'node:fs'; import path from 'node:path';
import { social, trust, footerCols, pages } from '../src/lib/data.mjs';
import { sheetKeys } from '../src/lib/sheets.mjs';
import { brands } from '../src/lib/brands.mjs';
import { scenes } from '../src/lib/scenes.mjs';
import { pricing, checkout, mediaRaw, gameImages, games, stages, materials, LANGS, ui, nav, recipes, articles, topics, shopCats, affiliates, products, plans, hasPrint, printKeys } from '../src/lib/data.mjs';
const err = [], st = stages().map(s => s.id), mats = materials().map(m => m.id);
const icon = n => fs.existsSync(path.resolve('node_modules/lucide-static/icons', n + '.svg'));
const words = s => String(s).trim().split(/\s+/).length;
stages().forEach(s => icon(s.icon) || err.push(`stage ${s.id}: آیکن ناشناس ${s.icon}`));
const keys = LANGS.map(l => Object.keys(ui(l)).sort().join());
if (new Set(keys).size > 1) err.push('کلیدهای ui/fa.json و ui/en.json یکی نیستند');
for (const g of games()) {
  const e = m => err.push(`${g.id}: ${m}`);
  if (!st.includes(g.stage)) e(`stage نامعتبر ${g.stage}`);
  if (!['diverge', 'converge', 'neutral'].includes(g.mode)) e('mode نامعتبر');
  if (!icon(g.icon)) e(`آیکن ناشناس ${g.icon}`);
  (g.materials || []).forEach(m => mats.includes(m) || e(`لوازم ناشناس ${m}`));
  for (const l of LANGS) {
    const t = g.tx[l]; if (!t.title) e(`${l}: عنوان ندارد`);
    if (g.status !== 'ready') continue;
    const w = words(t.answer || ''); if (w < 30 || w > 70) e(`${l}: خلاصه ${w} کلمه است (۳۰ تا ۷۰)`);
    if (!t.steps?.length) e(`${l}: مرحله ندارد`);
    (t.steps || []).forEach((s, i) => { if (!icon(s.icon)) e(`${l} گام ${i + 1}: آیکن ناشناس ${s.icon}`); if (words(s.d) > 14) e(`${l} گام ${i + 1}: توضیح بیش از ۱۴ کلمه`); });
  }
}
// ── نشست ۳ و ۴ ──
for (const x of social()) { brands[x.id] || err.push(`social ${x.id}: آیکن ندارد`); if (x.enabled && !/^https?:\/\//.test(x.url)) err.push(`social ${x.id}: enabled بدون url`); }
for (const [k, v] of Object.entries(trust())) if (v.enabled && !v.html) err.push(`trust ${k}: enabled بدون html`);
for (const [k, v] of Object.entries(pages())) LANGS.forEach(l => (v[l]?.t && v[l]?.blocks?.length) || err.push(`page ${k}: ${l} ناقص`));
for (const c of footerCols()) for (const l of c.links) pages()[l.path.replace('/', '')] || fs.existsSync(path.resolve('src/pages/[lang]', l.path)) || err.push(`footer: ${l.path} صفحه ندارد`);
for (const g of games().filter(g => g.status === 'ready')) {
  for (const l of LANGS) JSON.stringify(g.tx[l], (k, v) => (v === null && err.push(`${g.id} ${l}: مقدار null (کاما/دونقطه داخل YAML بدون گیومه؟) ← ${k}`), v));
  if (!g.art || g.art.length !== g.tx.fa.steps.length || [...g.art, g.hero].some(n => !scenes[n])) err.push(`${g.id}: art/hero با گام‌ها یا صحنه‌ها نمی‌خواند`);
  for (const l of LANGS) { const t = g.tx[l]; for (const k of ['gets', 'when', 'prep', 'mistakes']) t[k]?.length || err.push(`${g.id} ${l}: ${k} خالی`); t.wrap && t.room?.inperson && t.room?.online || err.push(`${g.id} ${l}: wrap/room`); }
}
const ids = games().map(g => g.id), E = m => err.push(m), cats = shopCats().map(c => c.id), tp = topics().map(t => t.id);
for (const n of nav().filter(n => n.enabled)) if (!fs.existsSync(path.resolve('src/pages/[lang]', n.path))) E(`منو ${n.id}: صفحه ندارد`);
for (const g of games()) {
  if (g.sheet && !sheetKeys(g.sheet).length) E(`${g.id}: sheet.tpl نامعتبر`);
  (g.links || []).forEach(k => /^https?:\/\//.test(k.url) || E(`${g.id}: لینک نامعتبر`));
  if (g.source && !/^https?:\/\//.test(g.source)) E(`${g.id}: source نامعتبر`);
  if (hasPrint(g)) for (const l of LANGS) { const t = g.tx[l].print || {}; printKeys(g).filter(k => !['c', 'dir'].includes(k)).forEach(k => t[k] || E(`${g.id} ${l}: print.${k} خالی است`)); }
  for (const l of LANGS) { const n = g.tx[l].faq?.length || 0; (n < 4 || n > 6) && E(`${g.id} ${l}: تعداد faq باید ۴ تا ۶ باشد (الان ${n}) ← npm run faq`); }
}
for (const r of recipes()) {
  for (const l of LANGS) (r[l]?.title && r[l]?.summary) || E(`recipe ${r.id}: ${l} ناقص`);
  if (!st.includes(r.goal)) E(`recipe ${r.id}: goal نامعتبر`); icon(r.icon) || E(`recipe ${r.id}: آیکن`);
  r.steps.forEach(x => { ids.includes(x.game) || E(`recipe ${r.id}: بازی ناشناس ${x.game}`); x.min > 0 || E(`recipe ${r.id}: min`); });
}
for (const a of articles()) {
  if (!tp.includes(a.topic)) E(`article ${a.id}: topic`); icon(a.icon) || E(`article ${a.id}: آیکن`);
  (a.games || []).forEach(x => ids.includes(x) || E(`article ${a.id}: بازی ناشناس ${x}`));
  for (const l of LANGS) (a.tx[l]?.title && a.tx[l]?.summary && a.tx[l]?.body) || E(`article ${a.id}: ${l} ناقص`);
}
const aff = affiliates();
for (const p of products()) {
  const e = m => E(`product ${p.id}: ${m}`);
  cats.includes(p.cat) || e('cat'); icon(p.icon) || e('آیکن'); Number.isInteger(p.price) && p.price >= 0 || e('price'); Number.isInteger(p.stock) && p.stock >= 0 || e('stock');
  if (p.material && !mats.includes(p.material)) e('material'); if (p.game && !ids.includes(p.game)) e('game');
  if (!p.material && !p.game) e('material یا game لازم است');
  if (p.stock === 0 && !(p.aff && aff[p.aff.id])) e('stock=0 بدون افیلیت');
  LANGS.forEach(l => (p[l]?.t && p[l]?.d) || e(`${l} ناقص`));
}
for (const p of plans()) { icon(p.icon) || E(`plan ${p.id}: آیکن`); LANGS.forEach(l => p[l]?.f?.length || E(`plan ${p.id}: ${l} ناقص`)); }
// ── تصاویر: media.yaml هر بازی/مقاله ──
{ const chk = (kind, id, x, where) => { if (!x) return; if (!x.src) return err.push(`media ${kind}/${id} ${where}: src ندارد`);
    if (/^https?:\/\//.test(x.src)) { if (!/^https:/.test(x.src)) err.push(`media ${kind}/${id} ${where}: src باید https باشد`); if (!x.by || !/^https?:\/\//.test(x.by_url || '')) err.push(`media ${kind}/${id} ${where}: تصویر بیرونی بدون منبع (by/by_url)`); }
    else if (!fs.existsSync(`data/${kind}/${id}/media/${x.src.replace(/^\.?\//, '')}`)) err.push(`media ${kind}/${id} ${where}: فایل ${x.src} در پوشهٔ media نیست`); };
  for (const [kind, ids] of [['games', games().map(g => g.id)], ['articles', articles().map(a => a.id)]]) for (const id of ids) { const m = mediaRaw(kind, id); chk(kind, id, m.cover, 'cover'); (m.images || []).forEach((x, i) => chk(kind, id, x, `images[${i}]`)); (m.steps || []).forEach((x, i) => chk(kind, id, x, `steps[${i}]`)); } }
// ── نشست ۷: checkout.yaml ──
{ const c = checkout(), k = o => JSON.stringify(Object.keys(o).sort()), kk = (a, b, p = '') => Object.keys(a).forEach(x => (typeof a[x] === 'object' && b[x] && !Array.isArray(a[x])) ? kk(a[x], b[x], p + x + '.') : (x in b) || err.push(`checkout ${p}${x}: در en نیست`));
  kk(c.fa, c.en); kk(c.en, c.fa); const ids = c.shipping.map(x => x.id); if (new Set(ids).size !== ids.length || !ids.length) err.push('checkout: shipping نامعتبر'); c.shipping.forEach(x => LANGS.forEach(l => x[l]?.t || err.push(`checkout shipping ${x.id}: ${l}`)));
  if (!c.provinces?.length || !c.pay?.rial_factor) err.push('checkout: provinces/pay'); }
// ── صفحهٔ قیمت‌ها ──
{ const c = pricing(), ids = plans().map(p => p.id); LANGS.forEach(l => (c[l]?.lead && c[l]?.how?.length === 3) || err.push(`pricing ${l} ناقص`)); c.rows.forEach((r, i) => { LANGS.forEach(l => r[l] || err.push(`pricing rows[${i}] ${l}`)); ids.forEach(id => (id in r) || err.push(`pricing rows[${i}]: ${id} ندارد`)); }); c.faq.forEach((f, i) => LANGS.forEach(l => (f[l]?.q && f[l]?.a) || err.push(`pricing faq[${i}] ${l}`))); }
if (err.length) { console.error('✗\n' + err.join('\n')); process.exit(1); }
console.log(`✓ ${games().length} بازی (${games().filter(g => g.status === 'ready').length} آماده) · ${recipes().length} دستور · ${articles().length} مقاله · ${products().length} محصول · ${plans().length} پلن`);
