// ---------- Along my route: petrol, toilets, dhabas, hospitals, ATMs and EV chargers on the road, in the order you pass them ----------
(() => {
const {$, esc, store, km, toast} = YS;
const K = {fuel:["⛽","Petrol"], toilets:["🚻","Toilets"], food:["🍛","Dhaba"], hospital:["🏥","Hospital"], atm:["🏧","ATM"], ev:["🔌","EV"]};
const AM = {fuel:"fuel", toilets:"toilets", restaurant:"food", fast_food:"food", food_court:"food", hospital:"hospital", clinic:"hospital", atm:"atm", charging_station:"ev"};
const NEAR = 2; // km from the road
let on = new Set(store.get("rtKinds", ["fuel", "toilets", "food"])), cur = store.get("rtLast", null), shown = 40;

// view + Home tile next to Nearby
$("main").insertAdjacentHTML("beforeend", `<section class="view" id="v-route"></section>`);
TITLES.route = "Along my route";
const icon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21c0-6 12-6 12-12a4 4 0 0 0-8 0"/><circle cx="6" cy="21" r="0.5"/><circle cx="14" cy="9" r="1.5"/><path d="M4 4l2 2M20 18l-2-2"/></svg>`;
const nb = $('#v-home .tiles [data-open="nearby"]'), tiles = $("#v-home .tiles");
const tileHtml = `<button type="button" data-open="route"><i>${icon}</i>Along route</button>`;
if(nb) nb.insertAdjacentHTML("afterend", tileHtml); else if(tiles) tiles.insertAdjacentHTML("beforeend", tileHtml);

const css = document.createElement("style");
css.textContent = `#v-route .rtpick label{display:block;font-size:12px;color:var(--muted,#888);margin:8px 0 2px}#v-route .rtpick select,#v-route .rtpick input{width:100%}
#rtNext{background:#13707a;color:#fff;border-radius:16px;padding:12px 14px;margin:10px 0}#rtNext b{display:block;font-size:16px}#rtNext span{font-size:13px;opacity:.88}
#rtList{position:relative;padding-left:24px;margin-top:6px}#rtList:before{content:"";position:absolute;left:8px;top:8px;bottom:8px;width:3px;border-radius:2px;background:rgba(19,112,122,.45)}
#rtList .rt{position:relative;display:flex;align-items:center;gap:10px}#rtList .rt:before{content:"";position:absolute;left:-22px;top:18px;width:9px;height:9px;border-radius:50%;background:#fff;border:3px solid #13707a}
#rtList .rt .card{flex:1;margin:0 0 8px}#rtList .rt .km{font-weight:800;color:#13707a;white-space:nowrap;font-size:15px}
#rtList .rt .row{margin:6px 0 0}#rtList .rt .row .btn,#rtList .rt .row button{min-height:0;padding:6px 10px;font-size:12.5px}
#v-route .svd{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line)}#v-route .svd div{flex:1;min-width:0}
#v-route .svd button{min-height:0;padding:6px 10px;font-size:12.5px}`;
document.head.appendChild(css);

// ---- maths along the road ----
const P = (a, b, p) => { // distance (km) from p to segment a-b, and how far along a-b (0..1)
  const r = Math.PI / 180, c = Math.cos(p.lat * r), ax = a.lng * c, ay = a.lat, bx = b.lng * c, by = b.lat, px = p.lng * c, py = p.lat;
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
  return {d: Math.hypot(px - ax - t * dx, py - ay - t * dy) * 111.32, t};
};
const project = (pts, p) => { // nearest place on the route: {along km, off km}
  let best = {o: 1e9, a: 0};
  for(let i = 0; i < pts.length - 1; i++){
    const a = {lat: pts[i][0], lng: pts[i][1]}, b = {lat: pts[i + 1][0], lng: pts[i + 1][1]};
    if(p.lat < Math.min(a.lat, b.lat) - 0.05 || p.lat > Math.max(a.lat, b.lat) + 0.05 || p.lng < Math.min(a.lng, b.lng) - 0.05 || p.lng > Math.max(a.lng, b.lng) + 0.05) continue;
    const s = P(a, b, p); if(s.d < best.o) best = {o: s.d, a: pts[i][2] + s.t * (pts[i + 1][2] - pts[i][2])};
  }
  return best;
};

async function findRoute(from, to){
  const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`);
  const j = await r.json(); if(!j.routes || !j.routes[0]) throw new Error("no route");
  const g = j.routes[0].geometry.coordinates; let acc = 0, pts = [];
  g.forEach((c, i) => { if(i) acc += km({lat: g[i - 1][1], lng: g[i - 1][0]}, {lat: c[1], lng: c[0]}); pts.push([c[1], c[0], acc]) });
  // keep a point every ~250 m (enough to place things on the road, small enough to save)
  const keep = [pts[0]]; pts.forEach(p => { if(p[2] - keep[keep.length - 1][2] >= 0.25) keep.push(p) }); if(keep[keep.length - 1] !== pts[pts.length - 1]) keep.push(pts[pts.length - 1]);
  // a thinner line for the map-data search
  const step = Math.max(1, acc / 250), line = [keep[0]]; keep.forEach(p => { if(p[2] - line[line.length - 1][2] >= step) line.push(p) }); line.push(keep[keep.length - 1]);
  const around = `(around:${NEAR * 1000},${line.map(p => p[0].toFixed(5) + "," + p[1].toFixed(5)).join(",")})`;
  const q = `[out:json][timeout:180];(nwr${around}["amenity"~"^(fuel|toilets|restaurant|fast_food|food_court|hospital|clinic|atm|charging_station)$"];);out center;`;
  const d = await YS.overpass(q), seen = new Set(), items = [];
  for(const el of d.elements){
    const t = el.tags || {}, k = AM[t.amenity], la = el.lat ?? el.center?.lat, ln = el.lon ?? el.center?.lon;
    if(!k || la == null) continue;
    const pr = project(keep, {lat: la, lng: ln}); if(pr.o > NEAR) continue;
    const key = k + la.toFixed(4) + ln.toFixed(4); if(seen.has(key)) continue; seen.add(key);
    items.push({k, lat: la, lng: ln, a: Math.round(pr.a * 10) / 10, o: Math.round(pr.o * 100) / 100, n: t.name || t.brand || t.operator || "",
      ph: (t.phone || t["contact:phone"] || "").replace(/[^\d+]/g, "").slice(0, 16), h: t.opening_hours || ""});
  }
  items.sort((a, b) => a.a - b.a);
  return {from, to, dist: j.routes[0].distance / 1000, dur: j.routes[0].duration / 3600, pts: keep.map(p => [+p[0].toFixed(5), +p[1].toFixed(5), +p[2].toFixed(2)]), items, time: Date.now()};
}

// ---- saved routes (stay on the phone) ----
const SAVED = () => store.get("rtSaved", []);
const keyOf = r => r.from.name + "→" + r.to.name;
const isSaved = r => SAVED().some(s => keyOf(s) === keyOf(r));
async function saveRoute(r){
  const list = SAVED().filter(s => keyOf(s) !== keyOf(r)); list.unshift(r); while(list.length > 5) list.pop();
  store.set("rtSaved", list);
  if(!isSaved(r)) return toast("Phone storage is full. Remove a saved route and try again.");
  // map pieces along the road so the map also shows without signal
  const T = (lat, lng, z) => { const n = 2 ** z, x = Math.floor((lng + 180) / 360 * n), a = lat * Math.PI / 180; return [x, Math.floor((1 - Math.log(Math.tan(a) + 1 / Math.cos(a)) / Math.PI) / 2 * n)] };
  const urls = new Set(); r.pts.forEach(p => [10, 12].forEach(z => { const [x, y] = T(p[0], p[1], z); urls.add(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`) }));
  const all = [...urls].slice(0, 400); for(let i = 0; i < all.length; i += 6) await Promise.allSettled(all.slice(i, i + 6).map(u => fetch(u, {mode: "no-cors"})));
}

