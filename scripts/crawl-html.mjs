// خزنده مرجع: خروجی خام در data/_raw/ (gitignore). فقط برای مطالعه؛ متن را بازنویسی کنید و مجوز بگیرید.
// اجرا: npm i cheerio (در devDependencies هست) سپس npm run crawl
import fs from 'node:fs'; import * as cheerio from 'cheerio';
const ROOT = 'https://gamestorming.com', sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async u => { await sleep(1500); const r = await fetch(u, { headers: { 'User-Agent': 'gs-fa-research/0.1 (contact: owner)' } }); if (!r.ok) throw new Error(u + ' ' + r.status); return cheerio.load(await r.text()); };
fs.mkdirSync('data/_raw', { recursive: true });
const $h = await get(ROOT);
const cats = [...new Set($h('a[href*="/category/"]').map((_, a) => $h(a).attr('href')).get())];
const games = new Map();
for (const c of cats) {
  const $ = await get(c), cat = c.split('/category/')[1].replace(/\/$/, '');
  $('article h1 a, article h2 a, .entry-title a, h1 a').each((_, a) => { const u = $(a).attr('href'); if (u?.startsWith(ROOT) && !u.includes('/category/')) { const g = games.get(u) || { url: u, cats: [] }; g.cats.push(cat); games.set(u, g); } });
}
for (const [u, g] of games) {
  try {
    const $ = await get(u), slug = u.replace(ROOT, '').replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home';
    const body = $('.entry-content').first();
    fs.writeFileSync(`data/_raw/${slug}.json`, JSON.stringify({ ...g, title: $('h1').first().text().trim(), text: body.text().replace(/\s+\n/g, '\n').trim(), images: body.find('img').map((_, i) => $(i).attr('src')).get(), fetched: new Date().toISOString() }, null, 1));
    console.log('✓', slug);
  } catch (e) { console.error('✗', u, e.message); }
}
