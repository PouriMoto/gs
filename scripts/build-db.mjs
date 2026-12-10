// data/_raw/posts.jsonl ← data/_raw/gs.db (SQLite)؛ جدول‌ها: posts, cats, images, links, embeds
// اجرا: npm run db   (نیاز: Node ≥ 22.13)
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const D = 'data/_raw/', out = D + 'gs.db';
if (!fs.existsSync(D + 'posts.jsonl')) { console.error('✗ data/_raw/posts.jsonl نیست (_raw.zip را باز کنید)'); process.exit(1); }
fs.rmSync(out, { force: true });
const db = new DatabaseSync(out);
db.exec(`CREATE TABLE posts(id INTEGER PRIMARY KEY, type, slug, url, title, date, modified, text, words INTEGER);
CREATE TABLE cats(post_id INTEGER, slug); CREATE TABLE images(post_id INTEGER, src, alt, w INTEGER, h INTEGER);
CREATE TABLE links(post_id INTEGER, kind, url, text, host); CREATE TABLE embeds(post_id INTEGER, src);
CREATE TABLE catinfo(slug PRIMARY KEY, name, count INTEGER);
CREATE INDEX i1 ON cats(slug); CREATE INDEX i2 ON images(post_id); CREATE INDEX i3 ON links(post_id); CREATE INDEX i4 ON posts(slug);`);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const P = db.prepare('INSERT INTO posts VALUES(?,?,?,?,?,?,?,?,?)'), C = db.prepare('INSERT INTO cats VALUES(?,?)'),
  I = db.prepare('INSERT INTO images VALUES(?,?,?,?,?)'), K = db.prepare('INSERT INTO links VALUES(?,?,?,?,?)'), E = db.prepare('INSERT INTO embeds VALUES(?,?)');
let n = 0; db.exec('BEGIN');
for (const l of fs.readFileSync(D + 'posts.jsonl', 'utf8').split('\n').filter(Boolean)) {
  const r = JSON.parse(l); n++;
  P.run(r.id, r.type, r.slug, r.url, r.title, r.date, r.modified, r.text || '', (r.text || '').split(/\s+/).length);
  (r.cats || []).forEach(c => C.run(r.id, c));
  (r.images || []).forEach(i => I.run(r.id, i.src, i.alt || '', i.w ?? null, i.h ?? null));
  (r.links_ext || []).forEach(k => K.run(r.id, 'ext', k.url, k.text, host(k.url)));
  (r.links_int || []).forEach(k => K.run(r.id, 'int', k.url, k.text, 'gamestorming.com'));
  (r.embeds || []).forEach(e => E.run(r.id, e));
}
const CI = db.prepare('INSERT INTO catinfo VALUES(?,?,?)');
for (const c of JSON.parse(fs.readFileSync(D + 'categories.json', 'utf8'))) CI.run(c.slug, c.name, c.count);
db.exec('COMMIT');
console.log(`✓ ${n} پست → ${out}`);
