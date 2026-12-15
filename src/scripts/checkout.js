import { getCart } from './cart.js';
import { mk, getAuth, loginBox, esc, errText } from './api.js';
const el = document.getElementById('co'), D = el.dataset, T = JSON.parse(D.t), P = JSON.parse(D.p), SH = JSON.parse(D.ship), PR = JSON.parse(D.prov), api = mk(D.api, T);
const nf = new Intl.NumberFormat(D.lang === 'fa' ? 'fa-IR' : 'en-US'), fm = n => nf.format(n) + ' ' + D.cur, K = 'gs-addr';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(K)) || {}; } catch {}
const S = { step: getAuth() ? 2 : 1, ship: SH[0].id, code: '', f: { name: saved.name || '', province: saved.province || '', city: saved.city || '', address: saved.address || '', postal: saved.postal || '' }, q: null, err: '' };
const cart = () => Object.fromEntries(Object.entries(getCart()).filter(([i]) => P[i]));
async function quote() { try { S.q = await api('/api/gs/quote', { body: { items: cart(), ship: S.ship, code: S.code } }); S.err = ''; } catch (e) { S.q = null; S.err = errText(T, e) + (e.data?.id && P[e.data.id] ? ` (${P[e.data.id].t})` : ''); if (e.message === 'bad_discount') S.code = ''; } }
const stp = () => `<ol class="stp">${[T.s1, T.s2, T.s3].map((t, i) => `<li class="${S.step === i + 1 ? 'on' : S.step > i + 1 ? 'dn' : ''}">${i + 1}. ${t}</li>`).join('')}</ol>`;
const shipOf = id => SH.find(s => s.id === id);
function side() { const c = cart(), q = S.q; return `<aside class="box"><h3>${T.items}</h3><ul class="sl">${Object.entries(c).map(([i, n]) => `<li><span>${esc(P[i].t)} × ${nf.format(n)}</span><b>${fm(P[i].price * n)}</b></li>`).join('')}</ul>${q ? `<dl class="tot"><dt>${T.subtotal}</dt><dd>${fm(q.sub)}</dd><dt>${T.shipping_l}</dt><dd>${q.ship ? fm(q.ship) : T.free}</dd>${q.disc ? `<dt>${T.discount_l}</dt><dd>−${fm(q.disc)}</dd>` : ''}<dt>${T.total}</dt><dd class="gt">${fm(q.total)}</dd></dl>` : ''}</aside>`; }
async function draw() {
  if (!Object.keys(cart()).length) { el.innerHTML = `<p class="empty">${T.empty}</p><a class="btn" href="${D.shop}">${T.shop}</a>`; return; }
  if (S.step === 1) { el.innerHTML = `${stp()}<div class="co"><div class="box" id="lg"></div>${side()}</div>`; loginBox(document.getElementById('lg'), api, T, async () => { S.step = 2; await quote(); draw(); }); await quote(); if (S.step === 1) el.querySelector('aside').outerHTML = side(); return; }
  if (!S.q && !S.err) await quote();
  const f = S.f, e = S.err ? `<p class="er" role="alert">${S.err}</p>` : '';
  if (S.step === 2) {
    el.innerHTML = `${stp()}<div class="co"><form class="box" id="fm"><label>${T.name}<input name="name" value="${esc(f.name)}" required/></label>
      <div class="row"><label>${T.province}<select name="province"><option value=""></option>${PR.map(p => `<option${p === f.province ? ' selected' : ''}>${p}</option>`).join('')}</select></label><label>${T.city}<input name="city" value="${esc(f.city)}"/></label></div>
      <label>${T.address}<textarea name="address" rows="3">${esc(f.address)}</textarea></label><label>${T.postal}<input name="postal" dir="ltr" inputmode="numeric" maxlength="10" value="${esc(f.postal)}"/></label>
      <fieldset><legend>${T.ship_t}</legend>${SH.map(s => `<label class="rd"><input type="radio" name="ship" value="${s.id}"${s.id === S.ship ? ' checked' : ''}/><span><b>${s.t}</b> <small>${s.d}</small></span><em>${s.price ? fm(s.price) : T.free}</em></label>`).join('')}</fieldset>${e}<button class="btn">${T.next}</button></form>${side()}</div>`;
    const fm_ = document.getElementById('fm');
    fm_.ship.forEach?.(r => r.onchange = async () => { S.ship = fm_.ship.value; await quote(); el.querySelector('aside').outerHTML = side(); });
    fm_.onsubmit = async ev => { ev.preventDefault(); const d = new FormData(fm_); S.ship = d.get('ship'); for (const k of Object.keys(S.f)) S.f[k] = String(d.get(k) || '').trim(); try { localStorage.setItem(K, JSON.stringify(S.f)); } catch {} await quote(); if (!S.err) S.step = 3; draw(); };
    return;
  }
  el.innerHTML = `${stp()}<div class="co"><div class="box"><p><b>${esc(f.name)}</b>${shipOf(S.ship).pickup ? '' : ` — ${esc(f.province)}، ${esc(f.city)}، ${esc(f.address)}`}</p><form id="dc" class="row"><label>${T.discount}<input name="c" dir="ltr" value="${esc(S.code)}"/></label><button class="btn">${T.apply}</button></form>${e}
      <button class="btn" id="pay">${T.pay}</button> <button class="lnk" id="bk">${T.back}</button></div>${side()}</div>`;
  document.getElementById('bk').onclick = () => { S.step = 2; draw(); };
  document.getElementById('dc').onsubmit = async ev => { ev.preventDefault(); S.code = ev.target.c.value.trim(); await quote(); draw(); };
  document.getElementById('pay').onclick = async ev => { ev.target.disabled = true; ev.target.textContent = T.paying;
    try { const r = await api('/api/gs/order', { body: { items: cart(), ship: S.ship, code: S.code, lang: D.lang, ...S.f } }); location.href = r.pay_url; }
    catch (x) { S.err = errText(T, x) + (x.data?.id && P[x.data.id] ? ` (${P[x.data.id].t})` : ''); if (x.status === 401) S.step = 1; draw(); } };
}
draw();
