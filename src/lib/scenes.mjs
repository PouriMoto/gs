// تصاویر موقت خودمان (SVG، ۳۲۰×۲۰۰). با public/img/games/<id>/stepN.webp قابل‌تعویض‌اند. رنگ‌ها از متغیرهای CSS.
const K = 'var(--ink)', C = 'var(--c)', Y = ['#FFD966', '#9AD7C7', '#F6A6B8', '#A9C7F5'];
const st = (x, y, i, r = 0, w = 44) => `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="4" fill="${Y[i % 4]}" stroke="${K}" stroke-width="2" transform="rotate(${r} ${x + w / 2} ${y + w / 2})"/>`;
const dot = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C}" stroke="${K}" stroke-width="1.5"/>`;
const bd = `<rect x="10" y="12" width="300" height="176" rx="12" fill="var(--bg)" stroke="${K}" stroke-width="3"/>`;
const head = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--sf)" stroke="${K}" stroke-width="2.5"/>`;
const zones = (fill = false, gaps = false) => {
  const z = [[24, 26, 128, 60], [168, 26, 128, 60], [24, 98, 128, 54], [168, 98, 128, 54], [24, 156, 128, 26], [168, 156, 128, 26]];
  return z.map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${gaps && (i === 2 || i === 4) ? '#F2B705' : C}" stroke-width="2.5" stroke-dasharray="6 5"/>` +
    (fill && !(gaps && (i === 2 || i === 4)) ? st(x + 10, y + 6, i, i % 2 ? 4 : -4, 22) + (h > 40 ? st(x + 44, y + 12, i + 1, 3, 22) + st(x + 78, y + 6, i + 2, -3, 22) : '') : '') +
    (gaps && (i === 2 || i === 4) ? `<text x="${x + w / 2}" y="${y + h / 2 + 8}" font-size="24" font-weight="700" fill="#F2B705" text-anchor="middle">?</text>` : '')).join('') +
    `<circle cx="160" cy="92" r="22" fill="var(--bg)" stroke="${K}" stroke-width="2.5"/><circle cx="152" cy="87" r="2.6" fill="${K}"/><circle cx="168" cy="87" r="2.6" fill="${K}"/><path d="M151 98q9 8 18 0" fill="none" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>`;
};
const wall = () => bd + [[34, 30, 0, -3], [92, 34, 1, 2], [150, 30, 2, -2], [208, 34, 3, 3], [34, 92, 1, 2], [92, 96, 2, -3], [150, 92, 3, 2], [208, 96, 0, -2], [34, 150, 2, 0], [92, 150, 0, 3]].map(([x, y, i, r]) => st(x, y, i, r)).join('');
export const scenes = {
  wall,
  dots: () => bd + [0, 1, 2, 3, 4].map(i => dot(70 + i * 45, 70, 15)).join('') + `<path d="M48 108h224" stroke="${K}" stroke-width="2.5" stroke-dasharray="3 6" stroke-linecap="round"/>` + st(60, 126, 0, -3, 38) + st(141, 126, 1, 2, 38) + st(222, 126, 2, -2, 38),
  vote: () => bd + st(34, 34, 0, -3, 56) + st(122, 40, 1, 2, 56) + st(210, 34, 2, -2, 56) + st(76, 112, 3, 2, 56) + st(166, 116, 0, -3, 56) + [[46, 46], [60, 58], [72, 46], [136, 52], [150, 64], [224, 46], [238, 58], [250, 46], [262, 58], [90, 124], [102, 138], [180, 130]].map(([x, y]) => dot(x, y, 6)).join(''),
  rank: () => bd + [[1, 220], [2, 150], [3, 88]].map(([n, w], i) => `<circle cx="46" cy="${50 + i * 42}" r="14" fill="var(--bg)" stroke="${K}" stroke-width="2.5"/><text x="46" y="${56 + i * 42}" font-size="16" font-weight="700" fill="${K}" text-anchor="middle">${n}</text><rect x="72" y="${38 + i * 42}" width="${w}" height="24" rx="8" fill="${Y[i]}" stroke="${K}" stroke-width="2"/>`).join('') + [0, 1, 2, 3].map(i => dot(260 + (i % 2) * 18, 142 + Math.floor(i / 2) * 18, 7)).join(''),
  talk: () => bd + head(70, 120) + head(250, 120) + `<path d="M50 150q20-24 40 0z M230 150q20-24 40 0z" fill="var(--sf)" stroke="${K}" stroke-width="2.5"/><rect x="40" y="36" width="110" height="46" rx="14" fill="${Y[0]}" stroke="${K}" stroke-width="2.5"/><rect x="170" y="48" width="110" height="46" rx="14" fill="${Y[1]}" stroke="${K}" stroke-width="2.5"/><path d="M70 82l8 16 8-16M250 94l-6 14 14-12" fill="none" stroke="${K}" stroke-width="2.5"/>`,
  person: () => bd + `<circle cx="160" cy="88" r="52" fill="var(--sf)" stroke="${K}" stroke-width="3"/><circle cx="142" cy="78" r="5" fill="${K}"/><circle cx="178" cy="78" r="5" fill="${K}"/><path d="M138 102q22 20 44 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><rect x="104" y="150" width="112" height="24" rx="12" fill="${Y[0]}" stroke="${K}" stroke-width="2.5"/>`,
  question: () => bd + `<rect x="70" y="34" width="180" height="104" rx="26" fill="${Y[0]}" stroke="${K}" stroke-width="3"/><path d="M120 138l-8 28 34-28z" fill="${Y[0]}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><text x="160" y="112" font-size="76" font-weight="700" fill="#2B2A33" text-anchor="middle">?</text>`,
  zones: () => bd + zones(),
  fill: () => bd + zones(true),
  review: () => bd + zones(true, true),
  inperson: () => `<rect x="10" y="12" width="300" height="118" rx="10" fill="var(--bg)" stroke="${K}" stroke-width="3"/>` + [0, 1, 2, 3, 4].map(i => st(28 + i * 56, 28 + (i % 2) * 34, i, i % 2 ? 3 : -3, 38)).join('') + [70, 160, 250].map(x => head(x, 152, 12) + `<path d="M${x - 22} 194q22-34 44 0z" fill="${C}" stroke="${K}" stroke-width="2.5"/>`).join(''),
  online: () => `<rect x="44" y="18" width="232" height="140" rx="12" fill="var(--bg)" stroke="${K}" stroke-width="3"/><rect x="58" y="32" width="150" height="112" rx="6" fill="var(--sf)" stroke="${K}" stroke-width="2"/>` + [[70, 44, 0], [118, 48, 1], [160, 44, 2], [78, 92, 3], [126, 96, 0]].map(([x, y, i]) => st(x, y, i, 2, 30)).join('') + [0, 1, 2].map(i => `<rect x="220" y="${32 + i * 38}" width="42" height="32" rx="6" fill="var(--sf)" stroke="${K}" stroke-width="2"/>` + head(241, 44 + i * 38, 7)).join('') + `<path d="M20 176h280l-16 14H36z" fill="var(--sf)" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`
};
