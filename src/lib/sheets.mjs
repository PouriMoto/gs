// قالب‌های کاربرگ: SVG با جاگیر {{key}} (متن از بلوک print: هر بازی). منبع واحد برای آنلاین + چاپ + محصول.
const K = '#2A1620', M = '#7A5A67', B = '#E3C4CF', W = 1414, H = 1000;
const t = (x, y, s, k, fill = K, w = 700) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${fill}">{{${k}}}</text>`;
const zone = (x, y, w, h, k) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="none" stroke="{{c}}" stroke-width="4" stroke-dasharray="14 10"/>` + t(x + w / 2, y + 40, 26, k, '{{c}}');
const cell = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="8 8"/>`;
const cells = (x, y, w, h, cw, ch, gap = 24) => { let o = ''; for (let j = 0; y + 56 + (j + 1) * ch + j * gap <= y + h - 16; j++) for (let i = 0; 16 + (i + 1) * cw + i * gap <= w - 16; i++) o += cell(x + 16 + i * (cw + gap) + (w - 32 - (Math.floor((w - 32 + gap) / (cw + gap)) * (cw + gap) - gap)) / 2, y + 56 + j * (ch + gap), cw, ch); return o; };
const T = {
  // n ستون (۲–۴)
  cols: ({ n = 3 }) => { const g = 24, w = (W - 80 - g * (n - 1)) / n; return Array.from({ length: n }, (_, i) => { const x = 40 + i * (w + g); return zone(x, 140, w, 780, `z${i + 1}`) + cells(x, 140, w, 780, Math.min(180, w - 40), 150); }).join(''); },
  // ماتریس ۲×۲ با محورها
  matrix: () => { const x0 = 120, y0 = 150, w = 580, h = 360; let o = ''; [[0, 0, 'z1'], [1, 0, 'z2'], [0, 1, 'z3'], [1, 1, 'z4']].forEach(([i, j, k]) => { o += zone(x0 + i * (w + 14), y0 + j * (h + 14), w, h, k) + cells(x0 + i * (w + 14), y0 + j * (h + 14), w, h, 150, 110); });
    return o + t(x0 + w + 7, 940, 24, 'x1', M) .replace(`x="${x0 + w + 7}"`, `x="${x0 + 300}"`) + t(x0 + w + 7 + 580, 940, 24, 'x2', M).replace(/x="\d+"/, `x="${x0 + w + 14 + 300}"`)
      + `<text transform="translate(80 ${y0 + 180}) rotate(-90)" font-size="24" font-weight="700" fill="${M}" text-anchor="middle">{{y2}}</text><text transform="translate(80 ${y0 + h + 14 + 180}) rotate(-90)" font-size="24" font-weight="700" fill="${M}" text-anchor="middle">{{y1}}</text>`; },
  // مرکز + n ناحیه اطراف (۴–۶)
  hub: ({ n = 4 }) => { let o = `<circle cx="707" cy="530" r="100" fill="none" stroke="{{c}}" stroke-width="4"/>` + t(707, 538, 26, 'z1', '{{c}}'); const wide = n <= 4, w = wide ? 620 : 406, pos = wide ? [[40, 140], [754, 140], [40, 670], [754, 670]] : [[40, 140], [504, 140], [968, 140], [40, 670], [504, 670], [968, 670]]; for (let i = 0; i < n; i++) { const [x, y] = pos[i]; o += zone(x, y, w, 250, `z${i + 2}`) + cells(x, y, w, 250, 150, 90); } return o; },
  // فهرست شماره‌دار (۵–۸ ردیف)
  list: ({ n = 6 }) => { let o = zone(40, 140, 1334, 780, 'z1'); const rh = 640 / n; for (let i = 0; i < n; i++) { const y = 200 + i * rh; o += `<circle cx="100" cy="${y + rh / 2 - 6}" r="22" fill="none" stroke="${K}" stroke-width="3"/><text x="100" y="${y + rh / 2 + 2}" font-size="22" font-weight="700" fill="${K}">${i + 1}</text><line x1="150" y1="${y + rh - 18}" x2="1340" y2="${y + rh - 18}" stroke="${B}" stroke-width="3"/>`; } return o; },
  // جریان افقی n گام (۳–۵)
  flow: ({ n = 4 }) => { const g = 18, w = (W - 80 - g * (n - 1)) / n; return Array.from({ length: n }, (_, i) => { const x = 40 + i * (w + g); return `<path d="M${x} 150h${w - 18}l18 40-18 40h-${w - 18}z" fill="{{c}}" opacity=".16" stroke="{{c}}" stroke-width="3"/>` + t(x + w / 2 - 6, 198, 26, `z${i + 1}`, K) + `<rect x="${x}" y="250" width="${w}" height="670" rx="20" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="14 10"/>` + cells(x, 210, w, 710, Math.min(170, w - 40), 140); }).join(''); },
  // طیف با دو سر
  spectrum: () => `<line x1="140" y1="260" x2="1274" y2="260" stroke="${K}" stroke-width="6" stroke-linecap="round"/><circle cx="140" cy="260" r="16" fill="{{c}}"/><circle cx="1274" cy="260" r="16" fill="{{c}}"/>` + t(140, 220, 28, 'z1', '{{c}}') + t(1274, 220, 28, 'z2', '{{c}}') + [0, 1, 2, 3, 4].map(i => `<line x1="${140 + i * 283.5}" y1="248" x2="${140 + i * 283.5}" y2="272" stroke="${K}" stroke-width="4"/>`).join('') + zone(40, 330, 1334, 590, 'z3') + cells(40, 330, 1334, 590, 180, 140),
  // قایق تندرو: باد بالا، قایق، لنگرها پایین
  boat: () => zone(40, 140, 1334, 250, 'z1') + cells(40, 140, 1334, 250, 170, 110) + `<path d="M470 520h474l-70 80H540z" fill="none" stroke="{{c}}" stroke-width="5" stroke-linejoin="round"/><path d="M707 420v100M707 430l130 70h-130z" fill="none" stroke="{{c}}" stroke-width="5" stroke-linejoin="round"/>` + t(707, 660, 26, 'z2', '{{c}}') + zone(40, 700, 1334, 220, 'z3') + cells(40, 700, 1334, 220, 170, 90, 20),
  // یک ناحیه بزرگ آزاد
  grid: () => zone(40, 140, 1334, 780, 'z1') + cells(40, 140, 1334, 780, 200, 150),
};
export const sheetKeys = s => { const n = s.n || 3, k = ['title', 'hint', 'footer']; const z = { cols: n, matrix: 4, hub: n + 1, list: 1, flow: n, spectrum: 3, boat: 3, grid: 1 }[s.tpl]; for (let i = 1; i <= z; i++) k.push('z' + i); if (s.tpl === 'matrix') k.push('x1', 'x2', 'y1', 'y2'); return k; };
export const sheetSvg = s => `<svg xmlns="http://www.w3.org/2000/svg" direction="{{dir}}" viewBox="0 0 ${W} ${H}" font-family="Vazirmatn,Tahoma,sans-serif" text-anchor="middle"><rect width="${W}" height="${H}" fill="#fff"/><rect x="12" y="12" width="1390" height="976" rx="28" fill="none" stroke="${K}" stroke-width="4"/>${t(707, 74, 44, 'title')}${t(707, 112, 22, 'hint', M, 400)}${T[s.tpl](s)}${t(707, 962, 18, 'footer', M, 400)}</svg>`;
export const watermark = txt => `<g opacity=".07" fill="${K}" font-size="64" font-weight="700" font-family="Tahoma,sans-serif" pointer-events="none">${Array.from({ length: 12 }, (_, i) => `<text x="${(i % 3) * 520 + (Math.floor(i / 3) % 2) * 260}" y="${Math.floor(i / 3) * 280 + 120}" transform="rotate(-20 707 500)">${txt}</text>`).join('')}</g>`;
