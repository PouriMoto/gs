import { ready, recipes, articles, products, plans, site, href, SITE_URL, L, money } from '../lib/data.mjs';
export const GET = () => {
  const s = site(), abs = p => new URL(href(p), SITE_URL).href;
  const sec = l => [`## ${l === 'fa' ? 'بازی‌ها (فارسی)' : 'Games (English)'}`,
    ...ready().map(g => `- [${g.tx[l].title}](${abs(`${l}/games/${g.id}/`)}): ${g.tx[l].subtitle}`),
    `## ${l === 'fa' ? 'دستور جلسه' : 'Agendas'}`, ...recipes().map(r => `- [${L(r, l).title}](${abs(`${l}/recipes/${r.id}/`)}): ${L(r, l).summary}`),
    `## ${l === 'fa' ? 'مقالات' : 'Articles'}`, ...articles().filter(a => a.tx[l]).map(a => `- [${a.tx[l].title}](${abs(`${l}/articles/${a.id}/`)}): ${a.tx[l].summary}`),
    `## ${l === 'fa' ? 'فروشگاه و قیمت‌ها' : 'Shop and pricing'}`, `- [${l === 'fa' ? 'فروشگاه' : 'Shop'}](${abs(`${l}/shop/`)}): ${products().length} products`, `- [${l === 'fa' ? 'قیمت‌ها' : 'Pricing'}](${abs(`${l}/pricing/`)}): ${plans().map(p => `${L(p, l).t} ${money(p.price, l)}`).join(' | ')}`].join('\n');
  const body = [`# ${L(s.name, 'en')}`, `> ${L(s.tagline, 'en')}. Free guides for collaboration games; full text: ${abs('llms-full.txt')}`, '', sec('fa'), '', sec('en'), ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