// ---- screen ----
const placeOpts = sel => (typeof PLACES !== "undefined" ? PLACES : []).map(p => `<option value="${esc(p.id)}"${p.id === sel ? " selected" : ""}>${esc(p.n)}</option>`).join("");
function build(el){
  el.innerHTML = `<p class="meta">Petrol pumps, toilets, dhabas and more within ${NEAR} km of the road, in the order you'll pass them.</p>
    <div class="card rtpick"><label for="rtFrom">From</label><select id="rtFrom"><option value="me">📍 My location</option>${placeOpts()}</select>
    <label for="rtTo">To</label><select id="rtTo"><option value="">Choose a place…</option>${placeOpts()}</select>
    <label for="rtQ">or type any town or place in India</label><input id="rtQ" type="search" placeholder="e.g. Bhuj, Udaipur, Mumbai" autocomplete="off">
    <button class="pri" type="button" id="rtGo" style="width:100%;margin-top:10px">Find what's on the way</button></div>
    <div class="chips" id="rtKinds">${Object.entries(K).map(([k, v]) => `<button type="button" class="chip${on.has(k) ? " on" : ""}" data-rk="${k}">${v[0]} ${v[1]}</button>`).join("")}</div>
    <div id="rtOut"></div><div id="rtSavedBox"></div>
    <p class="note">From OpenStreetMap. Names, hours and phone numbers may be out of date.</p>`;
  $("#rtTo").onchange = () => { if($("#rtTo").value) $("#rtQ").value = "" };
  $("#rtGo").onclick = go;
  $("#rtQ").onkeydown = e => { if(e.key === "Enter") go() };
  $("#rtKinds").onclick = e => { const b = e.target.closest("[data-rk]"); if(!b) return; const k = b.dataset.rk;
    on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle("on", on.has(k)); store.set("rtKinds", [...on]); shown = 40; draw() };
  el.addEventListener("click", async e => {
    const sv = e.target.closest("#rtSave"); if(sv && cur){ sv.disabled = true; sv.textContent = "Saving…"; await saveRoute(cur); toast("Saved. This route now works without the internet."); draw(); drawSaved(); return }
    const mo = e.target.closest("#rtMore"); if(mo){ shown += 40; draw(); return }
    const op = e.target.closest("[data-rtopen]"); if(op){ const r = SAVED()[+op.dataset.rtopen]; if(r){ cur = r; store.set("rtLast", r); shown = 40; draw(); $("#rtOut").scrollIntoView({behavior: "smooth"}) } return }
    const dl = e.target.closest("[data-rtdel]"); if(dl){ if(!confirm("Remove this saved route from your phone?")) return; const l = SAVED(); l.splice(+dl.dataset.rtdel, 1); store.set("rtSaved", l); drawSaved(); draw(); return }
  });
}
async function go(){
  const b = $("#rtGo"), fv = $("#rtFrom").value, tv = $("#rtTo").value, q = $("#rtQ").value.trim(), m = YS.me();
  const pl = id => PLACES.find(p => p.id === id);
  const from = fv === "me" ? {name: m.name ? m.name[0].toUpperCase() + m.name.slice(1) : "My location", lat: m.lat, lng: m.lng, me: true} : (p => ({name: p.n, lat: p.lat, lng: p.lng}))(pl(fv));
  if(!tv && !q) return toast("Choose where you're going");
  // offline: use a saved route if there is one
  if(!navigator.onLine){
    const name = q || (pl(tv) || {}).n, s = SAVED().find(r => r.to.name.toLowerCase() === String(name).toLowerCase());
    if(s){ cur = s; shown = 40; draw(); return toast("You're offline. Showing your saved route.") }
    return toast("No internet. Save a route before you travel to use it offline.");
  }
  b.disabled = true; b.textContent = "Finding the road… (up to a minute for long trips)";
  try{
    let to;
    if(q){ to = await YS.geocode(q); if(!to) throw new Error("place"); }
    else { const p = pl(tv); to = {name: p.n, lat: p.lat, lng: p.lng} }
    cur = await findRoute(from, to); store.set("rtLast", cur); shown = 40; draw();
    $("#rtOut").scrollIntoView({behavior: "smooth", block: "start"});
  }catch(err){ toast(err && err.message === "place" ? "Couldn't find that place. Try another spelling." : "Couldn't get the route. Try again on a better connection.") }
  b.disabled = false; b.textContent = "Find what's on the way";
}
const offTxt = o => o < 0.3 ? "on the road" : o < 1 ? Math.round(o * 1000 / 50) * 50 + " m off road" : o.toFixed(1) + " km off road";
const kmTxt = d => d < 1 ? Math.max(0, Math.round(d * 1000 / 50) * 50) + " m" : (d < 10 ? d.toFixed(1) : Math.round(d)) + " km";
function draw(){
  const out = $("#rtOut"); if(!out) return;
  if(!cur){ out.innerHTML = ""; drawSaved(); return }
  const me = YS.me(), pr = project(cur.pts, me), onRoad = pr.o < 5, at = onRoad ? pr.a : 0;
  const ahead = cur.items.filter(x => on.has(x.k) && x.a >= at - 0.2);
  const nextK = on.has("fuel") ? "fuel" : [...on][0], nx = ahead.find(x => x.k === nextK);
  const left = Math.max(0, cur.pts[cur.pts.length - 1][2] - at);
  out.innerHTML = `<div class="card"><div class="meta">From</div><b>${esc(cur.from.name)}</b><div class="meta" style="margin-top:6px">To</div><b>${esc(cur.to.name)}</b>
      <div class="meta" style="margin-top:6px">${Math.round(cur.dist)} km · about ${YS.hm ? YS.hm(cur.dur) : Math.round(cur.dur) + " h"} by road${onRoad && at > 1 ? ` · ${Math.round(left)} km left` : ""}</div>
      ${onRoad ? "" : `<div class="meta" style="margin-top:6px">You're not on this road right now, so distances are from the start.</div>`}</div>
    ${nx ? `<div id="rtNext"><b>Next ${K[nextK][0]} ${K[nextK][1].toLowerCase()} in ${kmTxt(nx.a - at)}</b><span>${esc(nx.n || K[nextK][1])} · ${offTxt(nx.o)}</span></div>`
      : nextK ? `<div id="rtNext"><b>No ${K[nextK][1].toLowerCase()} found ahead on this road</b></div>` : ""}
    <div id="rtList">${ahead.slice(0, shown).map(x => { const n = x.n || (x.k === "food" ? "Dhaba / restaurant" : K[x.k][1]);
      return `<div class="rt"><div class="card"><b>${K[x.k][0]} ${esc(n)}</b><div class="meta">${offTxt(x.o)}${x.h ? " · " + esc(x.h) : ""}</div>
        <div class="row"><button class="sec" type="button" data-navto="${x.lat},${x.lng}" data-name="${esc(n)}">Directions</button>${x.ph ? `<a class="btn sec" href="tel:${esc(x.ph)}">Call</a>` : ""}</div></div>
        <div class="km">${kmTxt(x.a - at)}</div></div>` }).join("") || `<div class="empty">Nothing of these types found on this road. Try other chips above.</div>`}</div>
    ${ahead.length > shown ? `<button class="sec" type="button" id="rtMore" style="width:100%">Show more (${ahead.length - shown} more)</button>` : ""}
    <button class="${isSaved(cur) ? "sec" : "pri"}" type="button" id="rtSave" style="width:100%;margin-top:10px">${isSaved(cur) ? "✓ Saved for offline · tap to update" : "📥 Save this route for offline"}</button>`;
  drawSaved();
}
function drawSaved(){
  const box = $("#rtSavedBox"), l = SAVED(); if(!box) return;
  box.innerHTML = l.length ? `<div class="card" style="margin-top:12px"><b>📥 Saved routes</b>${l.map((r, i) => `<div class="svd"><div><b>${esc(r.from.name)} → ${esc(r.to.name)}</b><br><span class="meta">${Math.round(r.dist)} km · ${r.items.length} places</span></div>
    <button class="sec" type="button" data-rtopen="${i}">Open</button><button class="sec" type="button" data-rtdel="${i}" aria-label="Delete">✕</button></div>`).join("")}</div>` : "";
}
let built = false, timer = 0;
YS.renderers.route = () => {
  if(!built){ built = true; build($("#v-route")) }
  draw();
  clearInterval(timer); timer = setInterval(() => { if($("#v-route.on")) draw(); else clearInterval(timer) }, 15000); // km ahead updates as you drive
};
})();
