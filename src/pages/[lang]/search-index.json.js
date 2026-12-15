import { LANGS, ready, articles, recipes, products, href } from '../../lib/data.mjs';
import { norm } from '../../lib/norm.mjs';
export const getStaticPaths = () => LANGS.map(lang => ({ params: { lang } }));
export const GET = ({ params: { lang: l } }) => {
  const e = (k, p, t, s, extra = '') => ({ k, u: href(`${l}/${p}/`), t, s, q: norm(`${t} ${s} ${extra}`) });
  const list = [
    ...ready().map(g => e('game', `games/${g.id}`, g.tx[l].title, g.tx[l].subtitle, g.tx[l].answer)),
    ...recipes().map(r => e('recipe', `recipes/${r.id}`, r[l].title, r[l].summary)),
    ...articles().map(a => e('article', `articles/${a.id}`, a.tx[l].title, a.tx[l].summary)),
    ...products().map(p => e('product', `shop/${p.id}`, p[l].t, p[l].d)),
  ];
  return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } });
};
