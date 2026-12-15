// npm run img — فقط برای بازی‌هایی که media.yaml تصویر ندارد، از gs.db تصاویر منبع را پیشنهاد (و می‌نویسد). هرگز تصویر دستی را بازنویسی نمی‌کند.
// برای یک بازی مشخص از نو: npm run img -- --force <id>
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import YAML from 'yaml';
import { writeMedia, mediaPath } from './lib-media.mjs';
const force = process.argv.includes('--force') ? process.argv[process.argv.indexOf('--force') + 1] : '';
const MAX = 4, BAD = /play-?now|instant|logo|button|icon|banner|avatar|gravatar|badge|sprite|amazon|book-?cover|\bcover\b|subscribe|footer|header/i;
const NAMES = { 'gamestorming.com': 'gamestorming.com', flickr: 'Flickr', 'innovationgames.com': 'innovationgames.com', 'sehlhorst.smugmug.com': 'SmugMug' };
const db = new DatabaseSync('data/_raw/gs.db'); let n = 0; const none = [];
for (const id of fs.readdirSync('data/games').filter(x => !x.startsWith('_') && fs.statSync(`data/games/${x}`).isDirectory())) {
  const g = YAML.parse(fs.readFileSync(`data/games/${id}/game.yaml`, 'utf8')); if (g.status !== 'ready') continue;
  const cur = fs.existsSync(mediaPath('games', id)) ? YAML.parse(fs.readFileSync(mediaPath('games', id), 'utf8')) || {} : {};
  if ((cur.images?.length || cur.cover) && force !== id) continue;
  const slug = g.source.replace(/\/$/, '').split('/').pop(), p = db.prepare('select id,url from posts where slug=? or url like ?').get(slug, '%/' + slug + '/');
  const seen = new Set(), list = [];
  for (const r of db.prepare('select src,alt,w,h from images where post_id=?').all(p.id)) {
    r.src = r.src.trim().replace(/^http:/, 'https:'); const file = r.src.split('/').pop();
    if (BAD.test(file) || (r.w && r.w < 250) || (r.h && r.h < 150) || seen.has(file)) continue; seen.add(file);
    let u; try { u = new URL(r.src); } catch { continue; }
    const origin = u.hostname === 'i0.wp.com' ? u.pathname.split('/')[1] : u.hostname, key = /flickr\.com$/.test(origin) ? 'flickr' : origin;
    let by = NAMES[key] || origin.replace(/^www\./, ''), by_url = p.url, via;
    if (key === 'flickr') { const pid = file.split('_')[0], l = db.prepare('select url from links where post_id=? and url like ? limit 1').get(p.id, '%flickr.com%' + pid + '%'); if (l) { by_url = l.url; const m = l.url.match(/photos\/([^/]+)\//); if (m) by = 'Flickr · ' + m[1]; } }
    if (by_url === p.url && key !== 'gamestorming.com') via = 'gamestorming.com';
    const e = { src: r.src, alt: r.alt && r.alt.length > 3 && r.alt.length < 160 ? r.alt : undefined, by, by_url, via, w: r.w || undefined, h: r.h || undefined }; list.push(e);
  }
  list.sort((a, b) => (b.w || 500) * (b.h || 400) - (a.w || 500) * (a.h || 400));
  if (list.length) { writeMedia('games', id, { ...(cur.steps ? { steps: cur.steps } : {}), images: list.slice(0, MAX) }); n++; } else none.push(id);
}
console.log(`نوشته شد: ${n} بازی · بدون تصویر منبع: ${none.length}`);
