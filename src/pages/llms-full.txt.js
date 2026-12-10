import { ready, site, L, gameMd, articles, recipes, recipeMin, games } from '../lib/data.mjs';
export const GET = () => {
  const s = site(), out = [`# ${L(s.name, 'en')}`, ''];
  for (const g of ready()) for (const l of ['fa', 'en']) out.push(`<!-- ${g.id} ${l} | ${g.minutes.join('-')} min | ${g.people.join('-')} people | stage: ${g.stage} -->`, gameMd(g, l), '');
  for (const l of ['fa', 'en']) {
    for (const r of recipes()) out.push(`<!-- agenda ${r.id} ${l} | ${recipeMin(r)} min -->`, `## ${L(r, l).title}`, L(r, l).summary, ...r.steps.map((x, i) => `${i + 1}. ${games().find(g => g.id === x.game).tx[l].title} (${x.min} min)`), '');
    for (const a of articles().filter(a => a.tx[l])) out.push(`<!-- article ${a.id} ${l} -->`, `## ${a.tx[l].title}`, a.tx[l].body, '');
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
