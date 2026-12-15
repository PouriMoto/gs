// npm run vps:catalog ← vps/pb_hooks/catalog.json (قیمت/موجودی/ارسال/پیامک؛ سرور هرگز قیمت را از کلاینت نمی‌پذیرد)
import fs from 'node:fs';
import { products, checkout, games } from '../src/lib/data.mjs';
const c = checkout();
const cat = { rial_factor: c.pay.rial_factor, shipping: c.shipping.map(({ id, price, free_over, pickup }) => ({ id, price, free_over: free_over || 0, pickup: !!pickup })), sms: c.sms,
  products: Object.fromEntries(products().map(p => [p.id, { t: p.fa.t, price: p.price, stock: p.stock ?? 0, aff: !!p.aff }])), games: games().filter(g => g.status === 'ready').map(g => g.id) };
fs.mkdirSync('vps/pb_hooks', { recursive: true }); fs.writeFileSync('vps/pb_hooks/catalog.json', JSON.stringify(cat));
console.log(`catalog: ${Object.keys(cat.products).length} محصول · ${cat.games.length} بازی`);
