// تنها نقطه خواندن داده. همه چیز قابل‌تغییر در data/ است.
import fs from 'node:fs'; import path from 'node:path'; import yaml from 'yaml'; import { marked } from 'marked';
import { sheetSvg, watermark } from './sheets.mjs';
const R = path.resolve('data');
const y = f => yaml.parse(fs.readFileSync(path.join(R, f), 'utf8'));
export const LANGS = ['fa', 'en'];
export const MODE = process.env.PUBLIC_MODE || 'demo'; // demo | full
export const SITE_URL = process.env.SITE_URL || 'http://localhost:4321';
export const BASE = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
export const href = p => BASE + String(p).replace(/^\//, '');
export const L = (o, l) => (o && (o[l] ?? o.fa)) ?? '';
export const site = () => y('site.yaml');
export const stages = () => y('stages.yaml');
export const glossary = () => y('glossary.yaml');
export const materials = () => y('materials.yaml');
export const nav = () => y('nav.yaml');
export const ui = l => JSON.parse(fs.readFileSync(path.join(R, `ui/${l}.json`), 'utf8'));
let _g;
export function games() {
  if (_g) return _g;
  const d = path.join(R, 'games');
  return (_g = fs.readdirSync(d, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('_'))
    .map(e => {
      const p = `games/${e.name}/`, o = { ...y(p + 'game.yaml'), id: e.name, tx: {} };
      for (const l of LANGS) o.tx[l] = fs.existsSync(path.join(R, p + l + '.yaml')) ? y(p + l + '.yaml') : { title: e.name };
      // sheet.yaml (کاربرگ) و faq.yaml (سؤال‌های رایج) اگر باشند، بر بلوک‌های داخل fa/en.yaml برتری دارند
      if (fs.existsSync(path.join(R, p + 'sheet.yaml'))) { const s = y(p + 'sheet.yaml'); o.sheet = { tpl: s.tpl, ...(s.n ? { n: s.n } : {}) }; for (const l of LANGS) o.tx[l].print = s[l] || {}; }
      if (fs.existsSync(path.join(R, p + 'faq.yaml'))) { const q = y(p + 'faq.yaml'); for (const l of LANGS) if (q[l]) o.tx[l].faq = q[l]; }
      return o;
    }).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)));
}
// ── تصاویر: هر بازی/مقاله یک media.yaml در پوشهٔ خودش دارد (cover، images، steps) ──
export const mediaRaw = (kind, id) => { const f = `${kind}/${id}/media.yaml`; return fs.existsSync(path.join(R, f)) ? y(f) || {} : {}; };
export function media(kind, id) {
  const m = mediaRaw(kind, id), n = x => x && x.src ? { ...x, src: /^https?:\/\//.test(x.src) ? x.src : href(`m/${kind}/${id}/${String(x.src).replace(/^\.?\//, '')}`) } : null;
  const images = (m.images || []).map(n).filter(Boolean), cover = n(m.cover) || images[0] || null;
  return { cover, images: m.cover ? images : images.slice(1), steps: (m.steps || []).map(n) };
}
export const gameImages = id => { const m = media('games', id); return m.cover ? [m.cover, ...m.images] : []; };
export const ready = () => games().filter(g => g.status === 'ready');
export const related = g => ({
  prev: games().filter(x => x.id !== g.id && x.outputs?.some(o => g.inputs?.includes(o))),
  next: games().filter(x => x.id !== g.id && x.inputs?.some(i => g.outputs?.includes(i))),
});
export function gameMd(g, l) {
  const t = g.tx[l];
  return [`## ${t.title}`, t.answer, '', ...(t.steps || []).map((s, i) => `${i + 1}. ${s.t}: ${s.d}`), '',
    ...(t.faq || []).flatMap(f => [`**${f.q}**`, f.a])].join('\n');
}

// ── نشست ۳: دستور جلسه، مقالات، فروشگاه، قیمت‌ها ──
const dirs = p => fs.existsSync(path.join(R, p)) ? fs.readdirSync(path.join(R, p), { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('_')).map(e => e.name) : [];
const files = (p, ext) => fs.readdirSync(path.join(R, p)).filter(f => f.endsWith(ext) && !f.startsWith('_'));
export const recipes = () => files('recipes', '.yaml').map(f => ({ ...y('recipes/' + f), id: f.replace('.yaml', '') })).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
export const recipeMin = r => r.steps.reduce((a, s) => a + s.min, 0);
export const topics = () => y('articles/topics.yaml');
const fm = f => { const m = fs.readFileSync(path.join(R, f), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/); return { ...yaml.parse(m[1]), body: m[2] }; };
export const articles = () => dirs('articles').map(id => {
  const o = { ...y(`articles/${id}/article.yaml`), id, tx: {} };
  for (const l of LANGS) { const e = ['mdx', 'md'].find(x => fs.existsSync(path.join(R, `articles/${id}/${l}.${x}`))); o.tx[l] = e ? { ...fm(`articles/${id}/${l}.${e}`), ext: e } : null; }
  return o;
}).sort((a, b) => b.date.localeCompare(a.date));
export const md = t => marked.parse(t);
export const shopCats = () => y('shop/categories.yaml');
export const affiliates = () => y('shop/affiliates.yaml');
export const products = () => y('shop/products.yaml');
export const productGames = p => games().filter(g => p.game === g.id || (p.material && g.materials?.includes(p.material))).map(g => g.id);
export const productsFor = g => products().filter(p => productGames(p).includes(g.id));
export const affUrl = (p, l) => { const a = affiliates()[p.aff?.id]; return a ? a.url.replace('{q}', encodeURIComponent(p.aff.q)) : null; };
export const money = (n, l) => n === 0 ? ui(l).free : new Intl.NumberFormat(l === 'fa' ? 'fa-IR' : 'en-US').format(n) + ' ' + L(site().currency, l);
export const plans = () => y('plans.yaml');
export const pricing = () => y('pricing.yaml');
export const hasPrint = g => !!g.sheet || fs.existsSync(path.join(R, `games/${g.id}/print.svg`));
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const printSrc = g => fs.existsSync(path.join(R, `games/${g.id}/print.svg`)) ? fs.readFileSync(path.join(R, `games/${g.id}/print.svg`), 'utf8') : sheetSvg(g.sheet);
export const printKeys = g => [...printSrc(g).matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]);
export function printSvg(g, l, wm = false) {
  const c = stages().find(x => x.id === g.stage).c, t = g.tx[l].print || {};
  const w = wm && site().print_watermark ? watermark(site().print_watermark) : '';
  return printSrc(g).replace('</svg>', w + '</svg>').replace(/\{\{(\w+)\}\}/g, (_, k) => k === 'c' ? c : k === 'dir' ? (l === 'fa' ? 'rtl' : 'ltr') : esc(t[k] ?? ''));
}
export const checkout = () => y('checkout.yaml');
export const API = MODE === 'full' ? (site().backend?.base ?? '') : null;
export const home = () => y('home.yaml');
export const social = () => y('social.yaml');
export const trust = () => y('trust.yaml');
export const footerCols = () => y('footer.yaml');
export const pages = () => y('pages.yaml');
export const mdToc = html => { let i = 0; const toc = []; const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, n, tx) => { const id = `h-${++i}`; toc.push({ depth: +n, slug: id, text: tx.replace(/<[^>]+>/g, '') }); return `<h${n} id="${id}">${tx}</h${n}>`; }); return { html: out, toc }; };
