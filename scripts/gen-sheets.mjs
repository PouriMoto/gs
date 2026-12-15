// npm run sheets [-- --force]  ← برای هر بازی data/games/<id>/sheet.yaml می‌سازد (اگر نباشد). بعد از آن خودت sheet.yaml را ویرایش کن؛ دوباره بازنویسی نمی‌شود.
import fs from 'node:fs'; import path from 'node:path'; import YAML from 'yaml';
import { sheetKeys, TPLS } from '../src/lib/sheets.mjs';
const force = process.argv.includes('--force'), D = 'data/games', rd = f => fs.existsSync(f) ? YAML.parse(fs.readFileSync(f, 'utf8')) : null;
const F = { fa: 'آزمایشگاه بازی‌های همکاری · الهام‌گرفته از gamestorming.com', en: 'Collaboration Games Lab · inspired by gamestorming.com' };
// قالب پیشنهادی برای بازی‌های بی‌کاربرگ + بازی‌هایی که قالب بهتری دارند: id: 'tpl' یا 'tpl:n'
const MAP = { 'help-me-understand': 'rows:5', 'speed-networking': 'cards:5', 'air-time-mastermind': 'rows:5', 'argument-map': 'mindmap:5', 'back-of-the-napkin': 'frames:5', button: 'cards:5', campfire: 'cycle:5', carousel: 'cycle:5', 'code-of-conduct': 'list:5', 'coriolis-effect': 'spokes:5', 'culture-map': 'iceberg', 'draw-the-problem': 'frames:5', 'five-fingered-consensus': 'ladder:5', 'graphic-jam': 'cards:5', 'heros-journey-agenda': 'road:5', 'heuristic-ideation': 'funnel:5', 'ice-breaker': 'cards:5', 'image-ination': 'frames:5', journeyfolio: 'road:5', 'low-tech-social-network': 'spokes:5', 'make-a-world': 'mindmap:5', 'manage-what-you-measure': 'table:3', 'market-navigator': 'target:3', 'mission-impossible': 'funnel:5', 'open-space': 'swimlane:3', 'pairs-35': 'rows:5', 'pecha-kucha': 'frames:5', 'pie-chart-agenda': 'cycle:5', 'poster-session': 'cards:5', 'product-pinocchio': 'ladder:5', 'prune-the-future': 'funnel:5', 'quaker-conversation': 'list:5', 'question-balloons': 'cards:5', 'raci-matrix': 'table:4', 'semantic-canvas': 'mindmap:5', 'show-and-tell': 'timeline:5', squid: 'pyramid:5', 'squiggle-birds': 'frames:5', 'staple-yourself': 'cards:5', synesthesia: 'spokes:5', 'talking-chips': 'cards:5', 'trading-cards': 'cards:5', 'value-map': 'venn:2', 'value-tease': 'cards:5', 'video-card-family': 'kanban', 'virtuous-cycle': 'cycle:5', 'visual-agenda': 'timeline:5', 'welcome-to-my-world': 'persona', 'wizard-of-oz': 'swimlane:3',
  'five-whys': 'ladder:5', 'history-map': 'timeline:5', procon: 'tchart', 'force-field': 'balance', 'cost-benefit': 'balance', brainwriting: 'table:3', 'six-eight-five': 'table:3', 'impact-effort': 'plot' };
