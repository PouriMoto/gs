// یک‌بار: data/images.yaml ← data/games/<id>/media.yaml (+ stub برای بقیهٔ بازی‌ها و مقاله‌ها) و حذف فایل‌های قدیمی
import fs from 'node:fs'; import YAML from 'yaml';
import { writeMedia, mediaPath } from './lib-media.mjs';
const old = fs.existsSync('data/images.yaml') ? YAML.parse(fs.readFileSync('data/images.yaml', 'utf8')) || {} : {};
let n = 0, s = 0;
for (const id of fs.readdirSync('data/games').filter(x => !x.startsWith('_') && fs.statSync(`data/games/${x}`).isDirectory())) {
  if (fs.existsSync(mediaPath('games', id))) continue;
  if (old[id]?.length) { writeMedia('games', id, { images: old[id] }); n++; } else { writeMedia('games', id, null); s++; }
}
for (const id of fs.readdirSync('data/articles').filter(x => fs.statSync(`data/articles/${x}`).isDirectory())) if (!fs.existsSync(mediaPath('articles', id))) { writeMedia('articles', id, null); s++; }
for (const f of ['data/images.yaml', 'data/images-manual.yaml']) fs.rmSync(f, { force: true });
console.log(`media.yaml: ${n} بازی با تصویر · ${s} فایل خالی (stub) · images.yaml حذف شد`);
