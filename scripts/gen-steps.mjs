// npm run steps [-- --force]  ← برای هر گام هر بازی یک تصویر SVG در data/games/<id>/media/stepN.svg می‌سازد و در media.yaml (steps:) ثبت می‌کند.
// برای تعویض: فایل stepN.svg را با تصویر خودت (svg/webp/jpg/png) در همان پوشه جایگزین کن؛ اگر پسوند عوض شد src را در media.yaml بنویس. گام‌های دارای src دست‌نخورده می‌مانند.
import fs from 'node:fs'; import path from 'node:path'; import YAML from 'yaml';
import { scenes } from '../src/lib/scenes.mjs';
const force = process.argv.includes('--force'), D = 'data/games', rd = f => fs.existsSync(f) ? YAML.parse(fs.readFileSync(f, 'utf8')) : null;
const stg = Object.fromEntries(rd('data/stages.yaml').map(s => [s.id, s.c]));
// واژه ← صحنه (به‌ترتیب اولویت؛ روی عنوان گام، بعد توضیح)
const KW = [[/زمان‌سنج|تایمر|دقیقه|ثانیه|وقت/, 'timer'], [/رأی|نقطه|برچسب/, 'vote'], [/بشمار|رتبه|امتیاز|فهرست‌بندی|اولویت|مرتب/, 'rank'], [/ایده|طوفان|خلاق|تصور/, 'bulb'], [/تقویم|برنامه‌ریزی|تاریخ|زمان‌بندی|هفته/, 'calendar'], [/چک‌لیست|اقدام|مسئول|وظیف|پیگیری/, 'check'], [/هدف|مسئله|چالش|تمرکز|سؤال اصلی/, 'target'],
  [/پرچم|نتیجه نهایی|اعلام|ارائه|پیچ|معرفی/, 'mega'], [/جمع‌بندی|بستن|پایان|مرور/, 'flag'], [/بحث|گفت|صحبت|بازخورد|نظر|بگویند|بپرسید|پرسش/, 'bubbles'], [/تیم|گروه|زیرگروه|جفت|دو نفر|همه/, 'team'], [/بنویس|نوشتن|یادداشت|ثبت/, 'write'], [/بکش|ترسیم|طراحی|نقاشی|رسم|بساز/, 'pencil'], [/دسته|شبیه|خوشه|گروه‌بندی|سازمان/, 'zones'], [/بررسی|تحلیل|کاوش|ببینید|مشاهده|دنبال/, 'magnify'],
  [/مسیر|سفر|نقشه راه|تجربه/, 'route'], [/نقد|مقایسه|مزایا|معایب|موافق|مخالف/, 'plusminus'], [/تعادل|وزن|هزینه|فایده/, 'balance'], [/مرحله|ترتیب|پله|سطح/, 'ladder'], [/چرخه|دور|تکرار/, 'cycle'], [/محور|ماتریس|اثر|تلاش/, 'matrix'], [/حس|احساس|همدل|دلیل|ارزش/, 'heart'], [/کارت/, 'cards'], [/پنهان|عمق|ریشه/, 'iceberg'], [/اشتراک|هم‌پوشانی|تلاقی/, 'venn'], [/ساختار|لایه|سلسله/, 'pyramid'], [/غربال|حذف|کم‌کردن|انتخاب/, 'funnel'], [/برنده|جشن|موفق|پاداش/, 'trophy'], [/آماده|لوازم|چیدمان|دیوار|میز/, 'wall']];
const FIX = s => s.replace(/var\(--ink\)/g, '#2B2A33').replace(/var\(--bg\)/g, '#FFFDF8').replace(/var\(--sf\)/g, '#F4ECE2');
let made = 0;
for (const id of fs.readdirSync(D).filter(x => !x.startsWith('_'))) {
  const dir = path.join(D, id), g = rd(path.join(dir, 'game.yaml')), fa = rd(path.join(dir, 'fa.yaml')); if (!g || g.status !== 'ready' || !fa?.steps) continue;
  const mf = path.join(dir, 'media.yaml'), m = rd(mf) || {}, steps = m.steps || [], used = new Set(), c = stg[g.stage] || '#C2587A'; let touched = false;
  const out = fa.steps.map((s, i) => {
    if (steps[i]?.src && !force) { return steps[i]; }
    let name = null; for (const txt of [s.t, s.d]) { for (const [re, sc] of KW) if (re.test(txt || '') && !used.has(sc) && scenes[sc]) { name = sc; break; } if (name) break; }
    name ||= (g.art || [])[i] && !used.has(g.art[i]) ? g.art[i] : (Object.keys(scenes).find(k => !used.has(k) && !['inperson', 'online', 'person', 'question'].includes(k)));
    used.add(name); fs.mkdirSync(path.join(dir, 'media'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'media', `step${i + 1}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${FIX(scenes[name]()).replace(/var\(--c\)/g, c)}</svg>`); touched = true;
    return { src: `step${i + 1}.svg`, alt: s.t };
  });
  if (touched) { fs.writeFileSync(mf, '# تصاویر این بازی (cover/images/steps)؛ فایل‌های محلی در پوشهٔ media/ کنار همین فایل‌اند. URL بیرونی ⇒ by و by_url اجباری.\n' + YAML.stringify({ ...m, steps: out }, { lineWidth: 0 })); made++; }
}
console.log(`بازی‌های دارای تصویر گام تازه: ${made}`);
