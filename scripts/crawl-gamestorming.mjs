// خزنده کامل از WordPress REST API ← data/_raw/{posts.jsonl, categories.json, report.txt}
// تست سریع:  npm run crawl -- --limit 3      کامل:  npm run crawl      بدون شبکه:  npm run crawl -- --selftest
// فقط لینک تصاویر ذخیره می‌شود (دانلود نمی‌کند). اگر REST بسته بود: node scripts/crawl-html.mjs
import fs from 'node:fs'; import * as cheerio from 'cheerio';
const ROOT = 'https://gamestorming.com', OUT = 'data/_raw', H = 'gamestorming.com';
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : (process.argv[i + 1] ?? true); };
const LIMIT = +arg('limit') || Infinity, sleep = ms => new Promise(r => setTimeout(r, ms));
const IMG = /\.(png|jpe?g|gif|webp|svg)(\?|$)/i, clean = u => (u ? u.split('?')[0] : u);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

export function parse(html) {
  const $ = cheerio.load(`<div id="r">${html}</div>`), r = $('#r'), images = [], seen = new Set();
  const addImg = (src, alt = '', w = null, h = null) => { src = clean(src); if (!src || seen.has(src)) return; seen.add(src); images.push({ src, alt, w, h }); };
  r.find('img').each((_, e) => { const el = $(e); addImg(el.attr('data-orig-file') || el.attr('src'), el.attr('alt') || '', +el.attr('width') || null, +el.attr('height') || null); });
  const ext = [], int = [], seenL = new Set();
  r.find('a[href]').each((_, e) => {
    const el = $(e), u = el.attr('href'); if (!u || /^(mailto:|tel:|#)/.test(u)) return;
    if (IMG.test(u)) return addImg(u, el.find('img').attr('alt') || '');
    if (seenL.has(u)) return; seenL.add(u);
    (host(u) === H ? int : ext).push({ url: u, text: el.text().replace(/\s+/g, ' ').trim() });
  });
  const embeds = r.find('iframe[src]').map((_, e) => $(e).attr('src')).get();
  const blocks = r.find('p,li,h1,h2,h3,h4,h5,h6,blockquote').map((_, e) => $(e).text().replace(/\s+/g, ' ').trim()).get().filter(Boolean);
  return { text: blocks.join('\n') || r.text().replace(/\s+/g, ' ').trim(), images, links_ext: ext, links_int: int, embeds };
}

async function get(u) {
  for (let i = 0; i < 3; i++) {
    try { await sleep(800); const r = await fetch(u, { headers: { 'User-Agent': 'gs-fa-research/0.1' } }); if (r.ok || [400, 401, 403, 404].includes(r.status)) return r; } catch {}
    await sleep(2000 * (i + 1));
  }
  throw new Error('network: ' + u);
}
async function all(kind, limit = Infinity, extra = '') {
  const out = [];
  for (let p = 1; ; p++) {
    const r = await get(`${ROOT}/wp-json/wp/v2/${kind}?per_page=100&page=${p}${extra}`);
    if (!r.ok) { if (p === 1) return null; break; }
    out.push(...await r.json()); if (p >= (+r.headers.get('x-wp-totalpages') || 1) || out.length >= limit) break;
  }
  return out.slice(0, limit);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const cats = await all('categories', Infinity, '&_fields=id,slug,name,count');
  if (!cats) { console.error('✗ REST API در دسترس نیست (403/404). از scripts/crawl-html.mjs استفاده کنید.'); process.exit(1); }
  const cm = Object.fromEntries(cats.map(c => [c.id, c.slug]));
  fs.writeFileSync(`${OUT}/categories.json`, JSON.stringify(cats, null, 1));
  const rows = [];
  for (const kind of ['posts', 'pages']) {
    const list = await all(kind, LIMIT, '&_embed=wp:featuredmedia&_fields=id,slug,link,title,date,modified,categories,content,_links,_embedded') || [];
    for (const p of list) {
      const x = parse(p.content?.rendered || ''), fm = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
      rows.push({ type: kind, id: p.id, slug: p.slug, url: p.link, title: (p.title?.rendered || '').replace(/<[^>]+>/g, ''), date: p.date, modified: p.modified,
        cats: (p.categories || []).map(i => cm[i] || i), featured: clean(fm) || null, ...x, html: p.content?.rendered || '' });
    }
    console.log(`✓ ${kind}: ${list.length}`);
  }
  fs.writeFileSync(`${OUT}/posts.jsonl`, rows.map(r => JSON.stringify(r)).join('\n'));
  const hosts = {}; rows.forEach(r => r.links_ext.forEach(l => { const h = host(l.url); hosts[h] = (hosts[h] || 0) + 1; }));
  const rep = [`صفحه‌ها: ${rows.length}`, `دارای تصویر: ${rows.filter(r => r.images.length).length} (مجموع ${rows.reduce((a, r) => a + r.images.length, 0)} لینک)`,
    `دارای لینک بیرونی: ${rows.filter(r => r.links_ext.length).length}`, `دارای embed: ${rows.filter(r => r.embeds.length).length}`,
    `دسته‌ها: ${cats.map(c => `${c.slug}(${c.count})`).join(' ')}`, `برترین میزبان‌های بیرونی: ${Object.entries(hosts).sort((a, b) => b[1] - a[1]).slice(0, 12).map(e => e.join(':')).join(' ')}`].join('\n');
  fs.writeFileSync(`${OUT}/report.txt`, rep); console.log('\n' + rep);
}

if (process.argv.includes('--selftest')) {
  const o = parse('<p>Hi <a href="https://gamestorming.com/x/">x</a> <a href="https://miro.com/t/">Miro</a></p><a href="https://i0.wp.com/a/b.png?ssl=1"><img src="https://i0.wp.com/a/b-300.png?resize=3" data-orig-file="https://i0.wp.com/a/b.png?ssl=1" alt="A" width="300"></a><iframe src="https://youtube.com/embed/1"></iframe><li>one</li>');
  const ok = o.images.length === 1 && o.links_ext.length === 1 && o.links_int.length === 1 && o.embeds.length === 1 && o.text.includes('one');
  console.log(ok ? '✓ selftest' : '✗ selftest ' + JSON.stringify(o)); process.exit(ok ? 0 : 1);
} else main().catch(e => { console.error('✗', e.message); process.exit(1); });
