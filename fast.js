// ---------- Speed: map data from the fastest server, results kept on the phone, nearby lists warmed up in the background ----------
(() => {
const {store} = YS;
const SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
const FRESH = 15 * 6e4, KEEP = 7 * 864e5;           // fresh for 15 min, usable for 7 days while a newer copy loads
const BOX = "yatra-data";
const mem = {};                                       // this visit's results
const keyOf = (kind, q) => kind + ":" + String(q).replace(/-?\d+\.\d{3,}/g, n => (+n).toFixed(2)); // ~1 km, so small GPS moves still hit

// saved results live in the phone's cache storage (falls back to memory only)
const getSaved = async k => {
  if(mem[k]) return mem[k];
  try{ const c = await caches.open(BOX), r = await c.match("/__d/" + encodeURIComponent(k)); if(r) return mem[k] = await r.json() }catch(e){}
  return null;
};
const putSaved = async (k, d) => {
  const v = {t: Date.now(), d}; mem[k] = v;
  try{ const c = await caches.open(BOX); await c.put("/__d/" + encodeURIComponent(k), new Response(JSON.stringify(v), {headers: {"Content-Type": "application/json"}})) }catch(e){}
};

// show a saved copy at once; fetch a newer one quietly when it's older than 15 minutes
const swr = (kind, q, live) => async (...a) => {
  const k = keyOf(kind, q), s = await getSaved(k), age = s ? Date.now() - s.t : 1e15;
  const fresh = () => live(...a).then(d => { putSaved(k, d); return d });
  if(s && age < KEEP){ if(age > FRESH && navigator.onLine && !busy[k]){ busy[k] = 1; fresh().catch(() => {}).finally(() => delete busy[k]) } return s.d }
  return fresh();
};
const busy = {};

// ask the first server; if it hasn't answered in 2.5 s ask the next one too; use whichever answers first
const race = q => new Promise((ok, fail) => {
  const ctl = SERVERS.map(() => new AbortController()), asked = new Set(), timers = [];
  let failed = 0, done = false;
  const finish = (err, j) => { if(done) return; done = true; timers.forEach(clearTimeout); ctl.forEach(c => { try{ c.abort() }catch(e){} }); err ? fail(err) : ok(j) };
  const ask = i => {
    if(done || i >= SERVERS.length || asked.has(i)) return; asked.add(i);
    timers.push(setTimeout(() => ask(i + 1), 2500));
    fetch(SERVERS[i], {method: "POST", body: "data=" + encodeURIComponent(q), headers: {"Content-Type": "application/x-www-form-urlencoded"}, signal: ctl[i].signal})
      .then(r => { if(!r.ok) throw 0; return r.json() })
      .then(j => finish(null, j))
      .catch(() => { if(++failed === SERVERS.length) finish(new Error("map data unavailable")); else ask(i + 1) });
  };
  timers.push(setTimeout(() => finish(new Error("map data timed out")), 30000));
  ask(0);
});
YS.overpass = q => swr("op", q, () => race(q))();

// Wikipedia places near a point: same idea
const wn = YS.wikiNear;
if(wn) YS.wikiNear = (lat, lng, r = 10000) => swr("wn", `${(+lat).toFixed(2)},${(+lng).toFixed(2)},${r}`, () => withTimeout(wn(lat, lng, r), 15000))();
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);

// warm up: a few seconds after opening, quietly load what people open most near them
const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 1)))(f, {timeout: 3000});
const warm = () => {
  if(!navigator.onLine || warm.done) return; const m = YS.me && YS.me(); if(!m || m.lat == null) return; warm.done = 1;
  idle(() => {
    // stays (Near my location and the selected place), nearby ATMs, places near you
    YS.overpass(`[out:json][timeout:25];nwr(around:6000,${m.lat},${m.lng})[tourism~"^(hotel|guest_house|hostel|motel|resort|camp_site|chalet|apartment)$"][name];out center 120;`).catch(() => {});
    setTimeout(() => { if(window.renderStays && !document.querySelector("#v-stays.on")) try{ window.renderStays() }catch(e){} }, 1500);
    setTimeout(() => YS.overpass(`[out:json][timeout:25];(node["amenity"="atm"](around:3000,${m.lat},${m.lng}););out center 60;`).catch(() => {}), 3000);
    setTimeout(() => YS.wikiNear && YS.wikiNear(m.lat, m.lng, 10000).catch(() => {}), 4500);
  });
};
setTimeout(warm, 4000); setTimeout(warm, 15000);
addEventListener("online", () => { warm.done = 0; setTimeout(warm, 2000) });
YS.fastClear = async () => { try{ await caches.delete(BOX) }catch(e){} Object.keys(mem).forEach(k => delete mem[k]) };
})();
