// تأیید کپی‌نبودن: همپوشانی ۶-گرم متن en.yaml هر بازی آماده با متن منبع در DB (npm run db لازم است)
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite'; import { games } from '../src/lib/data.mjs';
if (!fs.existsSync('data/_raw/gs.db')) { console.log('✓ (DB نیست؛ رد شد)'); process.exit(0); }
const db = new DatabaseSync('data/_raw/gs.db'), N = 6, MAX = 0.12, bad = [];
const grams = s => { const w = String(s).toLowerCase().replace(/&#?\w+;/g, ' ').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean); return new Set(w.slice(N - 1).map((_, i) => w.slice(i, i + N).join(' '))); };
const flat = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(flat) : o && typeof o === 'object' ? Object.entries(o).filter(([k]) => k !== 'print').flatMap(([, v]) => flat(v)) : [];
for (const g of games().filter(g => g.status === 'ready' && g.source)) {
  const slug = g.source.replace(/\/$/, '').split('/').pop(), r = db.prepare('select text from posts where slug=?').get(slug);
  if (!r) { bad.push(`${g.id}: منبع ${slug} در DB نیست`); continue; }
  const src = grams(r.text), mine = grams(flat(g.tx.en).join(' . ')); let hit = 0; mine.forEach(x => src.has(x) && hit++);
  const ratio = mine.size ? hit / mine.size : 0; if (ratio > MAX) bad.push(`${g.id}: همپوشانی ${(ratio * 100).toFixed(0)}٪ (حداکثر ${MAX * 100}٪)`);
}
if (bad.length) { console.error('✗\n' + bad.join('\n')); process.exit(1); }
console.log('✓ کپی‌نبودن تأیید شد');
