// ---------- Anonymous usage counts + private "App insights" page (admin only) ----------
// Only counts are stored (no names, no exact locations). One small document per day in Firestore "stats".
(() => {
const {$, esc, store, km, toast} = YS;
const ADMIN = "jayminkucha8585@gmail.com";
const isAdmin = () => { const u = window.firebase && firebase.auth && firebase.auth().currentUser; return !!(u && u.email && u.email.toLowerCase() === ADMIN) };
const day = (d = new Date()) => new Date(d.getTime() + 330 * 6e4).toISOString().slice(0, 10); // India date
const clean = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40) || "x";
const CITIES = [["Ahmedabad",23.03,72.58],["Vadodara",22.31,73.18],["Surat",21.17,72.83],["Rajkot",22.30,70.80],["Gandhinagar",23.22,72.65],["Bhavnagar",21.76,72.15],
  ["Jamnagar",22.47,70.06],["Junagadh",21.52,70.46],["Bhuj",23.24,69.67],["Anand",22.56,72.95],["Mehsana",23.60,72.39],["Navsari",20.95,72.93],["Morbi",22.82,70.84],["Porbandar",21.64,69.61]];
const city = () => { const m = YS.me(); if(!m || !m.live) return "Unknown";
  let best = null, d = 1e9; CITIES.forEach(c => { const x = km(m, {lat: c[1], lng: c[2]}); if(x < d){ d = x; best = c[0] } });
  if(d < 40) return best; return m.lat > 20 && m.lat < 24.8 && m.lng > 68 && m.lng < 74.6 ? "Other Gujarat" : "Outside Gujarat" };

// ---- counting ----
let pend = {}, timer = 0;
const add = (k, n = 1) => { pend[k] = (pend[k] || 0) + n; clearTimeout(timer); timer = setTimeout(flush, 15000) };
async function flush(){
  const keys = Object.keys(pend); if(!keys.length || !navigator.onLine || !window.CL) return;
  if(!(await CL.ready)) return; const db = CL.db(); if(!db) return;
  const inc = firebase.firestore.FieldValue.increment, batch = pend; pend = {};
  const d = {}, t = {};
  Object.entries(batch).forEach(([k, n]) => { d[k] = inc(n); if(/^(devices|installs|trips|offline|routes|sos)$/.test(k)) t[k] = inc(n) });
  try{
    await db.collection("stats").doc("d-" + day()).set(d, {merge: true});
    if(Object.keys(t).length) await db.collection("stats").doc("total").set(t, {merge: true});
  }catch(e){ Object.entries(batch).forEach(([k, n]) => pend[k] = (pend[k] || 0) + n) }
}
addEventListener("visibilitychange", () => { if(document.visibilityState === "hidden") flush() });

// one "user" per phone per day, with city and language
const seen = store.get("stDay", "");
if(seen !== day()){
  store.set("stDay", day()); add("users");
  if(!store.get("stDevice", 0)){ store.set("stDevice", 1); add("devices") }
  setTimeout(() => { add("c_" + clean(city())); add("l_" + clean(store.get("appLang", "en"))) }, 8000); // wait for GPS
}
if((matchMedia("(display-mode: standalone)").matches || navigator.standalone) && !store.get("stInst", 0)){ store.set("stInst", 1); add("installs") }

// features (once per screen per day per phone, so numbers mean "people who used it")
const used = store.get("stUsed", {d: "", v: []}); if(used.d !== day()){ used.d = day(); used.v = [] }
const feat = v => { if(!v || used.v.includes(v)) return; used.v.push(v); store.set("stUsed", used); add("f_" + clean(v)); if(v === "sos") add("sos") };
const show = YS.show; YS.show = v => { feat(v); return show(v) };
const op = window.openPlace; if(op) window.openPlace = id => { add("p_" + clean(id)); return op(id) };
const set = store.set; store.set = (k, v) => {
  if(k === "trip" && v && v.dest){ const o = store.get("trip", null); if(!o || o.start !== v.start || !o.dest || o.dest.n !== v.dest.n) add("trips") }
  return set.call(store, k, v) };
document.addEventListener("click", e => {
  if(e.target.closest("#nbDl")) add("offline");
  if(e.target.closest("#rtSave")) add("offline");
  if(e.target.closest("#rtGo")) add("routes");
  if(e.target.closest('a[href^="tel:112"]')) add("sos");
}, true);

// ---- admin page ----
$("main").insertAdjacentHTML("beforeend", `<section class="view" id="v-admin"></section>`);
TITLES.admin = "App insights";
const css = document.createElement("style");
css.textContent = `#v-admin .ag{display:grid;grid-template-columns:1fr 1fr;gap:10px}#v-admin .ag .card{margin:0}#v-admin .ag small{font-size:12px;opacity:.7;font-weight:600}
#v-admin .ag .n{font-size:26px;font-weight:900;margin-top:2px}#v-admin .bars{display:flex;align-items:flex-end;gap:4px;height:110px;padding-bottom:18px}
#v-admin .bars div{flex:1;background:linear-gradient(#2a9aa0,#0F5E63);border-radius:5px 5px 0 0;position:relative;min-height:2px}
#v-admin .bars div span{position:absolute;bottom:-17px;left:-4px;right:-4px;text-align:center;font-size:9px;opacity:.7}
#v-admin .bars div em{position:absolute;top:-15px;left:-4px;right:-4px;text-align:center;font-size:9px;font-style:normal;font-weight:700}
#v-admin .r{display:flex;align-items:center;gap:8px;font-size:13px;margin:7px 0}#v-admin .r i{font-style:normal;width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#v-admin .r .b{flex:1;height:9px;background:rgba(127,127,127,.18);border-radius:9px;overflow:hidden}#v-admin .r .b u{display:block;height:100%;background:#c77a45}
#v-admin .r em{font-style:normal;font-weight:700;min-width:34px;text-align:right}
#v-admin .rng{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}
@media print{body *{visibility:hidden}#v-admin,#v-admin *{visibility:visible}#v-admin{position:absolute;left:0;top:0;width:100%}#v-admin .noprint{display:none}}`;
document.head.appendChild(css);
const FN = {places:"Places",stays:"Stays",routes:"Compare transport",map:"Live map",nearby:"Nearby",route:"Along route",trip:"My trip",newtrip:"Plan a trip",days:"Day by day",
  planner:"Trip planner",split:"Split costs",weather:"Weather",translate:"Translate",phrases:"Phrases",sos:"SOS",safe:"I'm safe",live:"Live location",guide:"Trip guide",
  connect:"Buddies",group:"Group trip",passport:"Passport",journal:"Journal",photos:"Photo spots",golden:"Golden hour",fest:"Festivals",india:"All India",offline:"Offline",
  creator:"Creator",creators:"Creators",tips:"Tips",licence:"Licence",me:"Profile",home:"Home",fuel:"Petrol"};
const pname = id => { const p = (typeof PLACES !== "undefined" ? PLACES : []).find(x => clean(x.id) === id); return p ? p.n : id.replace(/_/g, " ") };
const LN = {en:"English",gu:"Gujarati",hi:"Hindi",mr:"Marathi",ta:"Tamil",te:"Telugu",bn:"Bengali",kn:"Kannada",ml:"Malayalam",pa:"Punjabi",ur:"Urdu"};
let range = 7;
const fmt = n => Math.round(n).toLocaleString("en-IN");
const bars = (rows, total) => rows.map(([k, n]) => `<div class="r"><i>${esc(k)}</i><div class="b"><u style="width:${Math.max(3, n / rows[0][1] * 100)}%"></u></div><em>${total ? Math.round(n / total * 100) + "%" : fmt(n)}</em></div>`).join("");
async function load(){
  const box = $("#adBody"); box.innerHTML = `<div class="empty">Loading…</div>`;
  if(!isAdmin()){ box.innerHTML = `<div class="empty">This page is only for the app owner.</div>`; return }
  try{
    await CL.ready; const db = CL.db(); await flush();
    let docs;
    if(range){ const ids = [...Array(range)].map((_, i) => "d-" + day(new Date(Date.now() - i * 864e5)));
      docs = (await Promise.all(ids.map(id => db.collection("stats").doc(id).get()))).map(s => ({id: s.id, d: s.exists ? s.data() : {}})) }
    else docs = (await db.collection("stats").get()).docs.filter(s => s.id.startsWith("d-")).map(s => ({id: s.id, d: s.data()})).sort((a, b) => a.id < b.id ? 1 : -1);
    const tot = await db.collection("stats").doc("total").get(), T = tot.exists ? tot.data() : {};
    const S = {}; docs.forEach(x => Object.entries(x.d).forEach(([k, v]) => S[k] = (S[k] || 0) + (+v || 0)));
    const pick = p => Object.entries(S).filter(([k]) => k.startsWith(p)).map(([k, v]) => [k.slice(p.length), v]).sort((a, b) => b[1] - a[1]);
    const daily = docs.slice(0, range === 1 ? 1 : 14).reverse();
    const feats = pick("f_").filter(([k]) => k !== "home").map(([k, v]) => [FN[k] || k, v]).slice(0, 10);
    const places = pick("p_").map(([k, v]) => [pname(k), v]).slice(0, 10);
    const cities = pick("c_").map(([k, v]) => [k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()), v]), langs = pick("l_").map(([k, v]) => [LN[k] || k, v]);
    const cs = cities.reduce((s, x) => s + x[1], 0), ls = langs.reduce((s, x) => s + x[1], 0);
    const label = range === 1 ? "today" : range ? `last ${range} days` : "all time";
    box.innerHTML = `<p class="meta">Yatra Saathi · ${label} · made ${new Date().toLocaleString("en-IN", {dateStyle: "medium", timeStyle: "short"})}</p>
      <div class="ag"><div class="card"><small>👥 Users (${label})</small><div class="n">${fmt(S.users || 0)}</div><span class="meta">${fmt(T.devices || 0)} phones all time</span></div>
      <div class="card"><small>📱 Installed app</small><div class="n">${fmt(S.installs || 0)}</div><span class="meta">${fmt(T.installs || 0)} all time</span></div>
      <div class="card"><small>🧳 Trips planned</small><div class="n">${fmt(S.trips || 0)}</div><span class="meta">${fmt(T.trips || 0)} all time</span></div>
      <div class="card"><small>📥 Offline saves</small><div class="n">${fmt(S.offline || 0)}</div><span class="meta">${fmt(T.offline || 0)} all time</span></div>
      <div class="card"><small>🛣️ Routes searched</small><div class="n">${fmt(S.routes || 0)}</div></div>
      <div class="card"><small>🆘 SOS used</small><div class="n">${fmt(S.sos || 0)}</div></div></div>
      ${daily.length > 1 ? `<h2>Daily users</h2><div class="card"><div class="bars">${(m => daily.map(x => `<div style="height:${(x.d.users || 0) / m * 100}%"><em>${x.d.users || 0}</em><span>${x.id.slice(10)}/${x.id.slice(7, 9)}</span></div>`).join(""))(Math.max(1, ...daily.map(x => x.d.users || 0)))}</div></div>` : ""}
      <h2>Most used features</h2><div class="card">${feats.length ? bars(feats) : `<div class="meta">No data yet.</div>`}<div class="meta">Number of people who opened each screen.</div></div>
      <h2>Most opened places</h2><div class="card">${places.length ? bars(places) : `<div class="meta">No data yet.</div>`}</div>
      <h2>Where users are</h2><div class="card">${cities.length ? bars(cities, cs) : `<div class="meta">No data yet.</div>`}<div class="meta">Nearest big city only, never the exact location.</div></div>
      <h2>App language</h2><div class="card">${langs.length ? bars(langs, ls) : `<div class="meta">No data yet.</div>`}</div>
      <p class="note">Only anonymous counts are collected: no names, phone numbers or exact locations.</p>
      <div class="row noprint"><button class="pri" type="button" id="adPrint" style="flex:1">📄 Save as PDF</button><button class="sec" type="button" id="adShare" style="flex:1">Share summary</button></div>`;
    $("#adPrint").onclick = () => print();
    $("#adShare").onclick = () => { const t = `Yatra Saathi – app usage (${label})\nUsers: ${fmt(S.users || 0)}\nPhones all time: ${fmt(T.devices || 0)}\nInstalled: ${fmt(S.installs || 0)}\nTrips planned: ${fmt(S.trips || 0)}\nOffline saves: ${fmt(S.offline || 0)}\nTop features: ${feats.slice(0, 3).map(x => x[0]).join(", ")}\nTop places: ${places.slice(0, 3).map(x => x[0]).join(", ")}\nhttps://jayminkucha8585-ai.github.io/yatra-saathi/`;
      navigator.share ? navigator.share({text: t}).catch(() => {}) : (navigator.clipboard.writeText(t), toast("Copied")) };
  }catch(e){ box.innerHTML = `<div class="empty">Couldn't load. Check the internet and try again.</div>` }
}
YS.renderers.admin = () => {
  const v = $("#v-admin");
  if(!v.innerHTML) v.innerHTML = `<div class="rng noprint">${[[1,"Today"],[7,"7 days"],[30,"30 days"],[0,"All time"]].map(([n, t]) => `<button type="button" class="chip${n === range ? " on" : ""}" data-rg="${n}">${t}</button>`).join("")}
    <button type="button" class="chip" data-rg="re">↻ Refresh</button></div><div id="adBody"></div>`;
  v.querySelector(".rng").onclick = e => { const b = e.target.closest("[data-rg]"); if(!b) return; if(b.dataset.rg !== "re"){ range = +b.dataset.rg; v.querySelectorAll("[data-rg]").forEach(x => x.classList.toggle("on", x === b)) } load() };
  load();
};
// a button on the Profile page, only for the owner
const me = YS.renderers.me;
YS.renderers.me = () => { me && me(); const box = $("#v-me"); if(!box || !isAdmin() || $("#adOpen")) return;
  box.insertAdjacentHTML("afterbegin", `<button class="pri" type="button" id="adOpen" data-open="admin" style="width:100%;margin-bottom:10px">📊 App insights (only you can see this)</button>`) };
if(window.firebase && firebase.auth) firebase.auth().onAuthStateChanged(() => { if($("#v-me.on")) YS.renderers.me() });
})();
