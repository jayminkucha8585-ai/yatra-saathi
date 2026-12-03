// ---------- Trip themes: the app's look follows the planned trip (mountains, beach, heritage, wildlife) ----------
// Picked from what the person loves in "Plan a new trip" and the destination. Can be changed by hand in My trip.
(() => {
const {$, $$, store} = YS;
const svg = (vb, body, par = "xMidYMax slice") => "url(\"data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="${par}">${body}</svg>`) + "\")";
const pat = (w, h, body) => "url(\"data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`) + "\")";
const fade = c => `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const sky = (a, b) => `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// a row of small pine trees
const pines = (y, col, seed) => { let d = "", x = -6, i = seed; while(x < 410){ const h = 14 + (i * 7) % 12; d += `M${x} ${y}l6-${h}l6 ${h}z`; x += 9 + (i * 5) % 7; i++ } return `<path d="${d}" fill="${col}"/>` };
const acacia = (x, y, s, c) => `<g fill="${c}" transform="translate(${x} ${y}) scale(${s})"><path d="M-1 0h2l1-18h-4z"/><path d="M-22-18c6-8 38-8 44 0z"/></g>`;

const I = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const T = {
hike: {name: "Mountains", emoji: "⛰️", bg: "#F3F1EA", top: "#DCEAE3", cols: ["#2F6B45", "#B8742A", "#3F5E74", "#6B4E8C"], a: "#2F6B45", a2: "#3D8A5A", chip: "rgba(47,107,69,.10)",
  scene: svg("0 0 400 270", `<defs>${sky("#D3E5DF", "#EEF2EA")}${fade("#F3F1EA")}</defs><rect width="400" height="270" fill="url(#s)"/><circle cx="318" cy="58" r="24" fill="#F4DDA8"/>
    <path d="M0 150L50 112L85 132L140 76L185 118L232 90L290 138L342 98L400 126V270H0Z" fill="#C3D6CE"/><path d="M140 76L127 90L135 88L141 95L147 88L155 91ZM232 90L222 101L229 100L234 106L239 100L244 102Z" fill="#fff" opacity=".9"/>
    <path d="M0 188L62 150L112 172L172 132L232 170L284 144L342 178L400 152V270H0Z" fill="#A3BEB1"/>${pines(214, "#7FA190", 3)}<path d="M0 220Q100 200 200 214T400 208V270H0Z" fill="#7FA190"/><rect width="400" height="270" fill="url(#f)"/>`),
  pattern: pat(180, 180, `<g fill="none" stroke="#2F6B45" stroke-opacity=".07"><path d="M30 90c20-40 90-55 115-15s-15 85-70 78S5 125 30 90z"/><path d="M50 92c16-26 66-34 84-8s-12 56-50 50-46-22-34-42z"/><path d="M70 94c10-12 36-16 46-2s-8 28-28 26-26-12-18-24z"/></g>`),
  icons: {trip: '<path d="M8 8V6a4 4 0 0 1 8 0v2"/><rect x="5" y="8" width="14" height="13" rx="3"/><path d="M9 14h6v3H9zM5 13H4M20 13h-1"/>',
    map: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>', weather: '<path d="M2 20 9 10l4 5 3-4 6 9z"/><circle cx="17" cy="6" r="2.5"/>',
    guide: '<path d="M12 3v18M12 5h7l2 2.5-2 2.5h-7M12 12H5l-2 2.5L5 17h7"/>', nearby: '<path d="M3 20 12 5l9 15zM12 5v15M9 20l3-6 3 6"/>',
    photos: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 17 5-6 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
    route: '<path d="M5 20c3-1 2-5 6-6s3-5 7-6" stroke-dasharray="2 3"/><circle cx="5" cy="20" r="1.5"/><path d="M18 9V3h3l-1 1.5 1 1.5h-3"/>',
    golden: '<path d="M2 19h20M5 19l5-7 3 4 2-2 4 5"/><path d="M12 3v2M5.5 6l1.4 1.4M18.5 6l-1.4 1.4"/>', group: '<path d="M4 21 10 9l6 12M14 21l4-7 3 7"/><circle cx="10" cy="5" r="2"/>'}},
beach: {name: "Beach", emoji: "🏖️", bg: "#F7F2E8", top: "#D6ECF1", cols: ["#0E7C86", "#D9663F", "#1F5F99", "#C58A2A"], a: "#0E7C86", a2: "#17A2A8", chip: "rgba(14,124,134,.10)",
  scene: svg("0 0 400 270", `<defs>${sky("#CFE7EF", "#F4EFE4")}${fade("#F7F2E8")}</defs><rect width="400" height="270" fill="url(#s)"/><circle cx="300" cy="96" r="30" fill="#F8D58E"/>
    <path d="M20 128q30-18 60 0z" fill="#B9D6D6"/><path d="M0 132H400V200H0Z" fill="#9FCFD3"/><path d="M0 150q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0M0 172q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
    <path d="M0 200q100-20 200 0t200 0V270H0Z" fill="#EBD3A6"/><g fill="#7FAF9F"><path d="M352 210c2-30 6-55 14-72h3c-7 18-10 42-11 72z"/><path d="M366 140c-12-10-32-8-42 2 14-3 28-2 42-2zM368 140c8-14 28-18 40-8-14 0-28 4-40 8zM367 141c-2 12-14 22-26 24 6-12 16-20 26-24zM368 140c10 6 18 18 18 28-8-8-14-18-18-28z"/></g><rect width="400" height="270" fill="url(#f)"/>`),
  pattern: pat(80, 40, `<path d="M0 20q10-8 20 0t20 0 20 0 20 0" fill="none" stroke="#0E7C86" stroke-opacity=".08" stroke-width="1.5"/>`),
  icons: {trip: '<path d="M3 11a9 9 0 0 1 18 0z"/><path d="M12 11v9M8 20h8"/>', map: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 11h8"/>',
    nearby: '<path d="M12 21c0-6 1-10 3-13M15 8c-2-3-6-3-8-1 3 0 5 1 8 1zM15 8c1-3 5-4 7-2-3 0-5 1-7 2zM15 8c-1 3-4 5-7 5 1-3 4-5 7-5z"/><path d="M6 21h12"/>',
    photos: '<path d="M2 15h20M4 19c2 0 2-1.5 4-1.5S10 19 12 19s2-1.5 4-1.5 2 1.5 4 1.5"/><path d="M7 15a5 5 0 0 1 10 0"/>',
    golden: '<path d="M2 15h20M4 19c2 0 2-1.5 4-1.5S10 19 12 19s2-1.5 4-1.5 2 1.5 4 1.5"/><path d="M7 15a5 5 0 0 1 10 0M12 4v3M5 8l2 2M19 8l-2 2"/>',
    group: '<path d="M3 15h18l-2 4H5z"/><path d="M12 15V4l6 9h-6"/>', guide: '<path d="M4 15c3-6 13-6 16 0-2 4-6 6-8 6s-6-2-8-6zM12 9v12M8 11l1 9M16 11l-1 9"/>'}},
heritage: {name: "Heritage", emoji: "🛕", bg: "#F8F1E7", top: "#F5E1CB", cols: ["#8C2F39", "#C9752A", "#3B4A8C", "#A07A1E"], a: "#8C2F39", a2: "#B0473F", chip: "rgba(140,47,57,.08)",
  scene: svg("0 0 400 270", `<defs>${sky("#F5DFC8", "#F8EFE4")}${fade("#F8F1E7")}</defs><rect width="400" height="270" fill="url(#s)"/><circle cx="250" cy="86" r="32" fill="#F3C27C" opacity=".8"/>
    <g fill="#E6C2A8"><path d="M30 200V120c0-30 14-44 22-60 8 16 22 30 22 60v80z"/><path d="M50 60h4v-10h-4z"/><path d="M150 200v-50a30 30 0 0 1 60 0v50z"/><path d="M178 120h4v-14h-4z"/><path d="M110 200v-40h20v40zM230 200v-40h20v40z"/></g>
    <g fill="#D3A088"><path d="M260 200v-60h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v60z"/><path d="M0 200v-30h20v30z"/><path d="M80 200v-48h4v-10h8v10h4v48z"/></g>
    <path d="M0 196H400V270H0Z" fill="#E9D4BE"/><rect width="400" height="270" fill="url(#f)"/>`),
  pattern: pat(40, 40, `<g fill="none" stroke="#8C2F39" stroke-opacity=".06"><path d="M20 2 38 20 20 38 2 20z"/><circle cx="20" cy="20" r="4"/></g>`),
  icons: {trip: '<path d="M12 2v2M8 9l4-5 4 5M6 9h12M7 9v11M17 9v11M4 20h16M10 20v-5h4v5"/>', map: '<path d="M4 20V8l2-2 2 2v3h8V8l2-2 2 2v12z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>',
    guide: '<path d="M7 4h10a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H7"/><path d="M7 4a2 2 0 0 0-2 2v2h2M7 4v13a3 3 0 0 1-3 3M10 9h6M10 13h6"/>',
    nearby: '<path d="M4 14h16a8 5 0 0 1-16 0z"/><path d="M12 11c-1.5-1.5-1-4 0-6 1 2 1.5 4.5 0 6z"/>', photos: '<path d="M5 21V10a7 7 0 0 1 14 0v11zM9 21v-6a3 3 0 0 1 6 0v6"/>',
    golden: '<path d="M3 20h18M6 20v-5a6 6 0 0 1 12 0v5M12 9V7M12 3v1M5 6l1 1M19 6l-1 1"/>', route: '<path d="M4 20h16M6 20V9h12v11M9 9V6h6v3M10 20v-4h4v4"/>'}},
wild: {name: "Wildlife", emoji: "🐅", bg: "#F2F0E6", top: "#DDEBD7", cols: ["#2E6B3F", "#C26A22", "#6B7A2A", "#7A4E2B"], a: "#2E6B3F", a2: "#4B8A4E", chip: "rgba(46,107,63,.10)",
  scene: svg("0 0 400 270", `<defs>${sky("#DCEBD6", "#F1F0E3")}${fade("#F2F0E6")}</defs><rect width="400" height="270" fill="url(#s)"/><circle cx="330" cy="74" r="24" fill="#F2D89A"/>
    <path d="M240 122l6 4 6-4M262 110l5 3 5-3M226 136l4 3 4-3" fill="none" stroke="#7E9A80" stroke-width="2" stroke-linecap="round"/>
    <path d="M0 160Q90 120 190 150T400 140V270H0Z" fill="#C3D7B6"/>${acacia(300, 158, 1.3, "#9DB98D")}${acacia(70, 168, 1, "#9DB98D")}
    <path d="M0 196Q120 170 240 192T400 184V270H0Z" fill="#9DB98D"/>${acacia(190, 196, 1.5, "#7C9E6D")}<rect width="400" height="270" fill="url(#f)"/>`),
  pattern: pat(70, 70, `<g fill="none" stroke="#2E6B3F" stroke-opacity=".07"><path d="M15 50c0-14 10-24 24-24 0 14-10 24-24 24zM15 50l14-14"/></g>`),
  icons: {trip: '<circle cx="7" cy="16" r="3.5"/><circle cx="17" cy="16" r="3.5"/><path d="M7 12.5V6l2-2h1v8M17 12.5V6l-2-2h-1v8M10 10h4"/>',
    map: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    nearby: '<circle cx="6.5" cy="9.5" r="1.8"/><circle cx="10.5" cy="6" r="1.8"/><circle cx="15" cy="6.5" r="1.8"/><circle cx="18.5" cy="10.5" r="1.8"/><path d="M8 18c0-3.5 2-6 4-6s4 2.5 4 6c0 2-2 2.2-4 1.6-2 .6-4 .4-4-1.6z"/>',
    guide: '<path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19 13 11"/>',
    photos: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 15c0-3 2-5 4-5s4 2 4 5M9 9l1.5 1M15 9l-1.5 1"/>',
    golden: '<path d="M2 19h20M8 19a4 4 0 0 1 8 0M12 10V8M5 19v-3M5 16H3l2-4 2 4zM19 19v-3M19 16h-2l2-4 2 4z"/>'}}
};
YS.TRIP_THEMES = T;

// which theme fits this trip
const choose = () => {
  const o = store.get("tripTheme", "auto"); if(o !== "auto") return T[o] ? o : "";
  const t = store.get("trip", null); if(!t || !t.dest) return "";
  const L = t.likes || [], n = (t.dest.n || "") + " " + (t.dest.c || ""), s = {hike: 0, beach: 0, heritage: 0, wild: 0};
  L.forEach(l => { if(l === "hill" || l === "trek") s.hike += 2; if(l === "beach") s.beach += 2;
    if(["temple","fort","museum","heritage"].includes(l)) s.heritage += 1.5; if(["wild","garden","water"].includes(l)) s.wild += 1.5 });
  if(/manali|leh|ladakh|spiti|kasol|rishikesh|darjeeling|sikkim|gangtok|shimla|mussoorie|nainital|auli|kedarnath|himachal|uttarakhand|munnar|ooty|kodaikanal|coorg|saputara|mount abu|tawang|girnar/i.test(n)) s.hike += 1;
  if(/goa|andaman|gokarna|varkala|kovalam|pondicherry|puducherry|diu|lakshadweep|alibaug|mandvi|tithal|beach/i.test(n)) s.beach += 1;
  if(/jaipur|udaipur|jodhpur|varanasi|agra|hampi|khajuraho|mysore|madurai|somnath|dwarka|patan|champaner|palitana|ayodhya|konark|puri|ahmedabad/i.test(n)) s.heritage += 1;
  if(/gir|ranthambore|corbett|kaziranga|kanha|bandhavgarh|sundarbans|periyar|velavadar|nal ?sarovar|tadoba|jambughoda/i.test(n)) s.wild += 1;
  const best = Object.entries(s).sort((a, b) => b[1] - a[1])[0]; return best[1] > 0 ? best[0] : "";
};

// styles: one block, values come from CSS variables set per theme
const st = document.createElement("style"); st.id = "ttStyle"; document.head.appendChild(st);
const css = (k, t) => `html[data-tt=${k}]{--tt1:${t.cols[0]};--tt2:${t.cols[1]};--tt3:${t.cols[2]};--tt4:${t.cols[3]};--tta:${t.a};--tta2:${t.a2};--ttchip:${t.chip};--ttbg:${t.bg}}
html[data-tt=${k}] body{background:${t.pattern} repeat,linear-gradient(180deg,${t.top} 0,${t.bg} 340px)!important}
html[data-tt=${k}] .trip-home{background:${t.scene.replace(/xMidYMax(%20| )slice/, "xMidYMid$1slice")} center/cover no-repeat,${t.bg}!important}
html[data-tt=${k}] .trip-home small::after{content:"  ·  ${t.emoji} ${t.name.toUpperCase()}"}`;
st.textContent = Object.entries(T).map(([k, t]) => css(k, t)).join("\n") + `
html[data-tt] body{background-attachment:scroll!important}
html[data-tt] .tiles button:nth-child(4n+1) i{color:var(--tt1)!important}html[data-tt] .tiles button:nth-child(4n+2) i{color:var(--tt2)!important}
html[data-tt] .tiles button:nth-child(4n+3) i{color:var(--tt3)!important}html[data-tt] .tiles button:nth-child(4n) i{color:var(--tt4)!important}
html[data-tt] .tiles i{background:linear-gradient(150deg,rgba(255,255,255,.95),rgba(255,255,255,.55)),var(--ttchip)!important}
html[data-tt] #v-home .tiles{background:linear-gradient(145deg,rgba(255,255,255,.6),rgba(255,255,255,.3))!important}
html[data-tt] .trip-home{color:#16202B!important;min-height:168px;align-items:flex-start!important;padding:18px 18px!important;border:1.5px solid rgba(255,255,255,.8)!important;box-shadow:0 12px 28px rgba(29,36,51,.14)!important;margin:6px 0 14px!important}
html[data-tt] .trip-home small{color:var(--tta);font-weight:700;opacity:1!important}html[data-tt] .trip-home b{font-size:30px!important;text-shadow:0 1px 0 rgba(255,255,255,.6)}
html[data-tt] .trip-home span{opacity:1!important;font-weight:600;background:rgba(255,255,255,.7);padding:3px 10px;border-radius:99px;align-self:flex-start;margin-top:4px}
html[data-tt] .trip-home .go{background:var(--tta)!important;color:#fff!important;box-shadow:0 6px 14px rgba(0,0,0,.18)!important;align-self:flex-end}
html[data-tt] .pri,html[data-tt] .go{background:linear-gradient(150deg,var(--tta2),var(--tta))!important;box-shadow:inset 0 2px 1px rgba(255,255,255,.3),0 10px 22px rgba(0,0,0,.14)!important}
html[data-tt] nav button[aria-current=page]{color:var(--tta)!important}
html[data-tt] .sec[aria-pressed=true],html[data-tt] .seg button[aria-pressed=true],html[data-tt] .pill.on{background:var(--tta)!important;color:#fff!important}
html[data-tt] .offer.a{background:linear-gradient(150deg,var(--tta),var(--tta2))!important}
html[data-tt] .tag{background:var(--ttchip)!important;color:var(--tta)!important}
@media(prefers-color-scheme:dark){html[data-tt] body{background:#0F1517!important}
html[data-tt] .tiles i{background:linear-gradient(150deg,rgba(255,255,255,.16),rgba(255,255,255,.05)),var(--ttchip)!important}html[data-tt] #v-home .tiles{background:rgba(255,255,255,.06)!important}}
.tt-pick{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}`;

// swap the tile icons to match the theme (and back)
const swap = k => {
  const ic = k ? T[k].icons : {};
  $$("#v-home .tiles button").forEach(b => { const key = b.dataset.open || b.dataset.act, i = b.querySelector("i"); if(!i) return;
    if(!i.dataset.orig) i.dataset.orig = i.innerHTML;
    i.innerHTML = ic[key] ? I(ic[key]) : i.dataset.orig });
};
let cur = null;
const apply = () => {
  const k = choose(); if(k === cur) return; cur = k;
  if(k) document.documentElement.dataset.tt = k; else delete document.documentElement.dataset.tt;
  const m = document.querySelector('meta[name="theme-color"]'); if(m){ if(!m.dataset.orig) m.dataset.orig = m.content; m.content = k ? T[k].bg : m.dataset.orig }
  swap(k);
  const c = $("#tripHome"), tl = $("#v-home .tiles");
  if(c && tl){ if(k) tl.before(c); else tl.after(c) }
};
YS.tripTheme = {apply, choose};

// follow the trip: re-check when a trip is saved, and when Home opens (tiles added by other files)
const set = store.set; store.set = function(k, v){ const r = set.apply(this, arguments); if(k === "trip" || k === "tripTheme") setTimeout(() => { cur = null; apply() }, 0); return r };
const show = YS.show; YS.show = function(v){ const r = show.apply(this, arguments); if(v === "home"){ cur = null; apply() } return r };

// a small "App theme" chooser at the bottom of My trip
const tr = YS.renderers.trip;
if(tr) YS.renderers.trip = function(){ const r = tr.apply(this, arguments); const el = $("#v-trip"); if(el && !el.querySelector(".tt-card")){
  const o = store.get("tripTheme", "auto"), auto = choose(), now = store.get("tripTheme", "auto") === "auto" ? auto : o;
  el.insertAdjacentHTML("beforeend", `<div class="card tt-card"><b>🎨 App theme</b><div class="meta">Changes with your trip${o === "auto" && auto ? ` (now: ${T[auto].emoji} ${T[auto].name})` : ""}.</div><div class="tt-pick">
    ${[["auto", "✨ Auto"], ...Object.entries(T).map(([k, t]) => [k, t.emoji + " " + t.name]), ["classic", "Classic"]].map(([k, n]) => `<button type="button" class="pill${o === k ? " on" : ""}" data-tt="${k}">${n}</button>`).join("")}</div></div>`);
  el.querySelector(".tt-card").onclick = e => { const b = e.target.closest("[data-tt]"); if(!b) return; store.set("tripTheme", b.dataset.tt);
    el.querySelectorAll(".tt-card .pill").forEach(x => x.classList.toggle("on", x === b)) } }
  return r };

// "Plan a new trip": make the hills choice clearly cover hiking and treks
new MutationObserver(() => { const h = document.querySelector('[data-like="hill"]'); if(h && !h.dataset.tt){ h.dataset.tt = 1; h.textContent = "⛰️ Hills, hiking & treks" } })
  .observe(document.querySelector("main") || document.body, {childList: true, subtree: true});

setTimeout(apply, 0);
})();
