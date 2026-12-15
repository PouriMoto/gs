// data/{games,articles}/<id>/media/** ← public/m/{kind}/<id>/** (فایل‌های محلی؛ از astro.config و npm run dev/build صدا زده می‌شود)
import fs from 'node:fs'; import path from 'node:path';
export function syncMedia() {
  for (const kind of ['games', 'articles']) {
    const base = path.join('data', kind); if (!fs.existsSync(base)) continue;
    for (const id of fs.readdirSync(base)) {
      const src = path.join(base, id, 'media'); if (!fs.existsSync(src)) continue;
      const dst = path.join('public', 'm', kind, id); fs.mkdirSync(dst, { recursive: true }); fs.cpSync(src, dst, { recursive: true });
    }
  }
}
