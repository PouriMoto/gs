// کلاینت API (فقط نسخهٔ VPS). توکن ورود: localStorage gs-auth
const K = 'gs-auth';
export const getAuth = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
export const setAuth = a => { try { a ? localStorage.setItem(K, JSON.stringify(a)) : localStorage.removeItem(K); } catch {} };
export const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const errText = (T, e) => T.err[e.message] || T.err[String(e.status)] || T.err.net;
export function mk(base, T) {
  return async (path, o = {}) => {
    const a = getAuth(), h = {}; if (o.body) h['content-type'] = 'application/json'; if (a) h.authorization = a.token;
    let r; try { r = await fetch(base + path, { method: o.method || (o.body ? 'POST' : 'GET'), headers: h, body: o.body && JSON.stringify(o.body) }); } catch { throw Object.assign(new Error('net'), { status: 0 }); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { if (r.status === 401) setAuth(null); throw Object.assign(new Error(j.message || 'net'), { status: r.status, data: j.data || {} }); }
    return j;
  };
}
// فرم ورود دومرحله‌ای (موبایل ← کد پیامکی)
export function loginBox(box, api, T, done) {
  let phone = '';
  const f1 = () => { box.innerHTML = `<h3>${T.login_t}</h3><form><input name="p" type="tel" inputmode="tel" dir="ltr" placeholder="09xxxxxxxxx" autocomplete="tel" required aria-label="${T.phone}"/><button class="btn">${T.send_code}</button><p class="er" role="alert"></p></form>`;
    box.querySelector('form').onsubmit = async ev => { ev.preventDefault(); phone = ev.target.p.value; try { const r = await api('/api/gs/otp/request', { body: { phone } }); f2(r.dev_code); } catch (e) { box.querySelector('.er').textContent = errText(T, e); } }; };
  const f2 = dev => { box.innerHTML = `<h3>${T.login_t}</h3><form><input name="c" inputmode="numeric" dir="ltr" maxlength="5" autocomplete="one-time-code" placeholder="•••••" value="${dev || ''}" required aria-label="${T.code}"/><button class="btn">${T.enter}</button><button type="button" class="lnk" data-b>${T.back}</button><p class="er" role="alert"></p></form>`;
    box.querySelector('[data-b]').onclick = f1;
    box.querySelector('form').onsubmit = async ev => { ev.preventDefault(); try { const r = await api('/api/gs/otp/verify', { body: { phone, code: ev.target.c.value } }); setAuth({ token: r.token, name: r.record.name || '', phone: r.record.phone }); done(); } catch (e) { box.querySelector('.er').textContent = errText(T, e); } }; };
  f1();
}
