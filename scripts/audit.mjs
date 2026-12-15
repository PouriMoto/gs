// npm run audit ← docs/AUDIT.md: هر بازی/مقاله چه چیزی کم دارد (تصویر، گام‌ها، en، کاربرگ، محصول، board)
import fs from 'node:fs';
import { games, articles, media, mediaRaw, productsFor, hasPrint } from '../src/lib/data.mjs';
const ok = b => b ? '✓' : '·', rows = [];
for (const g of games().filter(g => g.status === 'ready')) {
  const m = mediaRaw('games', g.id), steps = (m.steps || []).filter(Boolean).length, n = g.tx.fa.steps?.length || 0, img = (m.images?.length || 0) + (m.cover ? 1 : 0);
  const ext = [m.cover, ...(m.images || []), ...(m.steps || [])].filter(x => x && /^https?:/.test(x.src)).length, loc = img + steps - ext;
  rows.push({ id: g.id, t: g.tx.fa.title, img, ext, loc, steps: `${steps}/${n}`, en: !!(g.tx.en.title && g.tx.en.steps?.length === n), print: hasPrint(g), prod: productsFor(g).length, board: g.board || '' });
}
const miss = f => rows.filter(f).length;
let md = `# گزارش کمبودها (npm run audit)\n\nبازی‌های آماده: ${rows.length} · با تصویر: ${rows.length - miss(r => !r.img)} (بیرونی ${rows.reduce((a, r) => a + r.ext, 0)}، محلی ${rows.reduce((a, r) => a + r.loc, 0)}) · بی‌تصویر: ${miss(r => !r.img)} · بدون en کامل: ${miss(r => !r.en)} · بدون کاربرگ: ${miss(r => !r.print)} · بدون محصول: ${miss(r => !r.prod)} · بدون board (نشست ۸): ${miss(r => !r.board)}\n\n## بازی‌ها\n| id | عنوان | تصویر | بیرونی/محلی | تصویر گام | en | کاربرگ | محصول | board |\n|---|---|---|---|---|---|---|---|---|\n` + rows.map(r => `| \`${r.id}\` | ${r.t} | ${r.img || '·'} | ${r.ext}/${r.loc} | ${r.steps} | ${ok(r.en)} | ${ok(r.print)} | ${r.prod || '·'} | ${r.board || '·'} |`).join('\n');
md += `\n\n## مقالات\n| id | تصویر شاخص | en | fa |\n|---|---|---|---|\n` + articles().map(a => `| \`${a.id}\` | ${ok(media('articles', a.id).cover)} | ${ok(a.tx.en)} | ${ok(a.tx.fa)} |`).join('\n') + '\n';
fs.writeFileSync('docs/AUDIT.md', md);
console.log(md.split('\n').slice(2, 3).join(''));
