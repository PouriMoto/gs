// npm run mini -- file.txt : قالب فشردهٔ بازی ← data/games/<id>/{game,fa,en}.yaml (از import-bundle استفاده می‌کند)
// سربرگ:  === id | stage | mode | icon | min-max | pmin-pmax | in,in | out,out | oi | mat,mat | sheet | art,art | hero | slug-منبع
// sheet مثل cols:3 | matrix | list:6 | -   ؛ oi = o(آنلاین) i(حضوری)
// بلوک‌ها: @fa و @en با خط‌های:  t|sub|ans|s icon|t|d[|tip]|q q|a|g|w|p|m t|d|wrap|ip|on|pr key|value
import fs from 'node:fs'; import path from 'node:path'; import yaml from 'yaml';
const FOOT = { fa: 'آزمایشگاه بازی‌های همکاری · الهام‌گرفته از gamestorming.com', en: 'Collab Games Lab · inspired by gamestorming.com' };
const out = (f, o) => fs.writeFileSync(f, yaml.stringify(o, { lineWidth: 0 }));
const csv = s => (s && s !== '-' ? s.split(',').map(x => x.trim()).filter(Boolean) : []);
const rng = s => s.split('-').map(Number);
const A = (o, k, v) => (o[k] ||= []).push(v);
const parseLang = lines => {
  const o = {};
  for (const ln of lines) {
    const i = ln.search(/[ ]/); const k = i < 0 ? ln : ln.slice(0, i), v = i < 0 ? '' : ln.slice(i + 1).trim();
    const p = v.split('|').map(x => x.trim());
    if (k === 't') o.title = v; else if (k === 'sub') o.subtitle = v; else if (k === 'ans') o.answer = v;
    else if (k === 's') { const s = { icon: p[0], t: p[1], d: p[2] }; if (p[3]) s.tip = p[3]; A(o, 'steps', s); }
    else if (k === 'q') A(o, 'faq', { q: p[0], a: p[1] });
    else if (k === 'g') A(o, 'gets', v); else if (k === 'w') A(o, 'when', v); else if (k === 'p') A(o, 'prep', v);
    else if (k === 'm') A(o, 'mistakes', { t: p[0], d: p[1] });
    else if (k === 'wrap') o.wrap = v; else if (k === 'ip') (o.room ||= {}).inperson = v; else if (k === 'on') (o.room ||= {}).online = v;
    else if (k === 'pr') (o.print ||= {})[p[0]] = p[1]; else throw new Error('کلید ناشناس: ' + k);
  }
  if (o.print) { o.print.title ??= o.title; o.print.footer ??= FOOT.fa; } return o;
};
let order = Number(process.env.ORDER || 100);
for (const file of process.argv.slice(2)) {
  const docs = fs.readFileSync(file, 'utf8').split(/^=== /m).slice(1);
  for (const d of docs) {
    const [head, ...rest] = d.split('\n'); const h = head.split('|').map(x => x.trim());
    const [id, stage, mode, icon, min, ppl, inp, outp, fmt, mat, sheet, art, hero, slug] = h;
    const fa = [], en = []; let cur = null;
    for (const l of rest) { if (!l.trim()) continue; if (l.startsWith('@fa')) cur = fa; else if (l.startsWith('@en')) cur = en; else cur.push(l); }
    const g = { order: order++, stage, mode, icon, minutes: rng(min), people: rng(ppl), inputs: csv(inp), outputs: csv(outp),
      formats: [...(fmt.includes('o') ? ['online'] : []), ...(fmt.includes('i') ? ['inperson'] : [])], materials: csv(mat),
      source: `https://gamestorming.com/${slug}/`, art: csv(art), hero };
    if (sheet && sheet !== '-') { const [tpl, n] = sheet.split(':'); g.sheet = n ? { tpl, n: Number(n) } : { tpl }; }
    const dir = path.join('data/games', id); fs.mkdirSync(dir, { recursive: true });
    const gf = path.join(dir, 'game.yaml'), old = fs.existsSync(gf) ? yaml.parse(fs.readFileSync(gf, 'utf8')) : {};
    out(gf, { ...old, ...g, status: 'ready' });
    const T = { fa: parseLang(fa), en: parseLang(en) }; if (T.en.print) T.en.print.footer = FOOT.en; else if (g.sheet) console.warn('⚠', id, 'بدون print');
    for (const l of ['fa', 'en']) out(path.join(dir, l + '.yaml'), T[l]);
    console.log('✓', id);
  }
}
