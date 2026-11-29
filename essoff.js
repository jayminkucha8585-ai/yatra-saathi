// ---------- Nearby essentials and petrol pumps saved on the phone for offline use ----------
(() => {
const {$, esc, km, toast} = YS;
const R = 20000; // download radius: 20 km around the chosen spot
const KINDS = {atm:"🏧 ATM", hospital:"🏥 Hospital", pharmacy:"💊 Pharmacy", police:"👮 Police", toilets:"🚻 Toilets", ev:"🔌 EV charging", fuel:"⛽ Petrol", bus:"🚌 Bus stand", rail:"🚆 Railway station"};
const AM = {atm:"atm", hospital:"hospital", clinic:"hospital", doctors:"hospital", pharmacy:"pharmacy", police:"police", toilets:"toilets", charging_station:"ev", fuel:"fuel", bus_station:"bus"};

// IndexedDB store "areas": {id, name, lat, lng, time, items:[{k, lat, lng, n, h, ph}]}
const DB = () => new Promise((ok, no) => { const q = indexedDB.open("ys-essentials", 1);
  q.onupgradeneeded = () => q.result.createObjectStore("areas", {keyPath: "id"}); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) });
const tx = async (mode, fn) => { const d = await DB(); return new Promise((ok, no) => { const t = d.transaction("areas", mode), s = t.objectStore("areas"), r = fn(s);
  t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error) }) };
const allAreas = () => tx("readonly", s => s.getAll()).catch(() => []);

async function download(name, lat, lng){
  const a = `(around:${R},${lat},${lng})`;
  const q = `[out:json][timeout:90];(node["amenity"="atm"]${a};nwr["amenity"~"^(hospital|clinic|doctors|pharmacy|police|toilets|charging_station|fuel|bus_station)$"]${a};nwr["railway"="station"]["station"!="subway"]${a};);out center;`;
  const j = await YS.overpass(q);
  const items = j.elements.map(el => { const t = el.tags || {}, k = t.railway === "station" ? "rail" : AM[t.amenity];
    const la = el.lat ?? el.center?.lat, ln = el.lon ?? el.center?.lon;
    return k && la != null ? {k, lat: la, lng: ln, n: t.name || t.brand || t.operator || "", h: t.opening_hours || "", ph: (t.phone || t["contact:phone"] || "").replace(/[^\d+]/g, "")} : null }).filter(Boolean);
  const area = {id: `${lat.toFixed(2)},${lng.toFixed(2)}`, name, lat, lng, time: Date.now(), items};
  await tx("readwrite", s => s.put(area));
  return area;
}

// everything saved, for one kind, nearest first from where the phone is now (GPS works without internet)
async function savedNear(kind){
  const me = YS.me(), seen = new Set(), out = [];
  for(const a of await allAreas()) for(const x of a.items){
    if(x.k !== kind) continue; const key = x.lat.toFixed(5) + x.lng.toFixed(5); if(seen.has(key)) continue; seen.add(key);
    out.push({...x, d: Math.round(km(me, x) * 10) / 10});
  }
  return out.sort((a, b) => a.d - b.d).slice(0, 40);
}
const nav = (x, n) => `<a class="btn sec" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}" target="_blank" rel="noopener">Directions</a>`;
let mode = false, tok = 0; // mode: the person chose "See saved places"
async function showSaved(why){
  const box = $("#nbList"); if(!box) return;
  const my = ++tok, on = $("#nbKinds .chip.on"), kind = on ? on.dataset.k : "atm", list = await savedNear(kind);
  if(my !== tok) return;
  const live = navigator.onLine ? `<button class="sec" type="button" data-nblive style="margin-top:8px;min-height:0;padding:6px 12px">🌐 Show live places instead</button>` : "";
  const head = `<div class="card" data-saved style="border-color:rgba(15,94,99,.4)"><b>📥 ${why}</b><div class="meta">${esc(KINDS[kind])} saved on your phone · ${list.length} found · tap another chip above to switch</div>${live}</div>`;
  box.innerHTML = head + (list.length ? list.map(x => { const n = x.n || KINDS[kind].slice(3);
    return `<div class="card"><h3>${esc(n)}</h3><div class="meta">${x.d} km away${x.h ? " · " + esc(x.h) : ""}</div>
      <div class="row" style="margin:6px 0 0">${nav(x, n)}${x.ph ? `<a class="btn sec" href="tel:${esc(x.ph)}">Call</a>` : ""}</div></div>` }).join("")
    : `<div class="empty">Nothing saved for this type yet. When you have internet, tap <b>Download this area</b> above.</div>`);
}