// برچسب‌های ثابت‌معنا: id: { fa:[z...], en:[z...], extra }
const P = (a, b) => ({ fa: a, en: b });
const OV = { 'culture-map': P(['آنچه دیده می‌شود', 'آنچه پنهان است'], ['What is visible', 'What is hidden']), 'five-whys': P(['چرا؟ ۱', 'چرا؟ ۲', 'چرا؟ ۳', 'چرا؟ ۴', 'چرا؟ ۵ (ریشه)'], ['Why? 1', 'Why? 2', 'Why? 3', 'Why? 4', 'Why? 5 (root)']), procon: P(['موافق‌ها', 'مخالف‌ها', 'جمع‌بندی'], ['Pros', 'Cons', 'Summary']),
  'force-field': P(['نیروهای پیش‌برنده', 'نیروهای بازدارنده', 'تغییر موردنظر'], ['Driving forces', 'Restraining forces', 'Desired change']), 'cost-benefit': P(['هزینه‌ها', 'فایده‌ها', 'تصمیم'], ['Costs', 'Benefits', 'Decision']),
  brainwriting: P(['ایده ۱', 'ایده ۲', 'ایده ۳'], ['Idea 1', 'Idea 2', 'Idea 3']), 'six-eight-five': P(['ایده ۱', 'ایده ۲', 'ایده ۳'], ['Idea 1', 'Idea 2', 'Idea 3']),
  'impact-effort': { fa: ['برد سریع', 'پروژهٔ بزرگ', 'کارهای کوچک', 'وقت‌تلف‌کن'], en: ['Quick wins', 'Big bets', 'Fill-ins', 'Time sinks'], x: ['تلاش', 'Effort'], y: ['اثر', 'Impact'] },
  'raci-matrix': P(['مسئول اجرا (R)', 'پاسخگو (A)', 'مشورت‌شونده (C)', 'مطلع (I)'], ['Responsible (R)', 'Accountable (A)', 'Consulted (C)', 'Informed (I)']),
  'value-map': P(['نیازهای مشتری', 'پیشنهاد ما', 'هم‌پوشانی (تناسب)'], ['Customer needs', 'Our offer', 'Overlap (fit)']), 'welcome-to-my-world': P(['می‌بیند', 'می‌شنود', 'می‌گوید و انجام می‌دهد', 'فکر و احساس', 'دردها', 'سودها'], ['Sees', 'Hears', 'Says & does', 'Thinks & feels', 'Pains', 'Gains']),
  'wizard-of-oz': P(['کاربر', 'جادوگر (پشت صحنه)', 'سیستم ظاهری'], ['User', 'Wizard (behind the scenes)', 'Visible system']), 'open-space': P(['موضوع‌ها', 'گروه‌ها', 'نتیجه‌ها'], ['Topics', 'Groups', 'Outcomes']) };
const N = { spokes: 1, mindmap: 1, hub: 1 }; let made = 0, kept = 0;
for (const id of fs.readdirSync(D).filter(x => !x.startsWith('_'))) {
  const dir = path.join(D, id), g = rd(path.join(dir, 'game.yaml')); if (!g || g.status !== 'ready' || fs.existsSync(path.join(dir, 'print.svg'))) continue;
  const out = path.join(dir, 'sheet.yaml'); if (fs.existsSync(out) && !force) { kept++; continue; }
  let [tpl, n] = (MAP[id] || '').split(':'); n = n ? +n : undefined; const old = g.sheet; if (!tpl) { tpl = old?.tpl; n = old?.n; } if (!tpl || !TPLS.includes(tpl)) { console.log('بدون قالب:', id); continue; }
  const keys = sheetKeys({ tpl, n }).filter(k => !['title', 'hint', 'footer'].includes(k)), doc = { tpl, ...(n ? { n } : {}) };
  for (const l of ['fa', 'en']) { const t = rd(path.join(dir, l + '.yaml')) || {}, pr = { title: t.title, hint: t.subtitle, footer: F[l] };
    if (OV[id]) { OV[id][l].forEach((v, i) => pr['z' + (i + 1)] = v); if (OV[id].x) { pr.x1 = OV[id].x[l === 'fa' ? 0 : 1]; pr.y1 = OV[id].y[l === 'fa' ? 0 : 1]; } }
    else if (old?.tpl === tpl && (old.n ?? 0) === (n ?? 0) && t.print) Object.assign(pr, t.print);
    else { const st = t.steps || [], off = N[tpl] ? 1 : 0; if (off) pr.z1 = t.title; keys.filter(k => /^z\d+$/.test(k)).forEach((k, i) => { if (!(k in pr)) pr[k] = st[i - off]?.t ?? ''; }); }
    keys.forEach(k => { if (!pr[k]) pr[k] = '؟'.repeat(0) + (OV[id] ? '' : '…'); }); doc[l] = pr; }
  fs.writeFileSync(out, `# کاربرگ این بازی: قالب (${tpl}) + متن نواحی. هر چیزی را آزادانه ویرایش کن؛ قالب‌ها: src/lib/sheets.mjs\n` + YAML.stringify(doc, { lineWidth: 0 })); made++; }
console.log(`ساخته: ${made} · موجود (دست‌نخورده): ${kept}`);
