// سرویس‌ورکر ساده: صفحه‌ها شبکه‌اول (با پشتوانه کش)، فایل‌های ثابت کش‌اول با به‌روزرسانی پس‌زمینه. نسخه با هر build عوض می‌شود.
import { BASE } from '../lib/data.mjs';
export const GET = () => new Response(`const V='gs-${Date.now().toString(36)}',B='${BASE}';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll([B+'fa/',B+'en/'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r).then(m=>m||caches.match(B+'fa/'))));return}
e.respondWith(caches.match(r).then(m=>{const n=fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x}).catch(()=>m);return m||n}))});
`, { headers: { 'Content-Type': 'application/javascript' } });
