// npm run faq [-- --force]  ← برای هر بازی data/games/<id>/faq.yaml (۴ تا ۶ پرسش، fa+en) می‌سازد؛ فایل موجود دست‌نخورده می‌ماند.
// پرسش‌های سفارشی fa/en.yaml (faq:) اول می‌آیند، بقیه از دادهٔ همان بازی ساخته می‌شود (نفرات، زمان، لوازم، آنلاین، چه‌موقع، اشتباه، بازی بعدی). بعد از ساخت، آزادانه ویرایش کن.
import fs from 'node:fs'; import path from 'node:path'; import YAML from 'yaml';
import { games, materials, related, hasPrint, L } from '../src/lib/data.mjs';
const force = process.argv.includes('--force'), fd = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const raw = f => fs.existsSync(f) ? YAML.parse(fs.readFileSync(f, 'utf8')) : {}; const G = games(); let made = 0, kept = 0;
for (const g of G.filter(x => x.status === 'ready')) {
  const dir = path.join('data/games', g.id), out = path.join(dir, 'faq.yaml'); if (fs.existsSync(out) && !force) { kept++; continue; }
  const rel = related(g), mats = materials().filter(m => g.materials?.includes(m.id)), doc = {};
  for (const l of ['fa', 'en']) {
    const t = raw(path.join(dir, l + '.yaml')), fa = l === 'fa', N = x => fa ? fd(x) : String(x), have = (t.faq || []).map(f => f.q).join(' ');
    const [pa, pb] = g.people || [], [ma, mb] = g.minutes || [], nm = mats.map(m => L(m, l)).join(fa ? '، ' : ', '), on = g.formats?.includes('online'), pr = hasPrint(g);
    const C = [];
    if (!/آنلاین|online/i.test(have)) C.push(fa
      ? { q: 'این بازی را آنلاین هم می‌شود اجرا کرد؟', a: on ? `بله. ${t.room?.online || 'روی یک بوم مشترک آنلاین انجام می‌شود.'} گام‌ها همان گام‌های حضوری‌اند؛ فقط به‌جای دیوار و استیکی‌نوت از بوم مشترک استفاده می‌کنید. برای تیم‌های پراکنده، دوربین‌ها را روشن و یک نفر را مسئول زمان‌سنج کنید.` : `این بازی بیشتر برای اجرای حضوری طراحی شده است. ${t.room?.inperson || ''} اگر تیم شما پراکنده است، می‌توانید گام‌ها را روی یک بوم مشترک انجام دهید، ولی تجربهٔ حضوری بهتر جواب می‌دهد.` }
      : { q: 'Can this game be run online?', a: on ? `Yes. ${t.room?.online || 'It works on a shared online board.'} The steps are the same as in person; you simply use a shared board instead of a wall and sticky notes. For distributed teams, keep cameras on and give one person the timer.` : `This game is designed mainly for in-person use. ${t.room?.inperson || ''} If your team is distributed you can follow the steps on a shared board, but the in-person version works better.` });
    if (pa && !/نفر|people|how many/i.test(have)) C.push(fa
      ? { q: 'چند نفر برای این بازی مناسب‌اند؟', a: `معمولاً ${N(pa)} تا ${N(pb)} نفر مناسب است. اگر گروه بزرگ‌تر است، آن را به زیرگروه‌های کوچک‌تر تقسیم کنید و نتیجهٔ هر گروه را در پایان با بقیه به اشتراک بگذارید. اگر کمتر از ${N(pa)} نفرید، بازی هنوز قابل اجراست، اما تنوع نظرها کمتر می‌شود.` }
      : { q: 'How many people is it for?', a: `Usually ${pa} to ${pb} people. For a larger group, split into smaller subgroups and share each subgroup's result at the end. With fewer than ${pa} people it still works, but you get less variety of views.` });
    if (ma && !/زمان|وقت|دقیقه|طول|long|time|minutes/i.test(have)) C.push(fa
      ? { q: 'این بازی چقدر طول می‌کشد؟', a: `حدود ${N(ma)} تا ${N(mb)} دقیقه. زمان واقعی به تعداد نفرات و عمق بحث بستگی دارد. برای اولین اجرا زمان بیشتری در نظر بگیرید و برای هر گام یک زمان‌سنج بگذارید تا بحث کش نیاید.` }
      : { q: 'How long does it take?', a: `About ${ma} to ${mb} minutes. The real time depends on group size and how deep the discussion goes. Allow extra time for a first run and put a timer on each step so it does not drag.` });
    if (nm && !/لوازم|چه چیز|supplies|need/i.test(have)) C.push(fa
      ? { q: 'چه لوازمی لازم دارم؟', a: `${nm}. ${pr ? 'کاربرگ چاپی A4 و A3 این بازی را می‌توانید رایگان از همین سایت بگیرید؛ برای دیوار بزرگ، نسخهٔ A1 چاپ‌شده در فروشگاه هست. ' : ''}${t.room?.inperson || ''}`.trim() }
      : { q: 'What supplies do I need?', a: `${nm}. ${pr ? 'You can get the A4 and A3 worksheet for free on this site; a printed A1 version is available in the shop for a big wall. ' : ''}${t.room?.inperson || ''}`.trim() });
    if (t.when?.length) C.push(fa
      ? { q: 'چه موقع از این بازی استفاده کنم؟', a: `وقتی ${t.when.join('، یا وقتی ')}. اگر نیاز شما با این‌ها نمی‌خواند، در آرشیو مرحلهٔ جلسه را انتخاب کنید و بازی دیگری را امتحان کنید.` }
      : { q: 'When should I use this game?', a: `Use it when ${t.when.join(', or when ')}. If none of these match your need, pick the session stage in the archive and try another game.` });
    if (t.mistakes?.[0]) C.push(fa
      ? { q: 'رایج‌ترین اشتباه در اجرای این بازی چیست؟', a: `${t.mistakes[0].t}: ${t.mistakes[0].d}${t.mistakes[1] ? ` اشتباه رایج دیگر: ${t.mistakes[1].t}؛ ${t.mistakes[1].d}` : ''}` }
      : { q: 'What is the most common mistake?', a: `${t.mistakes[0].t}: ${t.mistakes[0].d}${t.mistakes[1] ? ` Another common one: ${t.mistakes[1].t}; ${t.mistakes[1].d}` : ''}` });
    const nx = rel.next.slice(0, 2).map(x => x.tx[l]?.title).filter(Boolean);
    if (nx.length) C.push(fa
      ? { q: 'بعد از این بازی چه بازی‌ای اجرا کنم؟', a: `برای ادامه می‌توانید ${nx.join(' یا ')} را اجرا کنید؛ خروجی این بازی ورودی آن‌هاست. فهرست کامل را در بخش «بعد از این بازی» همین صفحه ببینید.` }
      : { q: 'What should I run after this game?', a: `To continue you can run ${nx.join(' or ')}; this game's output is their input. See the full list in the "After this game" section of this page.` });
    doc[l] = [...(t.faq || []), ...C].slice(0, 6);
  }
  fs.writeFileSync(out, '# سؤال‌های رایج (۴ تا ۶). آزادانه ویرایش کن؛ دوباره بازنویسی نمی‌شود.\n' + YAML.stringify(doc, { lineWidth: 0 })); made++; }
console.log(`ساخته: ${made} · موجود: ${kept}`);
const cnt = games().filter(x => x.status === 'ready').map(x => [x.id, x.tx.fa.faq?.length || 0, x.tx.en.faq?.length || 0]).filter(r => r[1] < 4 || r[2] < 4 || r[1] > 6); if (cnt.length) console.log('خارج از ۴–۶:', JSON.stringify(cnt));
