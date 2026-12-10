// npm run img — تصاویر مرجع هر بازی را از data/_raw/gs.db (جدول images) به data/images.yaml می‌نویسد.
// فقط لینک (hotlink) با رضایت‌نامهٔ کتبی؛ هیچ فایلی دانلود نمی‌شود. دستی‌ها: در images.yaml بنویس و id را زیر `manual:` در data/images-manual.yaml بگذار تا بازنویسی نشوند.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import YAML from 'yaml';
const MAX = 4, BAD = /play-?now|instant|logo|button|icon|banner|avatar|gravatar|badge|sprite|amazon|book-?cover|\bcover\b|subscribe|footer|header/i;
const db = new DatabaseSync('data/_raw/gs.db');
const manual = fs.existsSync('data/images-manual.yaml') ? YAML.parse(fs.readFileSync('data/images-manual.yaml', 'utf8')) || {} : {};
const keep = new Set(manual.keep || []);
const old = fs.existsSync('data/images.yaml') ? YAML.parse(fs.readFileSync('data/images.yaml', 'utf8')) || {} : {};
const NAMES = { 'gamestorming.com': 'gamestorming.com', flickr: 'Flickr', 'innovationgames.com': 'innovationgames.com', 'sehlhorst.smugmug.com': 'SmugMug' };
const out = {}, stats = { games: 0, imgs: 0, none: [] };
for (const id of fs.readdirSync('data/games').filter(x => !x.startsWith('_'))) {
  const g = YAML.parse(fs.readFileSync(`data/games/${id}/game.yaml`, 'utf8'));
  if (g.status !== 'ready') continue;
  if (keep.has(id) && old[id]) { out[id] = old[id]; continue; }
  const slug = g.source.replace(/\/$/, '').split('/').pop();
  const p = db.prepare('select id,url,title from posts where slug=? or url like ?').get(slug, '%/' + slug + '/');
  const seen = new Set(), list = [];
  for (const r of db.prepare('select src,alt,w,h from images where post_id=?').all(p.id)) {
    r.src = r.src.trim().replace(/^http:/, 'https:');
    const file = r.src.split('/').pop();
    if (BAD.test(file) || (r.w && r.w < 250) || (r.h && r.h < 150) || seen.has(file)) continue;
    seen.add(file);
    let u; try { u = new URL(r.src); } catch { continue; }
    const origin = u.hostname === 'i0.wp.com' ? u.pathname.split('/')[1] : u.hostname;
    const key = /flickr\.com$/.test(origin) ? 'flickr' : origin;
    const by = NAMES[key] || origin.replace(/^www\./, '');
    let by_url = p.url, by2 = by, via;
    if (key === 'flickr') { const pid = file.split('_')[0]; const l = db.prepare("select url from links where post_id=? and url like ? limit 1").get(p.id, '%flickr.com%' + pid + '%'); if (l) { by_url = l.url; const m = l.url.match(/photos\/([^/]+)\//); if (m) by2 = 'Flickr · ' + m[1]; } }
    if (by_url === p.url && key !== 'gamestorming.com') via = 'gamestorming.com';
    const e = { src: r.src, by: by2, by_url }; if (via) e.via = via; if (r.w && r.h) { e.w = r.w; e.h = r.h; } if (r.alt && r.alt.length > 3 && r.alt.length < 160) e.alt = r.alt;
    list.push(e);
  }
  list.sort((a, b) => (b.w || 500) * (b.h || 400) - (a.w || 500) * (a.h || 400));
  const top = list.slice(0, MAX);
  if (top.length) { out[id] = top; stats.games++; stats.imgs += top.length; } else stats.none.push(id);
}
fs.writeFileSync('data/images.yaml', '# تولیدشده با npm run img (بازنویسی می‌شود). تصاویر فقط لینک‌اند؛ منبع زیر هر تصویر نشان داده می‌شود.\n' + YAML.stringify(out, { lineWidth: 0 }));
console.log(`بازی با تصویر: ${stats.games} · تصویر: ${stats.imgs} · بدون تصویر: ${stats.none.length}`, stats.none.join(' '));
