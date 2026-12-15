import { mk, getAuth, esc, errText } from './api.js';
const el = document.getElementById('rv'); if (el) {
  const D = el.dataset, T = JSON.parse(D.t), api = mk(D.api, T), nf = new Intl.NumberFormat(D.lang === 'fa' ? 'fa-IR' : 'en-US');
  const star = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const load = async () => { try { const r = await api(`/api/collections/reviews/records?perPage=30&sort=-created&filter=${encodeURIComponent(`game='${D.game}'`)}`);
    document.getElementById('rvl').innerHTML = r.items.length ? r.items.map(x => `<li><b>${esc(x.name)}</b> <span class="star" aria-label="${nf.format(x.rating)}/${nf.format(5)}">${star(x.rating)}</span><p>${esc(x.text)}</p></li>`).join('') : `<li class="empty">${T.rv_none}</li>`; } catch {} };
  el.innerHTML = `<ul class="rvl" id="rvl"></ul><div id="rvf"></div>`;
  const form = () => { const f = document.getElementById('rvf');
    if (!getAuth()) { f.innerHTML = `<a class="btn" href="${D.account}?next=${encodeURIComponent(location.pathname + '#reviews')}">${T.rv_login}</a>`; return; }
    f.innerHTML = `<form class="box"><label>${T.rv_rate}<select name="r">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${star(n)}</option>`).join('')}</select></label><textarea name="t" rows="3" maxlength="600" placeholder="${T.rv_ph}" required></textarea><button class="btn">${T.rv_send}</button><p class="er" role="alert"></p></form>`;
    f.querySelector('form').onsubmit = async ev => { ev.preventDefault(); try { await api('/api/gs/review', { body: { game: D.game, rating: +ev.target.r.value, text: ev.target.t.value } }); f.innerHTML = `<p class="ok">${T.rv_ok}</p>`; } catch (e) { f.querySelector('.er').textContent = errText(T, e); } }; };
  load(); form();
}
