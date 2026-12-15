import { LANGS, ready, hasPrint, printSvg } from '../../../lib/data.mjs';
export const getStaticPaths = () => LANGS.flatMap(lang => ready().filter(hasPrint).map(g => ({ params: { lang, id: g.id }, props: { g } })));
export const GET = ({ params, props }) => new Response(printSvg(props.g, params.lang, true), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
