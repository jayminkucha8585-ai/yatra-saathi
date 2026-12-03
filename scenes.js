// ---------- Detailed background scenes: one per theme (Classic, Mountains, Beach, Heritage, Wildlife), day in light mode, night in dark mode ----------
(() => {
const root = document.documentElement;
// small seeded random so the stars stay in the same place every time
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const W = 400, H = 860;

// ---- shared pieces ----
const sky = (c) => `<linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join("")}</linearGradient><rect width="${W}" height="${H}" fill="url(#ssky)"/>`;
const stars = (n, seed, maxY = 430) => { const r = rnd(seed); let o = ""; for(let i = 0; i < n; i++){ const s = [.4, .5, .6, .7, .9, 1.2][r() * 6 | 0]; o += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * maxY).toFixed(1)}" r="${s}" fill="#fff" opacity="${(.35 + r() * .65).toFixed(2)}"/>` }
  return o + [[90, 330], [330, 380], [250, 300]].map(([x, y]) => `<path d="M${x} ${y - 5}L${x + 1.2} ${y - 1.2}L${x + 5} ${y}L${x + 1.2} ${y + 1.2}L${x} ${y + 5}L${x - 1.2} ${y + 1.2}L${x - 5} ${y}L${x - 1.2} ${y - 1.2}Z" fill="#fff" class="tw" style="animation-delay:${(x % 7) * .4}s"/>`).join("") };
const shooting = `<path d="M300 250L360 222" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><path d="M300 250L345 229" stroke="#BFD4FF" stroke-width="3" stroke-linecap="round" opacity=".25"/>`;
const aurora = `<linearGradient id="saur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3FE0B0" stop-opacity="0"/><stop offset=".3" stop-color="#3FE0B0" stop-opacity=".22"/><stop offset=".6" stop-color="#6FA8FF" stop-opacity=".18"/><stop offset="1" stop-color="#B07CFF" stop-opacity="0"/></linearGradient>
  <path d="M-20 230C80 150 160 260 250 190S380 170 430 210L430 260C350 230 300 300 220 250S60 260-20 290Z" fill="url(#saur)" filter="url(#sblur)"/>
  <ellipse cx="200" cy="170" rx="260" ry="38" transform="rotate(-25 200 170)" fill="#9DB7FF" opacity=".07" filter="url(#sblur)"/>`;
const defs = `<filter id="sblur"><feGaussianBlur stdDeviation="6"/></filter><radialGradient id="sglow"><stop offset="0" stop-color="#FFE9B8" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></radialGradient>
  <radialGradient id="sfire"><stop offset="0" stop-color="#FFB45A" stop-opacity=".7"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient>
  <radialGradient id="ssun"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".9"/><stop offset=".4" stop-color="#FFD27A" stop-opacity=".35"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>`;
const moon = (x = 215, y = 88, bg = "#14284A") => `<circle cx="${x}" cy="${y}" r="34" fill="url(#sglow)"/><path d="M${x + 7} ${y - 12}A13 13 0 1 0 ${x + 13} ${y + 8}A11 11 0 1 1 ${x + 7} ${y - 12}Z" fill="#F6E7BD"/>`;
const sun = (x = 215, y = 92, c = "#FFD27A") => `<circle cx="${x}" cy="${y}" r="60" fill="url(#ssun)"/><circle cx="${x}" cy="${y}" r="16" fill="${c}"/>`;
const clouds = (c, op, list = [[60, 470, 1], [320, 440, .8], [200, 520, .7]]) => list.map(([x, y, s]) => `<g opacity="${op}" fill="${c}" transform="translate(${x} ${y}) scale(${s})"><ellipse rx="40" ry="9"/><ellipse cx="18" cy="-6" rx="22" ry="9"/><ellipse cx="-16" cy="-4" rx="18" ry="7"/></g>`).join("");
const birds = (c, x = 120, y = 400) => `<g fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" opacity=".7"><path d="M${x} ${y}l5 3 5-3M${x + 20} ${y - 10}l4 2.5 4-2.5M${x - 12} ${y + 12}l3.5 2 3.5-2"/></g>`;
const pines = (y, col, hmin, hmax, seed) => { const r = rnd(seed); let d = "", x = -8; while(x < W + 10){ const h = hmin + r() * (hmax - hmin), w = h * .38; d += `M${x.toFixed(1)} ${y}L${(x + w).toFixed(1)} ${(y - h).toFixed(1)}L${(x + 2 * w).toFixed(1)} ${y}Z`; x += 5 + r() * 7 } return `<path d="${d}" fill="${col}"/>` };
const tent = (x, y, c1, c2, fire) => `${fire ? `<circle cx="${x + 52}" cy="${y - 20}" r="30" fill="url(#sfire)"/>` : ""}<path d="M${x} ${y}L${x + 26} ${y - 42}L${x + 52} ${y}Z" fill="${c1}"/><path d="M${x + 26} ${y - 42}V${y}H${x + 18}Z" fill="${c2}"/><path d="M${x + 22} ${y}L${x + 26} ${y - 18}L${x + 30} ${y}Z" fill="#3A1A10"/>
  ${fire ? `<path d="M${x + 46} ${y}l6-12 6 12z" fill="#FFB24A"/><path d="M${x + 49} ${y}l3-7 3 7z" fill="#FFE08A"/><path d="M${x + 42} ${y + 1}h20" stroke="#5A3A26" stroke-width="2.5" stroke-linecap="round"/>` : ""}`;
const svgWrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;

// ---- palettes: day / night ----
const P = {
  classic: {d: {sky: ["#BFD9EA", "#DCEBEE", "#F2EEE3", "#E9EFE6"], far: "#A9C3CF", snow: "#fff", mid: "#8FB2AE", pine: "#7EA197", ground: "#86A79A", lake: ["#9CC7D0", "#7FAFB8"], fg: "#5F8478", base: "#E8EFE7", cloud: "#fff", bird: "#5C7480", temple: "#6F9590"},
            n: {sky: ["#0B1630", "#14284A", "#1B3E50", "#173238", "#0C1417"], far: "#3A6178", snow: "#DCE7EF", mid: "#1F4652", pine: "#173840", ground: "#163238", lake: ["#1E4A5A", "#0C1A20"], fg: "#0F2328", base: "#0C1417", cloud: "#C9D8F0", bird: "#9FB7C6", temple: "#173A42"}},
  hike: {d: {sky: ["#A9D2E6", "#D2E8EC", "#EEF1E6", "#E3EBDF"], far: "#9DB8C8", snow: "#fff", mid: "#7FA796", pine: "#5E8A6E", ground: "#6E9A7A", fg: "#3F6B50", base: "#E6EDE2", cloud: "#fff", bird: "#4C6470", trail: "#B98C5A"},
          n: {sky: ["#0A1430", "#13284A", "#1A3A4E", "#152E33", "#0C1416"], far: "#34566E", snow: "#D8E4EE", mid: "#1D4448", pine: "#143530", ground: "#123028", fg: "#0C2018", base: "#0C1416", cloud: "#C9D8F0", bird: "#9FB7C6", trail: "#8A6A44"}},
  beach: {d: {sky: ["#9ED3EA", "#C8E6EF", "#F6EBD8", "#F3E6CE"], sea: ["#58B5C4", "#2E8FA3"], wave: "#fff", sand: "#EBD3A6", sand2: "#DDBF8A", palm: "#3F7F64", trunk: "#8B6A45", base: "#F2E4C8", cloud: "#fff", bird: "#4D6A78", boat: "#fff", light: "#fff"},
           n: {sky: ["#0A1634", "#16305A", "#284B6E", "#2A4458", "#141E22"], sea: ["#1D4A66", "#0E2A3C"], wave: "#9FC3E0", sand: "#3E4A4E", sand2: "#323C3F", palm: "#12302A", trunk: "#2A2520", base: "#141E22", cloud: "#C9D8F0", bird: "#9FB7C6", boat: "#C9D3DE", light: "#FFE08A"}},
  heritage: {d: {sky: ["#F6D7B8", "#F8E6CF", "#F8EFE4", "#F3E7D6"], far: "#E6C2A8", mid: "#D3A088", near: "#BE8670", wall: "#C99878", base: "#F1E3D0", cloud: "#fff", bird: "#7A5A50", kite: ["#E2574C", "#F2B53A", "#3F8FD2", "#3FAF6F"], flag: "#E8A04A"},
              n: {sky: ["#1A1238", "#2E1F4E", "#4A2F58", "#3B2A40", "#160F18"], far: "#4A3552", mid: "#3A2842", near: "#2C1E33", wall: "#271A2D", base: "#160F18", cloud: "#D9C8E8", bird: "#C9B3D6", kite: ["#E2574C", "#F2B53A", "#3F8FD2", "#3FAF6F"], flag: "#E8A04A"}},
  wild: {d: {sky: ["#F4D9A8", "#F2E6C4", "#EEF0DE", "#E4EAD6"], far: "#C3D7B6", mid: "#9DB98D", near: "#7C9E6D", tree: "#5F7F4E", grass: "#8FAE6E", river: ["#9CCAD0", "#7FB0B8"], animal: "#4E5A3E", base: "#E3E8D2", cloud: "#fff", bird: "#5A6A4E"},
          n: {sky: ["#0C1A2A", "#16304A", "#243F48", "#1E3530", "#0E1614"], far: "#2E4A44", mid: "#22403A", near: "#1A332C", tree: "#122820", grass: "#17302A", river: ["#1E4450", "#0E2229"], animal: "#0A1410", base: "#0E1614", cloud: "#C9D8F0", bird: "#9FB7C6"}}
};

// ---- the five scenes ----
const S = {
classic: (c, night) => sky(c.sky) + (night ? aurora + stars(150, 7) + shooting + moon() : sun() ) + clouds(c.cloud, night ? .18 : .7) + birds(c.bird)
  + `<path d="M0 560L45 520L80 540L135 455L185 520L230 480L270 510L325 430L370 500L400 480V860H0Z" fill="${c.far}" opacity=".9"/>
  <path d="M135 455L121 475L130 472L136 480L142 472L151 476ZM325 430L311 451L319 448L326 457L332 448L340 452ZM230 480L221 492L228 490L233 496L238 490L243 493Z" fill="${c.snow}" opacity=".8"/>
  <path d="M0 610L60 565L110 590L170 540L240 600L300 560L360 595L400 570V860H0Z" fill="${c.mid}"/>
  <g fill="${c.temple}"><path d="M262 585v-22h6v-6l5-10 5 10v6h6v22z"/><path d="M273 541v-6h1v6z"/></g><path d="M273 535l6 2-6 2z" fill="#E8A04A"/>
  ${pines(640, c.pine, 18, 34, 3)}<path d="M0 640Q100 625 200 640T400 632V860H0Z" fill="${c.ground}"/>
  <linearGradient id="slake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.lake[0]}"/><stop offset="1" stop-color="${c.lake[1]}"/></linearGradient>
  <path d="M0 690Q200 675 400 690V780Q200 795 0 780Z" fill="url(#slake)"/>
  <g stroke="${night ? "#F6E7BD" : "#fff"}" stroke-linecap="round" opacity=".5"><path d="M200 700h24" stroke-width="2"/><path d="M195 712h34" stroke-width="1.5"/><path d="M203 724h18"/><path d="M199 736h26"/></g>
  ${pines(800, c.fg, 40, 70, 9)}${tent(40, 790, "#C9693A", "#8E4524", night)}<rect y="790" width="${W}" height="${H - 790}" fill="${c.base}"/>`,

hike: (c, night) => sky(c.sky) + (night ? aurora + stars(160, 11) + shooting + moon() : sun(300, 110)) + clouds(c.cloud, night ? .15 : .75, [[70, 300, .9], [330, 360, .7]]) + birds(c.bird, 90, 250)
  // big snowy peaks
  + `<path d="M-10 520L60 380L100 430L170 250L230 380L270 330L330 190L410 400V860H-10Z" fill="${c.far}"/>
  <path d="M170 250L148 300L162 292L172 306L182 290L196 298ZM330 190L306 240L320 232L331 248L342 230L356 240ZM60 380L46 406L56 402L62 410L68 402L78 408Z" fill="${c.snow}"/>
  <path d="M330 190v-26" stroke="${night ? "#C9D3DE" : "#5A4A3A"}" stroke-width="1.5"/><path d="M330 164l14 5-14 5z" fill="#E2574C"/>
  <path d="M-10 600L50 520L110 570L190 470L260 560L320 500L410 580V860H-10Z" fill="${c.mid}"/>
  <path d="M120 760L150 720L120 690L170 650L140 620L190 590" fill="none" stroke="${c.trail}" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round" opacity=".8"/>
  ${pines(660, c.pine, 22, 40, 5)}<path d="M-10 660Q120 640 240 662T410 650V860H-10Z" fill="${c.ground}"/>
  ${pines(800, c.fg, 45, 80, 13)}${tent(250, 792, "#E07B3C", "#A04E22", night)}${tent(60, 795, "#3F8FD2", "#2A6496", false)}
  <rect y="792" width="${W}" height="${H - 792}" fill="${c.base}"/>`,

beach: (c, night) => sky(c.sky) + (night ? stars(130, 21, 380) + shooting + moon(300, 120) : sun(300, 330, "#FFC86B")) + clouds(c.cloud, night ? .15 : .8, [[80, 200, 1], [260, 160, .7]]) + birds(c.bird, 150, 260)
  + `<linearGradient id="ssea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sea[0]}"/><stop offset="1" stop-color="${c.sea[1]}"/></linearGradient>
  <rect y="400" width="${W}" height="260" fill="url(#ssea)"/>
  <g stroke="${night ? "#F6E7BD" : "#FFF4D6"}" stroke-linecap="round" opacity=".6"><path d="M285 420h30" stroke-width="3"/><path d="M278 440h44" stroke-width="2.5"/><path d="M288 462h24" stroke-width="2"/><path d="M282 486h36" stroke-width="1.5"/><path d="M292 512h16"/></g>
  ${[430, 470, 520, 580, 630].map((y, i) => `<path d="M0 ${y}${Array.from({length: 10}, () => "q20-6 40 0").join("")}" fill="none" stroke="${c.wave}" stroke-opacity="${.35 + i * .08}" stroke-width="1.6"/>`).join("")}
  <g transform="translate(90 440)"><path d="M0 18h46l-8 10H8z" fill="${night ? "#6A4A3A" : "#B5643A"}"/><path d="M22 18V-22L46 14H22z" fill="${c.boat}"/><path d="M20 18V-12L2 14z" fill="${c.boat}" opacity=".85"/></g>
  <g transform="translate(355 395)"><path d="M-8 0h16l-4-60h-8z" fill="#fff"/><path d="M-8 -14h16v-8h-16zM-6 -38h12v-8h-12z" fill="#E2574C"/><path d="M-6 -60h12v-8h-12z" fill="#333"/><circle cy="-64" r="3" fill="${c.light}"/>${night ? `<path d="M0 -64L-120 -90L-120 -40Z" fill="#FFE08A" opacity=".12"/>` : ""}</g>
  <path d="M0 640Q100 610 200 630T400 620V860H0Z" fill="${c.sand}"/><path d="M0 700Q120 680 240 700T400 692V860H0Z" fill="${c.sand2}"/>
  <path d="M0 640Q100 610 200 630T400 620" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>
  ${[[30, 820, 1.2], [370, 800, 1], [330, 830, .8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0c3-60 8-110 22-150h5c-12 38-17 88-19 150z" fill="${c.trunk}"/><g fill="${c.palm}"><path d="M24-150c-24-20-62-16-80 4 26-6 52-4 80-4zM26-150c16-28 56-36 80-16-28 0-56 8-80 16zM25-148c-4 24-28 44-52 48 12-24 32-40 52-48zM26-150c20 12 36 36 36 56-16-16-28-36-36-56zM24-150c-10-24-4-50 16-62-6 22-10 42-16 62z"/></g></g>`).join("")}
  <g transform="translate(180 760)"><path d="M0 0v-46" stroke="#7A5A40" stroke-width="2.5"/><path d="M-34-40a34 18 0 0 1 68 0z" fill="#E2574C"/><path d="M-12-40a12 18 0 0 1 24 0z" fill="#F7F0E0"/></g>
  <path d="M250 790l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7-5.5-4.5 7-.5z" fill="#F08A5D"/>
  <rect y="830" width="${W}" height="30" fill="${c.base}"/>`,

heritage: (c, night) => sky(c.sky) + (night ? stars(120, 31, 360) + moon(215, 88) : sun(215, 110, "#F6B85E")) + clouds(c.cloud, night ? .14 : .7, [[70, 260, .9], [320, 300, .8]]) + birds(c.bird, 300, 220)
  // kites (Uttarayan)
  + `${[[70, 170, 0, -12], [330, 210, 1, 10], [130, 330, 2, -6], [280, 360, 3, 14]].map(([x, y, k, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0-14L11 0L0 14L-11 0Z" fill="${c.kite[k]}" opacity="${night ? .55 : .9}"/><path d="M0 14q6 16-4 30q-8 12 2 26" fill="none" stroke="${night ? "#C9B3D6" : "#8A6A5A"}" stroke-width=".8" opacity=".6"/></g>`).join("")}
  ${night ? "" : `<g transform="translate(60 450)"><ellipse rx="20" ry="24" fill="#E2574C"/><path d="M-20 0h40M-14-16h28M-14 16h28" stroke="#F2B53A" stroke-width="3"/><path d="M-8 24l3 14h10l3-14" fill="none" stroke="#7A5A40"/><rect x="-6" y="38" width="12" height="8" fill="#8B6A45"/></g>`}
  <g fill="${c.far}"><path d="M0 560v-60h20v-20h-6l16-30 16 30h-6v20h20v60z"/><path d="M110 560v-70a40 40 0 0 1 80 0v70z"/><path d="M148 420h4v-20h-4z"/><path d="M200 560v-40h16v-90h8l4-10 4 10h8v90h16v40z"/><path d="M300 560v-80l20-40 20 40v80z"/><path d="M318 440h4v-16h-4z"/></g>
  <g fill="${c.mid}"><path d="M20 610V540c0-30 14-44 22-60 8 16 22 30 22 60v70z"/><path d="M40 480h4v-12h-4z"/><path d="M150 610v-50a30 30 0 0 1 60 0v50z"/><path d="M178 530h4v-14h-4z"/><path d="M100 610v-40h20v40zM240 610v-40h20v40z"/></g>
  <path d="M42 468l8 3-8 3z" fill="${c.flag}"/>
  <path d="M260 640v-70h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v70z" fill="${c.near}"/>
  <path d="M0 640h400v220H0z" fill="${c.wall}"/>
  ${[0, 1, 2, 3, 4].map(i => `<path d="M${20 + i * 80} 760v-70a30 30 0 0 1 60 0v70z" fill="${night ? "#120B14" : "#A8775E"}" opacity=".7"/>`).join("")}
  ${[30, 90, 150, 210, 270, 330, 375].map(x => `<g transform="translate(${x} 790)"><path d="M-9 0q9 9 18 0z" fill="#B5643A"/>${night ? `<circle cy="-8" r="9" fill="url(#sfire)"/>` : ""}<path d="M0-12c3 4 3 8 0 10-3-2-3-6 0-10z" fill="#FFC14A"/></g>`).join("")}
  <rect y="796" width="${W}" height="${H - 796}" fill="${c.base}"/>`,

wild: (c, night) => sky(c.sky) + (night ? stars(140, 41) + shooting + moon(320, 110) : sun(90, 300, "#F7C36A")) + clouds(c.cloud, night ? .15 : .7, [[250, 220, 1], [90, 380, .7]]) + birds(c.bird, 230, 300)
  + `<path d="M0 520Q90 470 190 500T400 480V860H0Z" fill="${c.far}"/>
  ${[[300, 520, 1.4], [70, 532, 1], [360, 540, .8]].map(([x, y, s]) => `<g fill="${c.mid}" transform="translate(${x} ${y}) scale(${s})"><path d="M-1 0h2l1-18h-4z"/><path d="M-22-18c6-8 38-8 44 0z"/></g>`).join("")}
  <path d="M0 580Q120 550 240 572T400 560V860H0Z" fill="${c.mid}"/>
  <!-- elephant -->
  <g fill="${c.animal}" transform="translate(255 600)"><ellipse rx="30" ry="18"/><circle cx="-28" cy="-6" r="12"/><path d="M-38-2c-6 10-4 22 2 26l4-2c-4-6-4-14 0-20z"/><rect x="-22" y="8" width="8" height="18"/><rect x="-6" y="10" width="8" height="16"/><rect x="10" y="10" width="8" height="16"/><rect x="20" y="6" width="8" height="18"/><ellipse cx="-20" cy="-6" rx="8" ry="10" opacity=".7"/></g>
  <g fill="${c.animal}" transform="translate(300 612) scale(.55)"><ellipse rx="30" ry="18"/><circle cx="-28" cy="-6" r="12"/><path d="M-38-2c-6 10-4 22 2 26l4-2c-4-6-4-14 0-20z"/><rect x="-22" y="8" width="8" height="18"/><rect x="18" y="8" width="8" height="18"/></g>
  <linearGradient id="sriv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.river[0]}"/><stop offset="1" stop-color="${c.river[1]}"/></linearGradient>
  <path d="M400 640C300 650 260 680 200 700S60 740 0 760V800C80 780 150 760 220 735S320 690 400 680Z" fill="url(#sriv)"/>
  <!-- deer -->
  <g fill="${c.animal}" transform="translate(80 650)"><ellipse rx="16" ry="8"/><path d="M12-4l8-14 5 2-6 14z"/><circle cx="22" cy="-18" r="4"/><path d="M22-22l-3-9M22-22l4-9M19-28l-4-2M25-28l4-2" stroke="${c.animal}" stroke-width="1.2" fill="none"/><rect x="-12" y="5" width="3" height="14"/><rect x="-5" y="5" width="3" height="14"/><rect x="5" y="5" width="3" height="14"/><rect x="11" y="5" width="3" height="14"/></g>
  <!-- lion resting on a rock (Gir) -->
  <g transform="translate(320 760)"><path d="M-40 10q10-30 50-28q36 2 40 28z" fill="${night ? "#2A3A34" : "#A79A84"}"/><g fill="${night ? "#0A1410" : "#B8873E"}"><ellipse cx="6" cy="-20" rx="22" ry="9"/><circle cx="-16" cy="-26" r="11"/><circle cx="-16" cy="-26" r="7" fill="${night ? "#0A1410" : "#D9A65A"}"/><path d="M28-20q10 0 10-10" stroke="${night ? "#0A1410" : "#B8873E"}" stroke-width="2.5" fill="none"/></g></g>
  ${pines(800, c.tree, 30, 55, 17).replace(/fill="[^"]+"/, `fill="${c.tree}"`)}
  <g stroke="${c.grass}" stroke-width="2" stroke-linecap="round">${Array.from({length: 40}, (_, i) => `<path d="M${i * 10 + 3} 820l${(i % 3) - 1} -12"/>`).join("")}</g>
  <rect y="815" width="${W}" height="${H - 815}" fill="${c.base}"/>`
};
YS.SCENES = {S, P};

// ---- put the scene behind the app ----
const box = document.createElement("div"); box.id = "ysScene"; box.setAttribute("aria-hidden", "true"); document.body.prepend(box);
const st = document.createElement("style"); st.id = "ysSceneCss"; st.textContent = `
#ysScene{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}#ysScene svg{width:100%;height:100%;display:block}
#ysScene::after{content:"";position:absolute;inset:0;background:rgba(255,255,255,.28)}html.ys-dark #ysScene::after{background:rgba(8,14,18,.18)}
html.ys-scene,html.ys-scene[class]{background:var(--ysbase)!important}html.ys-scene[class] body{background:transparent!important}
html.ys-scene .app{position:relative;z-index:0}
html.ys-scene #v-home .tiles{background:linear-gradient(180deg,rgba(255,255,255,.45),rgba(255,255,255,.25))!important;-webkit-backdrop-filter:blur(6px)!important;backdrop-filter:blur(6px)!important}
html.ys-scene.ys-dark #v-home .tiles{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(12,20,23,.3))!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border-color:rgba(255,255,255,.12)!important;box-shadow:none!important}
html.ys-scene.ys-dark #v-home .tiles button,html.ys-scene.ys-dark header h1,html.ys-scene.ys-dark #status{text-shadow:0 1px 3px rgba(0,0,0,.85)}
html.ys-scene:not(.ys-dark) #v-home .tiles button,html.ys-scene:not(.ys-dark) header h1{text-shadow:0 1px 2px rgba(255,255,255,.8)}
html.ys-scene.ys-dark nav{background:rgba(14,24,28,.9)!important}html.ys-scene:not(.ys-dark) nav{background:rgba(255,255,255,.82)!important}`;
document.head.appendChild(st);

let last = "";
const draw = () => {
  const k = S[root.dataset.tt] ? root.dataset.tt : "classic", night = root.classList.contains("ys-dark"), key = k + night;
  if(key === last) return; last = key;
  const c = P[k][night ? "n" : "d"];
  box.innerHTML = svgWrap(S[k](c, night));
  root.style.setProperty("--ysbase", c.base);
  root.classList.add("ys-scene");
};

// ---------- live weather on top of the scene: rain, storm, snow, clouds, fog ----------
const wx = document.createElement("div"); wx.id = "ysWx"; wx.setAttribute("aria-hidden", "true"); box.after(wx);
const wcss = document.createElement("style"); wcss.textContent = `
#ysWx{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
#ysScene .tw{animation:ystw 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ystw{0%,100%{opacity:.9;transform:scale(1)}50%{opacity:.3;transform:scale(.6)}}
#ysWx i{position:absolute;top:-12%;display:block}
#ysWx .rd{width:1.5px;height:22px;border-radius:2px;background:linear-gradient(transparent,rgba(190,215,235,.85));animation:ysrain linear infinite}
html:not(.ys-dark) #ysWx .rd{background:linear-gradient(transparent,rgba(70,110,150,.6))}
@keyframes ysrain{to{transform:translate(-40px,115vh)}}
#ysWx .sp{bottom:9%;top:auto;width:10px;height:3px;border-radius:50%;border:1px solid rgba(190,215,235,.6);animation:yssplash 1.1s ease-out infinite;opacity:0}
@keyframes yssplash{0%{transform:scale(.2);opacity:.8}100%{transform:scale(1.8);opacity:0}}
#ysWx .sf{width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 4px rgba(255,255,255,.8);animation:yssnow linear infinite}
html:not(.ys-dark) #ysWx .sf{background:#fff;box-shadow:0 0 0 1px rgba(120,150,170,.35)}
@keyframes yssnow{0%{transform:translate(0,0)}25%{transform:translate(18px,28vh)}50%{transform:translate(-10px,56vh)}75%{transform:translate(14px,84vh)}100%{transform:translate(0,115vh)}}
#ysWx .cl{top:var(--y);width:var(--w);height:calc(var(--w) * .32);border-radius:999px;background:rgba(255,255,255,.55);filter:blur(10px);animation:yscloud linear infinite}
html.ys-dark #ysWx .cl{background:rgba(150,170,195,.22)}
#ysWx .dark-cl{background:rgba(90,105,125,.45)!important}
@keyframes yscloud{from{transform:translateX(-60vw)}to{transform:translateX(130vw)}}
#ysWx .fg{left:-50%;width:200%;height:120px;top:var(--y);background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent 40%,rgba(255,255,255,.35),transparent);filter:blur(14px);animation:ysfog 22s linear infinite alternate}
html.ys-dark #ysWx .fg{background:linear-gradient(90deg,transparent,rgba(170,190,205,.22),transparent 40%,rgba(170,190,205,.18),transparent)}
@keyframes ysfog{to{transform:translateX(25%)}}
#ysWx .fl{inset:0;top:0;background:#fff;opacity:0;animation:ysflash 7s infinite}
@keyframes ysflash{0%,88%,100%{opacity:0}89%{opacity:.55}90%{opacity:.05}91.5%{opacity:.4}93%{opacity:0}}
#ysWx .bolt{top:14%;left:62%;width:34px;height:90px;opacity:0;animation:ysbolt 7s infinite}
@keyframes ysbolt{0%,88%,100%{opacity:0}89%,91.5%{opacity:1}90%,93%{opacity:0}}
html.ys-wx-rain #ysScene,html.ys-wx-storm #ysScene{filter:saturate(.75) brightness(.92)}
html.ys-wx-cloud #ysScene,html.ys-wx-fog #ysScene{filter:saturate(.85)}
html.ys-wx-rain #ysScene [fill="url(#ssun)"],html.ys-wx-storm #ysScene [fill="url(#ssun)"]{opacity:.2}
.wx-chip{display:inline-flex;align-items:center;gap:6px;margin:2px 0 8px;padding:6px 12px;min-height:0;border-radius:99px;font-size:13px;font-weight:600;background:rgba(255,255,255,.7)!important;color:#16202B!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:0 2px 8px rgba(0,0,0,.08)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
html.ys-dark .wx-chip{background:rgba(20,32,38,.7)!important;color:#EEF2F3!important;border-color:rgba(255,255,255,.14)!important}
.wx-chip b{font-weight:800}
@media(prefers-reduced-motion:reduce){#ysWx *,#ysScene .tw{animation:none!important}#ysWx .rd,#ysWx .sf,#ysWx .sp,#ysWx .fl,#ysWx .bolt{display:none}}`;
document.head.appendChild(wcss);

const KIND = c => c >= 95 ? "storm" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? "rain" : c === 45 || c === 48 ? "fog" : c >= 2 ? "cloud" : "clear";
const LABEL = {clear: ["☀️", "Clear"], cloud: ["⛅", "Cloudy"], fog: ["🌫️", "Foggy"], rain: ["🌧️", "Rain"], snow: ["❄️", "Snow"], storm: ["⛈️", "Thunderstorm"]};
const heavy = c => [65, 67, 82, 99].includes(c);
const R = rnd(99), pick = (a, b) => a + R() * (b - a);
const drops = n => Array.from({length: n}, () => `<i class="rd" style="left:${pick(-5, 110).toFixed(1)}%;animation-duration:${pick(.55, .9).toFixed(2)}s;animation-delay:-${pick(0, 1).toFixed(2)}s;opacity:${pick(.4, 1).toFixed(2)}"></i>`).join("")
  + Array.from({length: Math.round(n / 5)}, () => `<i class="sp" style="left:${pick(0, 100).toFixed(1)}%;bottom:${pick(2, 16).toFixed(1)}%;animation-delay:-${pick(0, 1.1).toFixed(2)}s"></i>`).join("");
const flakes = n => Array.from({length: n}, () => { const z = pick(3, 8); return `<i class="sf" style="left:${pick(0, 100).toFixed(1)}%;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;animation-duration:${pick(7, 14).toFixed(1)}s;animation-delay:-${pick(0, 14).toFixed(1)}s;opacity:${pick(.6, 1).toFixed(2)}"></i>` }).join("");
const cloudsA = (n, dark) => Array.from({length: n}, (_, i) => `<i class="cl${dark ? " dark-cl" : ""}" style="--y:${(4 + i * 9 + pick(0, 6)).toFixed(0)}%;--w:${pick(160, 280).toFixed(0)}px;animation-duration:${pick(40, 75).toFixed(0)}s;animation-delay:-${pick(0, 70).toFixed(0)}s"></i>`).join("");
const fogA = () => [30, 52, 72].map((y, i) => `<i class="fg" style="--y:${y}%;animation-duration:${18 + i * 6}s"></i>`).join("");
const bolt = `<i class="bolt"><svg viewBox="0 0 34 90"><path d="M20 0L4 46h12L8 90 32 34H18L28 0z" fill="#FFF3B0" stroke="#FFE066" stroke-width="1"/></svg></i><i class="fl"></i>`;

let wnow = null;
const paintWx = () => {
  const forced = (location.search.match(/[?&]wx=(\w+)/) || [])[1];
  const code = wnow ? wnow.code : -1, k = forced || (wnow ? KIND(code) : "clear"), big = forced ? forced === "storm" : heavy(code);
  ["clear", "cloud", "fog", "rain", "snow", "storm"].forEach(x => root.classList.toggle("ys-wx-" + x, x === k));
  wx.innerHTML = k === "rain" ? cloudsA(3, true) + drops(big ? 110 : 70) : k === "storm" ? cloudsA(4, true) + drops(130) + bolt
    : k === "snow" ? cloudsA(2) + flakes(55) : k === "fog" ? fogA() + cloudsA(2) : k === "cloud" ? cloudsA(code === 3 ? 5 : 3) : "";
  // a small weather pill on Home, tap to open the full weather page
  const home = document.getElementById("v-home"); if(!home) return;
  let chip = document.getElementById("wxChip");
  if(!wnow && !forced){ if(chip) chip.remove(); return }
  if(!chip){ home.insertAdjacentHTML("afterbegin", `<button type="button" class="wx-chip" id="wxChip" data-open="weather"></button>`); chip = document.getElementById("wxChip") }
  const [e, t] = LABEL[k], place = (YS.me() || {}).name;
  chip.innerHTML = `${e} <span>${t}${wnow ? ` · <b>${Math.round(wnow.temp)}°C</b>` : ""}${place && place !== "Your location" ? ` · ${String(place).replace(/[<>&"]/g, "").slice(0, 18)}` : ""}</span>`;
};
const getWx = async () => {
  const m = YS.me && YS.me(); if(!m || m.lat == null) return paintWx();
  const c = YS.store.get("wxNow", null);
  if(c && Date.now() - c.at < 30 * 6e4 && Math.abs(c.lat - m.lat) < .3 && Math.abs(c.lng - m.lng) < .3){ wnow = c; return paintWx() }
  if(!navigator.onLine){ if(c) wnow = c; return paintWx() }
  try{
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${m.lat}&longitude=${m.lng}&current=temperature_2m,weather_code&timezone=auto`);
    const j = await r.json(); if(j && j.current){ wnow = {code: j.current.weather_code, temp: j.current.temperature_2m, lat: m.lat, lng: m.lng, at: Date.now()}; YS.store.set("wxNow", wnow) }
  }catch(e){ if(c) wnow = c }
  paintWx();
};
setTimeout(getWx, 1500); setTimeout(getWx, 12000);   // again once the GPS location is known
setInterval(() => { if(document.visibilityState === "visible") getWx() }, 30 * 6e4);
addEventListener("visibilitychange", () => { if(document.visibilityState === "visible") getWx() });

new MutationObserver(draw).observe(root, {attributes: true, attributeFilter: ["class", "data-tt"]});
draw();
})();
