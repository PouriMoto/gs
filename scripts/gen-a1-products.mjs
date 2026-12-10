// npm run a1 : برای هر بازی دارای کاربرگ که محصول A1 ندارد، یک سطر نمونه به products.yaml اضافه می‌کند (قیمت و موجودی را بعداً ویرایش کنید)
import fs from 'node:fs'; import { games } from '../src/lib/data.mjs';
const f = 'data/shop/products.yaml'; let s = fs.readFileSync(f, 'utf8'), n = 0;
for (const g of games()) { if (!g.sheet && !fs.existsSync(`data/games/${g.id}/print.svg`)) continue; if (s.includes(`game: ${g.id},`)) continue;
  s += `\n- { id: ws-a1-${g.id}, cat: print, icon: printer, game: ${g.id}, price: 250000, stock: 10, fa: { t: "کاربرگ A1 ${g.tx.fa.title}", d: "چاپ‌شده، آماده روی دیوار." }, en: { t: "A1 ${g.tx.en.title} worksheet", d: "Printed, ready for the wall." } }`; n++; }
fs.writeFileSync(f, s.replace(/\n*$/, '\n')); console.log('+', n, 'محصول');
