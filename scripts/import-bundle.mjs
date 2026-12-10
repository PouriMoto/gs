// npm run bundle -- file.yaml : هر سند YAML (جداشده با ---) = {id, game, fa, en} ← data/games/<id>/{game,fa,en}.yaml (ادغام با game.yaml موجود)
import fs from 'node:fs'; import path from 'node:path'; import yaml from 'yaml';
const FOOT = { fa: 'آزمایشگاه بازی‌های همکاری · الهام‌گرفته از gamestorming.com', en: 'Collab Games Lab · inspired by gamestorming.com' };
const out = (f, o) => fs.writeFileSync(f, yaml.stringify(o, { lineWidth: 0 }));
for (const file of process.argv.slice(2)) for (const d of yaml.parseAllDocuments(fs.readFileSync(file, 'utf8')).map(x => x.toJS()).filter(Boolean)) {
  const dir = path.join('data/games', d.id); fs.mkdirSync(dir, { recursive: true });
  const gf = path.join(dir, 'game.yaml'), old = fs.existsSync(gf) ? yaml.parse(fs.readFileSync(gf, 'utf8')) : {};
  out(gf, { ...old, ...d.game, status: 'ready' });
  for (const l of ['fa', 'en']) { const t = d[l]; if (t.print) t.print.footer ??= FOOT[l]; out(path.join(dir, l + '.yaml'), t); }
  console.log('✓', d.id);
}
