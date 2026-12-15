// صفحهٔ نتیجهٔ پرداخت (mode=result) و «حساب من» (mode=account)
import { setCart } from './cart.js';
import { mk, getAuth, setAuth, loginBox, esc, errText } from './api.js';
const el = document.getElementById('od'), D = el.dataset, T = JSON.parse(D.t), api = mk(D.api, T), q = new URLSearchParams(location.search);
const nf = new Intl.NumberFormat(D.lang === 'fa' ? 'fa-IR' : 'en-US'), fm = n => nf.format(n) + ' ' + D.cur, df = s => new Date(s.replace(' ', 'T')).toLocaleDateString(D.lang === 'fa' ? 'fa-IR' : 'en-US');
const items = o => (o.items || []).map(i => `<li>${esc(i.t)} × ${nf.format(i.qty)}</li>`).join('');
const card = o => `<div class="box"><p><b>${T.order} ${o.code}</b> <span class="bdg st-${o.status}">${T.st[o.status] || o.status}</span></p><ul>${items(o)}</ul><p>${T.total}: <b>${fm(o.total)}</b>${o.tracking ? `<br>${T.track}: <b dir="ltr">${esc(o.tracking)}</b>` : ''}</p></div>`;
async function run() {
  if (!getAuth()) { el.innerHTML = '<div class="box" id="lg"></div>'; return loginBox(document.getElementById('lg'), api, T, () => { const n = q.get('next'); if (n && n.startsWith('/')) location.href = n; else run(); }); }
  try {
    if (D.mode === 'result') {
      const code = q.get('code') || '', r = await api(`/api/collections/orders/records?filter=${encodeURIComponent(`code='${code.replace(/[^\w-]/g, '')}'`)}`), o = r.items[0];
      if (!o) { el.innerHTML = `<p class="empty">${T.err.not_found}</p>`; return; }
      if (o.status !== 'pending' && o.status !== 'failed') setCart({});
      const msg = o.status === 'pending' ? T.r_wait : o.status === 'failed' ? T.r_failed : T.r_paid;
      el.innerHTML = `<p class="${o.status === 'failed' ? 'er' : 'ok'}" role="status">${msg}</p>${card(o)}${['pending', 'failed'].includes(o.status) ? `<button class="btn" id="rt">${T.r_retry}</button>` : ''}<p><a href="${D.account}">${T.my_orders}</a></p>`;
      document.getElementById('rt')?.addEventListener('click', async ev => { ev.target.disabled = true; try { location.href = (await api('/api/gs/order/pay', { body: { code } })).pay_url; } catch (e) { ev.target.disabled = false; el.insertAdjacentHTML('afterbegin', `<p class="er">${errText(T, e)}</p>`); } });
    } else {
      const r = await api('/api/collections/orders/records?sort=-created&perPage=50');
      el.innerHTML = `<p><button class="lnk" id="lo">${T.logout}</button></p>${r.items.length ? r.items.map(o => card(o).replace('</p><ul>', ` <small>${df(o.created)}</small></p><ul>`)).join('') : `<p class="empty">${T.no_orders}</p>`}`;
      document.getElementById('lo').onclick = () => { setAuth(null); run(); };
    }
  } catch (e) { el.innerHTML = `<p class="er">${errText(T, e)}</p>`; if (!getAuth()) run(); }
}
run();
