// ---------- Trains & buses: timetables from the official Indian Railways and GSRTC sites, saved trains/routes, nearest stations ----------
(() => {
const {$, esc, store, km, toast} = YS;
const IR_TT = "https://www.indianrail.gov.in/enquiry/TrainSchedule.html";   // official train schedule
const NTES = "https://enquiry.indianrail.gov.in/mntes/";                     // official live running status / trains between stations
const GSRTC = "https://gsrtc.in/site/";                                      // official GSRTC bus search and timings
const CITIES = ["Ahmedabad","Gandhinagar","Vadodara","Surat","Rajkot","Bhavnagar","Jamnagar","Junagadh","Bhuj","Gandhidham","Anand","Nadiad","Bharuch","Navsari","Valsad","Vapi",
  "Mehsana","Palanpur","Himmatnagar","Godhra","Dahod","Porbandar","Dwarka","Somnath","Veraval","Diu","Amreli","Morbi","Surendranagar","Botad","Ambaji","Saputara","Kevadia","Modasa","Patan","Mandvi"];

$("main").insertAdjacentHTML("beforeend", `<section class="view" id="v-transit"></section>`);
TITLES.transit = "Trains & buses";
const icon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM5 10h14M12 3v7"/><circle cx="8.5" cy="13.5" r=".8"/><circle cx="15.5" cy="13.5" r=".8"/><path d="M8 17l-3 4M16 17l3 4M6.5 19h11"/></svg>`;
const tiles = $("#v-home .tiles"), after = tiles && tiles.querySelector('[data-open="route"]');
const tileHtml = `<button type="button" data-open="transit"><i>${icon}</i>Timetables</button>`;
if(after) after.insertAdjacentHTML("afterend", tileHtml); else if(tiles) tiles.insertAdjacentHTML("beforeend", tileHtml);

const css = document.createElement("style");
css.textContent = `#v-transit .seg{margin-bottom:10px}#v-transit label{display:block;font-size:12.5px;font-weight:700;margin:10px 0 4px;color:var(--muted,#667)}
#v-transit input{width:100%;box-sizing:border-box}#v-transit .two{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:end}
#v-transit .two button{min-height:40px;padding:0 10px}#v-transit .trb{width:100%;margin-top:10px}
#v-transit .how{font-size:12.5px;line-height:1.45;background:rgba(19,112,122,.08);border-radius:12px;padding:8px 10px;margin:10px 0}
#v-transit .saved{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#v-transit .saved button{min-height:0;padding:6px 10px;font-size:13px;border-radius:99px}
#v-transit .saved button b{font-weight:800}#v-transit .saved .x{opacity:.55;margin-left:4px}
#v-transit .stn{display:flex;align-items:center;gap:10px}#v-transit .stn div{flex:1;min-width:0}#v-transit .stn .code{font:800 15px system-ui;background:#13707a;color:#fff;border-radius:8px;padding:4px 7px}
#v-transit .stn .row{margin:0}#v-transit .stn .row button,#v-transit .stn .row .btn{min-height:0;padding:6px 10px;font-size:12.5px}
#v-transit .help{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}#v-transit .help a{text-align:center}`;
document.head.appendChild(css);

let tab = store.get("trTab", "train");
const trains = () => store.get("myTrains", []), routes = () => store.get("myRoutes", []);
const remember = (key, item, same) => { const l = store.get(key, []).filter(x => !same(x)); store.set(key, [item, ...l].slice(0, 8)) };

async function copy(t){ try{ await navigator.clipboard.writeText(t); return true }catch(e){ return false } }
// the official sites don't accept a pre-filled search, so copy it first and say so
function go(url, text, what){
  const c = text ? copy(text) : Promise.resolve(false);   // start copying while the app still has focus
  window.open(url, "_blank", "noopener");                  // open straight away so the phone doesn't block it
  c.then(ok => toast(ok ? `${what} copied. Paste it on the official page.` : `Opening the official page…`));
}

const trainTab = () => `
  <label for="trNo">Train number or name</label>
  <input id="trNo" inputmode="text" autocomplete="off" placeholder="e.g. 12009 or Shatabdi" value="${esc(store.get("trLast", ""))}">
  <button class="pri trb" type="button" id="trTT">🕒 See full timetable</button>
  <button class="sec trb" type="button" id="trLive">📍 Live running status</button>
  ${trains().length ? `<label>My trains</label><div class="saved" id="trSaved">${trains().map(t => `<button class="sec" type="button" data-tr="${esc(t.no)}"><b>${esc(t.no)}</b><span class="x" data-trdel="${esc(t.no)}" aria-label="Remove">✕</span></button>`).join("")}</div>` : ""}
  <label>Trains between two stations</label>
  <div class="two"><input id="trFrom" placeholder="From (e.g. BRC)" autocapitalize="characters" value="${esc(store.get("trFrom", ""))}">
    <button class="sec" type="button" id="trSwap" aria-label="Swap">⇄</button>
    <input id="trTo" placeholder="To (e.g. ADI)" autocapitalize="characters" value="${esc(store.get("trTo", ""))}"></div>
  <button class="sec trb" type="button" id="trBetween">🔎 Find trains between them</button>
  <div class="how">Timetables open on the official Indian Railways (NTES) site, so they're always up to date. It doesn't accept a ready-made search, so the app copies your train number or stations for you: just paste them there.</div>
  <h3 style="margin:14px 0 4px">Railway stations near you</h3><div id="trNear"><div class="empty">Finding stations…</div></div>
  <div class="help"><a class="btn sec" href="tel:139">📞 Rail enquiry 139</a><a class="btn sec" href="https://enquiry.indianrail.gov.in/mntes/" target="_blank" rel="noopener">🌐 NTES site</a></div>`;

const busTab = () => `
  <datalist id="trCities">${CITIES.map(c => `<option value="${c}">`).join("")}</datalist>
  <label>GSRTC bus route</label>
  <div class="two"><input id="buFrom" list="trCities" placeholder="From" value="${esc(store.get("buFrom", ""))}">
    <button class="sec" type="button" id="buSwap" aria-label="Swap">⇄</button>
    <input id="buTo" list="trCities" placeholder="To" value="${esc(store.get("buTo", ""))}"></div>
  <button class="pri trb" type="button" id="buGo">🕒 See bus timings & book</button>
  ${routes().length ? `<label>My routes</label><div class="saved" id="buSaved">${routes().map(r => `<button class="sec" type="button" data-bu="${esc(r.f)}|${esc(r.t)}"><b>${esc(r.f)} → ${esc(r.t)}</b><span class="x" data-budel="${esc(r.f)}|${esc(r.t)}" aria-label="Remove">✕</span></button>`).join("")}</div>` : ""}
  <div class="how">Bus timings and seats come from the official GSRTC site. Type the same From and To there (the app copies them for you) to see every bus with its departure time.</div>
  <h3 style="margin:14px 0 4px">Bus stands near you</h3><div id="buNear"><div class="empty">Finding bus stands…</div></div>
  <div class="help"><a class="btn sec" href="tel:1800233666666">📞 GSRTC 1800 233 666666</a><a class="btn sec" href="https://gsrtc.in/site/downloads/innerPages/busEnquiry.html" target="_blank" rel="noopener">☎️ Depot numbers</a></div>`;

// nearest stations / bus stands from OpenStreetMap (uses the fast saved copy when there is one)
async function nearby(kind){
  const box = $(kind === "train" ? "#trNear" : "#buNear"), m = YS.me(); if(!box) return;
  const q = kind === "train"
    ? `[out:json][timeout:20];nwr(around:25000,${m.lat},${m.lng})[railway~"^(station|halt)$"]["station"!="subway"][name];out center 40;`
    : `[out:json][timeout:20];nwr(around:20000,${m.lat},${m.lng})[amenity=bus_station][name];out center 30;`;
  try{
    const j = await YS.overpass(q);
    const list = j.elements.map(e => ({n: e.tags.name, code: e.tags["railway:ref"] || e.tags.ref || "", lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon}))
      .filter(x => x.lat != null).map(x => ({...x, d: km(m, x)})).sort((a, b) => (kind === "train" ? !b.code - !a.code : 0) || a.d - b.d)
      .filter((x, i, a) => a.findIndex(y => y.n === x.n) === i).slice(0, 5).sort((a, b) => a.d - b.d);
    if(!$(kind === "train" ? "#trNear" : "#buNear")) return;
    box.innerHTML = list.length ? list.map(x => `<div class="card stn">${kind === "train" && x.code ? `<span class="code">${esc(x.code)}</span>` : ""}
      <div><b>${esc(x.n)}</b><div class="meta">${x.d.toFixed(1)} km away</div></div>
      <div class="row">${kind === "train" && x.code ? `<button class="sec" type="button" data-usecode="${esc(x.code)}">Use</button>` : kind === "bus" ? `<button class="sec" type="button" data-usestand="${esc(x.n)}">Use</button>` : ""}
      <button class="sec" type="button" data-navto="${x.lat},${x.lng}" data-name="${esc(x.n)}">Go</button></div></div>`).join("")
      : `<div class="empty">None found nearby.</div>`;
  }catch(e){ box.innerHTML = `<div class="empty">Couldn't load stations right now.</div>` }
}

function draw(){
  const el = $("#v-transit");
  el.innerHTML = `<div class="seg" id="trSeg"><button type="button" data-t="train" aria-pressed="${tab === "train"}">🚆 Train</button><button type="button" data-t="bus" aria-pressed="${tab === "bus"}">🚌 GSRTC bus</button></div>`
    + (tab === "train" ? trainTab() : busTab());
  nearby(tab);
}

const val = id => ($(id) && $(id).value || "").trim();
document.addEventListener("click", e => {
  const v = $("#v-transit"); if(!v || !v.contains(e.target)) return;
  const t = e.target;
  const sg = t.closest("#trSeg [data-t]"); if(sg){ tab = sg.dataset.t; store.set("trTab", tab); draw(); return }
  const del = t.closest("[data-trdel]"); if(del){ store.set("myTrains", trains().filter(x => x.no !== del.dataset.trdel)); draw(); return }
  const bdel = t.closest("[data-budel]"); if(bdel){ const [f, to] = bdel.dataset.budel.split("|"); store.set("myRoutes", routes().filter(x => !(x.f === f && x.t === to))); draw(); return }
  const sv = t.closest("[data-tr]"); if(sv){ $("#trNo").value = sv.dataset.tr; store.set("trLast", sv.dataset.tr); go(IR_TT, sv.dataset.tr, "Train number"); return }
  const sb = t.closest("[data-bu]"); if(sb){ const [f, to] = sb.dataset.bu.split("|"); $("#buFrom").value = f; $("#buTo").value = to; t.closest("#buSaved") && $("#buGo").click(); return }
  const uc = t.closest("[data-usecode]"); if(uc){ const f = $("#trFrom"); (f.value ? $("#trTo") : f).value = uc.dataset.usecode; toast("Station code added"); return }
  const us = t.closest("[data-usestand]"); if(us){ const n = us.dataset.usestand, city = CITIES.find(c => n.toLowerCase().startsWith(c.toLowerCase())) || n.replace(/\s*(central|new|old|city)?\s*(st|s\.t\.|gsrtc)?\s*(bus\s*(stand|station|depot|port|terminal)|depot).*$/i, "") || n; const f = $("#buFrom"); (f.value ? $("#buTo") : f).value = city; return }
  if(t.closest("#trTT") || t.closest("#trLive")){
    const no = val("#trNo"); if(!no){ toast("Type a train number or name first"); $("#trNo").focus(); return }
    store.set("trLast", no);
    if(/^\d{5}$/.test(no)) remember("myTrains", {no}, x => x.no === no);
    go(t.closest("#trTT") ? IR_TT : NTES, no, /^\d+$/.test(no) ? "Train number" : "Train name");
    if(/^\d{5}$/.test(no) && !$(`#trSaved [data-tr="${no}"]`)) setTimeout(draw, 400);
    return;
  }
  if(t.closest("#trSwap")){ const a = $("#trFrom").value; $("#trFrom").value = $("#trTo").value; $("#trTo").value = a; return }
  if(t.closest("#buSwap")){ const a = $("#buFrom").value; $("#buFrom").value = $("#buTo").value; $("#buTo").value = a; return }
  if(t.closest("#trBetween")){
    const f = val("#trFrom").toUpperCase(), to = val("#trTo").toUpperCase();
    if(!f || !to){ toast("Type both stations first"); return }
    store.set("trFrom", f); store.set("trTo", to);
    go(NTES, `${f} to ${to}`, "Stations"); return;
  }
  if(t.closest("#buGo")){
    const f = val("#buFrom"), to = val("#buTo");
    if(!f || !to){ toast("Type From and To first"); return }
    store.set("buFrom", f); store.set("buTo", to); remember("myRoutes", {f, t: to}, x => x.f === f && x.t === to);
    go(GSRTC, `${f} to ${to}`, "Route");
    if(!$(`#buSaved [data-bu="${f}|${to}"]`)) setTimeout(draw, 400);
  }
});
document.addEventListener("keydown", e => { if(e.key === "Enter" && e.target.id === "trNo") $("#trTT").click() });

YS.renderers.transit = draw;
})();