// download panel above the list
const css = document.createElement("style");
css.textContent = `#nbOff{margin:10px 0}#nbOff summary{cursor:pointer;font-weight:700;list-style:none}#nbOff summary::-webkit-details-marker{display:none}
#nbOff .ar{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line);font-size:13.5px}#nbOff .ar div{flex:1;min-width:0}
#nbOff .ar button{min-height:0;padding:6px 10px;font-size:12.5px}#nbOff select{width:100%;margin:8px 0}`;
document.head.appendChild(css);
const ago = t => { const d = Math.round((Date.now() - t) / 864e5); return d < 1 ? "today" : d === 1 ? "yesterday" : d + " days ago" };
async function drawPanel(){
  const p = $("#nbOff"); if(!p) return;
  const areas = (await allAreas()).sort((a, b) => b.time - a.time), n = areas.reduce((s, a) => s + a.items.length, 0);
  p.querySelector("#nbOffSum").textContent = areas.length ? `📥 Offline: ${areas.length} area${areas.length > 1 ? "s" : ""} saved (${n} places)` : "📥 Save for offline use";
  p.querySelector("#nbAreas").innerHTML = areas.map(a => `<div class="ar"><div><b>${esc(a.name)}</b><br><span class="meta">${a.items.length} places · 20 km · ${ago(a.time)}</span></div>
    <button class="sec" type="button" data-nbre="${a.id}">Update</button><button class="sec" type="button" data-nbdel="${a.id}" aria-label="Delete">✕</button></div>`).join("");
  const see = $("#nbSee"); if(see) see.style.display = areas.length ? "" : "none";
}
function addPanel(){
  const v = $("#v-nearby"), kinds = $("#nbKinds"); if(!v || !kinds || $("#nbOff")) return;
  kinds.insertAdjacentHTML("afterend", `<details class="card" id="nbOff"><summary id="nbOffSum">📥 Save for offline use</summary>
    <p class="meta" style="margin-top:6px">Downloads every ATM, hospital, pharmacy, police station, toilet, EV charger, petrol pump, bus stand and railway station within 20 km. Then they show even with no internet.</p>
    <select id="nbWhere"><option value="me">📍 Around me now</option>${YS.placeOptions ? YS.placeOptions() : ""}</select>
    <button class="pri" type="button" id="nbDl" style="width:100%">Download this area</button><div id="nbAreas"></div></details>
    <button class="pri" type="button" id="nbSee" style="width:100%;margin:0 0 10px;display:none">👁 See saved places</button>`);
  drawPanel();
}
const place = id => (typeof PLACES !== "undefined" ? PLACES : []).find(x => x.id === id);
document.addEventListener("click", async e => {
  const t = e.target;
  if(t.closest("#nbDl")){
    const b = t.closest("#nbDl"), w = $("#nbWhere").value, p = w === "me" ? null : place(w), me = YS.me();
    if(!navigator.onLine) return toast("Connect to the internet to download");
    const raw = p ? p.n : (me.name || "My location"), name = raw[0].toUpperCase() + raw.slice(1), lat = p ? p.lat : me.lat, lng = p ? p.lng : me.lng;
    b.disabled = true; b.textContent = "Downloading… (up to a minute)";
    try{ const a = await download(name, lat, lng); toast(`Saved ${a.items.length} places around ${name}`) }
    catch(err){ toast("Download failed. Try again on a better connection.") }
    b.disabled = false; b.textContent = "Download this area"; drawPanel(); return;
  }
  const re = t.closest("[data-nbre]"); if(re){
    const a = (await allAreas()).find(x => x.id === re.dataset.nbre); if(!a) return;
    if(!navigator.onLine) return toast("Connect to the internet to update");
    re.disabled = true; re.textContent = "…";
    try{ await download(a.name, a.lat, a.lng); toast("Updated " + a.name) }catch(err){ toast("Update failed") }
    drawPanel(); return;
  }
  if(t.closest("#nbSee")){ mode = true; showSaved("Saved places"); $("#nbList") && $("#nbList").scrollIntoView({behavior: "smooth", block: "start"}); return }
  if(t.closest("[data-nblive]")){ mode = false; tok++; YS.renderers.nearby(); return }
  const del = t.closest("[data-nbdel]"); if(del){
    if(!confirm("Remove this saved area from your phone?")) return;
    await tx("readwrite", s => s.delete(del.dataset.nbdel)); drawPanel(); return;
  }
});

