// سبد خرید سمت مرورگر (localStorage)؛ کلید gs-cart = { productId: qty }
const K = 'gs-cart';
export const getCart = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
export const setCart = c => { try { localStorage.setItem(K, JSON.stringify(c)); } catch {} badge(); document.dispatchEvent(new CustomEvent('cart')); };
const nf = () => new Intl.NumberFormat(document.documentElement.lang === 'fa' ? 'fa-IR' : 'en-US');
function badge() { const n = Object.values(getCart()).reduce((a, b) => a + b, 0); document.querySelectorAll('[data-cart-n]').forEach(e => { e.textContent = nf().format(n); e.hidden = !n; }); }
function toast(m) { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 1800); }
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const d = e.target.closest('.buy .qty [data-d]');
    if (d) { const i = d.closest('.qty').querySelector('input'); i.value = Math.max(1, Math.min(+i.max || 99, (+i.value || 1) + +d.dataset.d)); return; }
    const a = e.target.closest('[data-add]');
    if (a) { const q = Math.max(1, +a.closest('.buy').querySelector('input').value || 1), c = getCart(); c[a.dataset.id] = (c[a.dataset.id] || 0) + q; setCart(c); toast(document.body.dataset.added); }
  });
  badge();
}
