// ---------- Offline kit: everything that works without the internet, in one place ----------
(() => {
const {$, esc, store, toast} = YS;
const SOS = [["112","Emergency"],["100","Police"],["108","Ambulance"],["101","Fire"],["1091","Women helpline"],["1363","Tourist helpline"],["139","Railway help"]];
document.head.insertAdjacentHTML("beforeend", `<style>
#offKit h2{margin:18px 0 8px}
.ok-net{display:flex;align-items:center;gap:10px;padding:12px 14px!important;border-radius:18px!important}
.ok-net i{width:10px;height:10px;border-radius:50%;background:#3FB37F;box-shadow:0 0 0 4px rgba(63,179,127,.2);flex:none}
.ok-net.off i{background:#D4553F;box-shadow:0 0 0 4px rgba(212,85,63,.2)}
.ok-net b{flex:1;font-size:15px}.ok-net span{font-size:12px;color:var(--mute)}
.ok-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ok-grid button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:12px 14px;border-radius:16px;background:rgba(128,140,150,.10)!important;border:1px solid var(--line)!important;box-shadow:none!important;color:var(--ink);font-weight:700;font-size:15px;min-height:0}
.ok-grid button span{font-size:22px;line-height:1.2}.ok-grid small{font-weight:500;font-size:12px;color:var(--mute)}
.ok-sos{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.ok-sos a{flex:none;display:flex;flex-direction:column;align-items:center;min-width:84px;padding:10px 8px;border-radius:16px;text-decoration:none;color:var(--ink);background:rgba(212,85,63,.10);border:1px solid rgba(212,85,63,.35)}
.ok-sos b{font-size:20px;color:#D4553F}.ok-sos span{font-size:11px;color:var(--mute);text-align:center}
#okNotes{width:100%;box-sizing:border-box;min-height:110px;border-radius:14px;padding:10px 12px;font:15px/1.45 inherit;resize:vertical}
</style>`);
const count = async () => {
  const set = (id, t) => { const e = $("#" + id); if(e) e.textContent = t };
  const n = (k, one, many) => { const c = (store.get(k, []) || []).length; return c ? c + " " + (c > 1 ? many : one) : "None yet" };
  set("okR", n("rtSaved", "route", "routes")); set("okS", n("stayFav", "stay", "stays")); set("okC", n("sos", "contact", "contacts"));
  try{ const d = await new Promise((ok, no) => { const q = indexedDB.open("ys-essentials", 1); q.onupgradeneeded = () => q.result.createObjectStore("areas", {keyPath: "id"}); q.onsuccess = () => ok(q.result); q.onerror = no });
    const c = await new Promise(ok => { const r = d.transaction("areas").objectStore("areas").count(); r.onsuccess = () => ok(r.result); r.onerror = () => ok(0) });
    set("okE", c ? c + (c > 1 ? " areas" : " area") : "None yet") }catch(e){ set("okE", "") }
  const on = navigator.onLine, box = $("#okNet"); if(box){ box.classList.toggle("off", !on); box.querySelector("b").textContent = on ? "You're online · save things now" : "You're offline · your saved things still work" }
  try{ const s = await navigator.storage.estimate(); set("okUse", Math.round(s.usage / 1048576) + " MB saved on this phone") }catch(e){}
};
const tile = (lat, lng, z) => { const m = 2 ** z, r = lat * Math.PI / 180; return [Math.floor((lng + 180) / 360 * m), Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * m)] };
const saveArea = async b => {
  if(!navigator.onLine) return toast("You're offline. Connect to the internet to save the map.");
  const me = YS.me(); if(!me || !me.lat) return toast("Your location isn't known yet.");
  b.disabled = true; b.textContent = "Saving map…";
  try{ navigator.storage && navigator.storage.persist && navigator.storage.persist() }catch(e){}
  const jobs = [];
  [[13, 1], [14, 2], [15, 2]].forEach(([z, r]) => { const [x, y] = tile(me.lat, me.lng, z);
    for(let dx = -r; dx <= r; dx++) for(let dy = -r; dy <= r; dy++) jobs.push(fetch(`https://tile.openstreetmap.org/${z}/${x + dx}/${y + dy}.png`, {mode: "no-cors"})) });
  await Promise.allSettled(jobs);
  store.set("offArea", {n: me.name || "your location", t: Date.now()});
  b.disabled = false; b.textContent = "✓ Map saved · tap to update"; $("#okAreaNote").textContent = "Saved around " + (me.name || "your location") + " on " + new Date().toLocaleDateString("en-IN");
  toast("Map saved. It shows even without signal."); count();
};
const build = () => {
  const el = $("#v-offline"), list = $("#offList"); if(!el || !list || $("#offKit")) return count();
  const a = store.get("offArea", null);
  list.insertAdjacentHTML("beforebegin", `<div id="offKit">
<div class="card ok-net" id="okNet"><i></i><b></b></div>
<p class="meta" id="okUse" style="margin:6px 2px 0"></p>
<h2>Your offline kit</h2>
<div class="ok-grid">
<button type="button" data-open="route"><span>🛣️</span>Saved routes<small id="okR"></small></button>
<button type="button" data-open="nearby"><span>🏥</span>Essentials<small id="okE"></small></button>
<button type="button" data-open="stays"><span>🏨</span>Saved stays<small id="okS"></small></button>
<button type="button" data-open="phrases"><span>🗣️</span>Phrasebook<small>Works offline</small></button>
<button type="button" data-open="sos"><span>🆘</span>SOS contacts<small id="okC"></small></button>
<button type="button" data-open="planner"><span>🗓️</span>Trip plan<small>Saved on phone</small></button>
</div>
<h2>Emergency numbers</h2>
<p class="meta" style="margin:-4px 2px 8px">Tap to call. Calls work without mobile data.</p>
<div class="ok-sos">${SOS.map(([n, l]) => `<a href="tel:${n}"><b>${n}</b><span>${esc(l)}</span></a>`).join("")}</div>
<h2>Map of my area</h2>
<div class="card"><p class="meta" id="okAreaNote" style="margin-top:0">${a ? "Saved around " + esc(a.n) + " on " + new Date(a.t).toLocaleDateString("en-IN") : "Save the map for about 5 km around you, so it still shows with no signal."}</p>
<button class="pri" type="button" id="okArea" style="width:100%">${a ? "✓ Map saved · tap to update" : "📥 Save map of my area"}</button></div>
<h2>Trip notes</h2>
<div class="card"><p class="meta" style="margin-top:0">Hotel address, booking numbers, bus timings. Kept only on this phone.</p>
<textarea id="okNotes" placeholder="e.g. Hotel Sunrise, near bus stand · Bus GJ-18 at 6:30 am"></textarea></div>
<h2>Saved places</h2></div>`);
  $("#okArea").onclick = e => saveArea(e.currentTarget);
  const nt = $("#okNotes"); nt.value = store.get("offNotes", ""); nt.oninput = () => store.set("offNotes", nt.value);
  count();
};
const hook = () => { const r = YS.renderers.offline; if(!r || r.kit) return; const f = () => { r(); build() }; f.kit = 1; YS.renderers.offline = f;
  if($("#v-offline.on")) f() };
hook(); addEventListener("load", hook);
addEventListener("online", count); addEventListener("offline", count);
})();