// hook into the Nearby essentials screen
const orig = YS.renderers.nearby;
YS.renderers.nearby = () => {
  orig && orig(); addPanel();
  const list = $("#nbList"); if(!list) return;
  if(!list._nbObs){
    list._nbObs = new MutationObserver(() => {
      if(list.querySelector("[data-saved]")) return;
      if(mode) showSaved("Saved places");
      else if(!navigator.onLine) showSaved("You're offline. Showing saved places.");
      else if(/Couldn't load/.test(list.textContent)) showSaved("No internet. Showing saved places.");
    });
    list._nbObs.observe(list, {childList: true, subtree: true});
  }
  after();
};
// offline or "See saved" chosen: saved list straight away; online but slow: saved list after 6 s until the live one arrives
function after(){
  const list = $("#nbList");
  if(mode || !navigator.onLine) return setTimeout(() => showSaved(mode ? "Saved places" : "You're offline. Showing saved places."), 50);
  setTimeout(async () => { if(list && /Finding/.test(list.textContent) && !mode && (await allAreas()).length) showSaved("Internet is slow. Showing saved places for now.") }, 6000);
}
document.addEventListener("click", e => { if(e.target.closest("#nbKinds .chip")) after() });

// Petrol pumps button on the map: use saved pumps when offline
const fb = $("#fuel");
if(fb && YS.map){
  const layer = L.layerGroup(), origFuel = fb.onclick;
  fb.onclick = async e => {
    if(navigator.onLine){ layer.remove(); return origFuel && origFuel.call(fb, e) }
    const on = fb.getAttribute("aria-pressed") !== "true"; fb.setAttribute("aria-pressed", on);
    if(!on){ layer.remove(); return }
    layer.clearLayers().addTo(YS.map);
    const c = YS.map.getCenter(), seen = new Set(); let n = 0;
    for(const a of await allAreas()) for(const x of a.items){
      if(x.k !== "fuel" || km({lat: c.lat, lng: c.lng}, x) > 25) continue;
      const key = x.lat.toFixed(5) + x.lng.toFixed(5); if(seen.has(key)) continue; seen.add(key); n++;
      L.marker([x.lat, x.lng], {icon: L.divIcon({className: "", html: '<div class="fuelpin">P</div>', iconSize: [22, 22]})})
        .bindPopup(`<b>${esc(x.n || "Petrol pump")}</b><br>Saved for offline`).addTo(layer);
    }
    toast(n ? `${n} saved petrol pumps near the map centre` : "No saved petrol pumps here. Download this area in Nearby when online.");
  };
}
if($("#v-nearby.on")) YS.renderers.nearby();
})();
