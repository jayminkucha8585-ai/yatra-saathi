// ---------- Navigate: Google-Maps-style full-screen map with search, nearby places, routes and live turn-by-turn ----------
(() => {
const {$, $$, esc, km, store, toast} = YS;
const v = document.createElement("section"); v.className = "view"; v.id = "v-go"; $("main").appendChild(v);
TITLES.go = "Navigate";
const MODES = [["car", "🚗", "Drive"], ["two", "🛵", "Two-wheeler"], ["walk", "🚶", "Walk"], ["cycle", "🚲", "Cycle"]];
const NEAR = [["hospital", "🏥", "Hospital"], ["fuel", "⛽", "Petrol"], ["atm", "🏧", "ATM"], ["bus station", "🚌", "Bus stand"], ["railway station", "🚆", "Station"], ["pharmacy", "💊", "Medical"], ["restaurant", "🍽️", "Food"], ["hotel", "🏨", "Hotels"], ["police", "👮", "Police"], ["toilets", "🚻", "Toilets"]];
const ROUTER = {car: "https://router.project-osrm.org", two: "https://router.project-osrm.org", walk: "https://routing.openstreetmap.de/routed-foot", cycle: "https://routing.openstreetmap.de/routed-bike"};
const BY = {car: "by car", two: "by two-wheeler", walk: "on foot", cycle: "by cycle"};
const ARROW = {left:"↰", right:"↱", "sharp left":"↰", "sharp right":"↱", "slight left":"↖", "slight right":"↗", straight:"↑", uturn:"↶"};

v.innerHTML = `<div id="gmMap"></div>
<div class="gm-pick" id="gmPick" hidden>📍</div>
<div class="gm-top" id="gmTop">
<div class="gm-bar"><button type="button" class="gm-ic" id="gmBack" aria-label="Back">‹</button><button type="button" class="gm-q" id="gmOpen">Search here</button></div>
<div class="gm-chips">${NEAR.map(n => `<button type="button" data-near="${n[0]}" data-nm="${n[2]}" data-ic="${n[1]}">${n[1]} ${n[2]}</button>`).join("")}</div>
</div>
<div class="gm-top" id="gmDir" hidden>
<div class="gm-ft"><button type="button" class="gm-ic" id="gmDirBack" aria-label="Back">‹</button>
<div class="gm-fields"><div class="gm-f"><i class="gm-dot"></i><span>Your location</span></div><button type="button" class="gm-f" id="gmTo"><i class="gm-pin"></i><span id="gmToTx"></span></button></div></div>
<div class="gm-modes" id="gmModes">${MODES.map(m => `<button type="button" data-gm="${m[0]}" aria-label="${m[2]}">${m[1]} <small>–</small></button>`).join("")}</div>
</div>
<div class="gm-turn" id="gmTurn" hidden><b id="gmTi">↑</b><div><div class="gm-td" id="gmTd"></div><div class="gm-tt" id="gmTt"></div></div></div>
<div class="gm-then" id="gmThen" hidden></div>
<div class="gm-fabs" id="gmFabs"><button type="button" class="gm-fab" id="gmVoice" aria-label="Voice directions" hidden>🔊</button><button type="button" class="gm-fab" id="gmLoc" aria-label="Show my location">◎</button><button type="button" class="gm-fab gm-go" id="gmDirBtn" aria-label="Directions"><svg viewBox="0 0 24 24"><path d="M12 2 2 12l10 10 10-10zm1 13v-3H9v3H7v-4a1 1 0 0 1 1-1h5V7l4 4z"/></svg></button></div>
<div class="gm-sheet" id="gmSheet"></div>
<div class="gm-search" id="gmSearch" hidden>
<div class="gm-sbar"><button type="button" class="gm-ic" id="gmSBack" aria-label="Back">‹</button><form id="gmForm"><input id="gmQ" type="search" enterkeyhint="search" placeholder="Choose destination" autocomplete="off" aria-label="Search a place"></form></div>
<button type="button" class="gm-row" id="gmOnMap"><i>📍</i><span>Choose on map</span></button>
<div class="gm-hw">${[["home","🏠","Home"],["work","💼","Work"]].map(h => `<button type="button" data-hw="${h[0]}"><i>${h[1]}</i><span><b>${h[2]}</b><small></small></span></button>`).join("")}</div>
<h4 id="gmListH">Recent</h4><ul class="gm-list" id="gmList"></ul>
</div>`;

let m, meMk, dstMk, line, pins = [], state = "", dest = null, mode = store.get("goMode", "car");
let routes = {}, steps = [], pts = [], cum = [], follow = true, watch = null, timer = null, lastFix = null, heading = 0;
let spoken = {}, voice = store.get("goVoice", true), pendingHW = "", lastReroute = 0, offCount = 0, lock = null, results = [];
const me = () => lastFix || YS.me();
const fmt = d => d >= 1000 ? (d/1000).toFixed(d < 10000 ? 1 : 0) + " km" : Math.max(10, Math.round(d/10)*10) + " m";
const mins = s => { const n = Math.max(1, Math.round(s/60)); return n < 60 ? n + " min" : Math.floor(n/60) + " h" + (n%60 ? " " + n%60 + " min" : "") };
const dKm = p => fmt(km(me(), p) * 1000);
const short = r => { const a = r.address || {}; return [a.road, a.suburb || a.neighbourhood || a.village, a.city || a.town || a.county].filter(Boolean).slice(0, 2).join(", ") };
const credit = `<p class="gm-credit">Map and places © OpenStreetMap contributors</p>`;
const clock = s => new Date(Date.now() + s*1000).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});

function say(s){
const o = s.maneuver, t = o.type, mod = o.modifier || "", road = s.name ? " onto " + s.name : "";
let x;
if(t === "depart") x = "Head out" + (s.name ? " on " + s.name : "");
else if(t === "arrive") x = "Arrive at " + dest.name;
else if(t === "roundabout" || t === "rotary") x = `At the roundabout, take exit ${o.exit || 1}${road}`;
else if(t === "fork") x = `Keep ${mod.includes("left") ? "left" : "right"} at the fork${road}`;
else if(t === "merge") x = "Merge" + road;
else if(t === "on ramp") x = "Take the ramp" + road;
else if(t === "off ramp") x = "Take the exit" + road;
else if(mod === "uturn") x = "Make a U-turn" + road;
else if(mod === "straight" || t === "continue" || t === "new name") x = "Continue straight" + road;
else x = `Turn ${mod}${road}`;
return {x, i: t === "arrive" ? "◉" : ARROW[mod] || "↑", at: {lat: o.location[1], lng: o.location[0]}};
}
function speak(t){
if(!voice || !window.speechSynthesis) return;
try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-IN"; speechSynthesis.speak(u) }catch(e){}
}

// ---------- map ----------
function initMap(){
m = L.map("gmMap", {zoomControl:false, attributionControl:false}).setView([me().lat, me().lng], 15);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom:19}).addTo(m);
line = L.polyline([], {color:"#1a73e8", weight:7, opacity:.95}).addTo(m);
meMk = L.marker([me().lat, me().lng], {icon: L.divIcon({className:"", html:'<div class="gm-me"><i class="gm-arrow"></i></div>', iconSize:[24,24], iconAnchor:[12,12]}), zIndexOffset:1000}).addTo(m);
m.on("dragstart", () => { follow = false; $("#gmLoc").classList.add("off") });
}
const pin = (p, cls) => L.marker([p.lat, p.lng], {icon: L.divIcon({className:"", html:`<div class="gm-mk ${cls || ""}"></div>`, iconSize:[30,40], iconAnchor:[15,38]})});
function clearPins(){ pins.forEach(p => m.removeLayer(p)); pins = [] }
function fit(list){
if(!list.length) return;
const b = L.latLngBounds(list.map(p => [p.lat, p.lng]));
const top = (state === "route" ? $("#gmDir") : $("#gmTop")).offsetHeight + 24, bot = $("#gmSheet").offsetHeight + 24;
m.fitBounds(b, {paddingTopLeft:[30, top], paddingBottomRight:[30, bot], maxZoom:17});
}

// ---------- screens ----------
function setState(s){
state = s; v.dataset.s = s;
$("#gmTop").hidden = !["explore", "results"].includes(s);
$("#gmDir").hidden = s !== "route";
$("#gmTurn").hidden = $("#gmThen").hidden = s !== "drive";
$("#gmVoice").hidden = s !== "drive";
$("#gmDirBtn").hidden = !["explore", "results"].includes(s);
$("#gmPick").hidden = s !== "pickmap";
$("#gmFabs").hidden = s === "pickmap";
}
function sheet(html){ $("#gmSheet").innerHTML = `<div class="gm-grab"></div>` + html; $("#gmFabs").style.bottom = ($("#gmSheet").offsetHeight + 12) + "px" }
const row = (p, i) => `<li><button type="button" data-res="${i}"><span class="gm-ri">${p.icon || "📍"}</span><span class="gm-rt"><b>${esc(p.name)}</b><small>${esc(p.sub || "")}</small></span><span class="gm-rd">${dKm(p)}</span></button></li>`;
function explore(){
setState("explore"); clearPins(); line.setLatLngs([]); if(dstMk){ m.removeLayer(dstMk); dstMk = null }
results = store.get("goRecent", []).slice(0, 3).map(x => ({...x, icon: "🕘"}));
sheet(results.length ? `<h4 class="gm-h">Recent</h4><ul class="gm-list">${results.map(row).join("")}</ul>${credit}` : `<p class="gm-sub">Search a place or tap a button above to find what is near you.</p>${credit}`);
follow = true; $("#gmLoc").classList.remove("off"); m.setView([me().lat, me().lng], Math.max(m.getZoom(), 15));
}
function showResults(title, list){
setState("results"); results = list; clearPins();
list.forEach(p => { const k = pin(p, "sm").addTo(m); k.on("click", () => openRoute(p)); pins.push(k) });
sheet(`<h4 class="gm-h">${esc(title)}</h4>${list.length ? `<ul class="gm-list">${list.map(row).join("")}</ul>` : `<p class="gm-sub">Nothing found nearby. Try searching by name.</p>`}${credit}`);
if(list.length) fit(list.slice(0, 8).concat([me()]));
}
async function geo(q, near){
const p = me(), d = near ? .08 : 1.5;
const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=${near ? 15 : 10}&addressdetails=1&viewbox=${p.lng-d},${p.lat+d},${p.lng+d},${p.lat-d}${near ? "&bounded=1" : ""}&q=${encodeURIComponent(q)}`;
const j = await (await fetch(url)).json();
const out = j.map(r => ({lat: +r.lat, lng: +r.lon, name: r.name || r.display_name.split(",")[0], sub: short(r)}));
return near ? out.sort((a, b) => km(p, a) - km(p, b)) : out;
}
async function nearby(key, name, icon){
setState("results"); sheet(`<p class="gm-sub">Finding ${esc(name.toLowerCase())} near you…</p>`);
try{ showResults("Nearby: " + name, (await geo(key, true)).map(r => ({...r, icon}))) }
catch(e){ sheet(`<p class="gm-sub">Could not search. Check your internet.</p>`) }
}

// ---------- search screen ----------
function openSearch(hw){
pendingHW = hw || "";
$("#gmSearch").hidden = false;
$("#gmQ").value = ""; $("#gmQ").placeholder = pendingHW ? `Search your ${pendingHW} address` : "Choose destination";
const H = store.get("goHome"), W = store.get("goWork");
$$("#gmSearch [data-hw]").forEach(b => { const s = b.dataset.hw === "home" ? H : W; b.querySelector("small").textContent = s ? s.name : "Set location" });
results = store.get("goRecent", []).map(x => ({...x, icon: "🕘"}));
$("#gmListH").textContent = results.length ? "Recent" : "";
$("#gmList").innerHTML = results.map(row).join("");
setTimeout(() => $("#gmQ").focus(), 50);
}
const closeSearch = () => { $("#gmSearch").hidden = true; $("#gmQ").blur() };
$("#gmForm").onsubmit = async e => {
e.preventDefault(); const q = $("#gmQ").value.trim(); if(!q) return; $("#gmQ").blur();
$("#gmListH").textContent = "Searching…"; $("#gmList").innerHTML = "";
try{ results = await geo(q); $("#gmListH").textContent = results.length ? "Results" : "Nothing found. Try another name or add the city."; $("#gmList").innerHTML = results.map(row).join("") }
catch(err){ $("#gmListH").textContent = "Could not search. Check your internet." }
};
function picked(p){
if(pendingHW){ store.set(pendingHW === "home" ? "goHome" : "goWork", {lat: p.lat, lng: p.lng, name: p.name, sub: p.sub}); toast((pendingHW === "home" ? "Home" : "Work") + " saved"); pendingHW = "" }
closeSearch(); openRoute(p);
}

// ---------- route ----------
async function getRoute(md, to){
const f = me(), r = await fetch(`${ROUTER[md]}/route/v1/driving/${f.lng},${f.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`);
const j = await r.json(); if(j.code !== "Ok") throw 0; return j.routes[0];
}
function useRoute(rt){
pts = rt.geometry.coordinates.map(c => ({lat: c[1], lng: c[0]}));
cum = [0]; for(let i = 1; i < pts.length; i++) cum.push(cum[i-1] + km(pts[i-1], pts[i]) * 1000);
steps = rt.legs[0].steps.map(s => { const o = say(s); let bi = 0, bd = 1e9; pts.forEach((p, i) => { const d = km(p, o.at); if(d < bd){ bd = d; bi = i } }); o.k = bi; return o });
line.setLatLngs(pts.map(p => [p.lat, p.lng]));
}
const via = rt => { const c = {}; let best = "", bl = 0; rt.legs[0].steps.forEach(s => { if(s.name){ c[s.name] = (c[s.name] || 0) + s.distance; if(c[s.name] > bl){ bl = c[s.name]; best = s.name } } }); return best };
function openRoute(p){
dest = {lat: p.lat, lng: p.lng, name: p.name, sub: p.sub || ""};
store.set("goRecent", [dest, ...store.get("goRecent", []).filter(r => r.name !== dest.name)].slice(0, 8));
setState("route"); clearPins(); $("#gmToTx").textContent = dest.name; line.setLatLngs([]);
if(dstMk) m.removeLayer(dstMk); dstMk = pin(dest).addTo(m);
routes = {}; paintModes();
sheet(`<p class="gm-sub">Finding the best route…</p>`); fit([me(), dest]);
const want = mode === "two" ? "car" : mode, to = dest;
["car", "walk", "cycle"].forEach(md => getRoute(md, to).then(rt => { if(to !== dest) return; routes[md] = rt; if(md === "car") routes.two = rt; paintModes(); if(md === want) showRoute() }).catch(() => { if(md === want && to === dest) noRoute() }));
}
function paintModes(){
$$("#gmModes [data-gm]").forEach(b => { const rt = routes[b.dataset.gm]; b.setAttribute("aria-pressed", b.dataset.gm === mode); b.querySelector("small").textContent = rt ? mins(rt.duration) : "–" });
}
function showRoute(){
const rt = routes[mode]; if(!rt || state !== "route") return;
useRoute(rt); const w = via(rt);
sheet(`<div class="gm-big">${mins(rt.duration)} <small>(${fmt(rt.distance)})</small></div>
<p class="gm-sub">Best route ${BY[mode]}${w ? " · via " + esc(w) : ""} · arrive ${clock(rt.duration)}</p>
<div class="gm-row2"><button type="button" class="gm-start" id="gmStart">▲ Start</button><button type="button" class="gm-steps" id="gmStepsBtn">☰ Steps</button></div>
<ol class="gm-stl" id="gmStl" hidden>${steps.map((s, i) => `<li data-st="${i}"><b>${s.i}</b><span>${esc(s.x)}</span></li>`).join("")}</ol>
<p class="gm-credit">Route from OpenStreetMap. No live traffic: always follow road signs.</p>`);
fit(pts.concat([me(), dest]));
}
function noRoute(){
if(state !== "route") return;
line.setLatLngs([[me().lat, me().lng], [dest.lat, dest.lng]]);
sheet(`<div class="gm-big">${dKm(dest)} <small>straight line</small></div><p class="gm-sub">Could not find a road route. Check your internet and try again.</p><div class="gm-row2"><button type="button" class="gm-start" id="gmRetry">Try again</button></div>`);
}

// ---------- live navigation ----------
function nearestIdx(p){
let bi = 0, bd = 1e9;
for(let i = 0; i < pts.length; i++){ const d = km(p, pts[i]); if(d < bd){ bd = d; bi = i } }
const kx = 111320*Math.cos(p.lat*Math.PI/180), ky = 110540;
const seg = (a, b) => { const ax = (a.lng-p.lng)*kx, ay = (a.lat-p.lat)*ky, dx = (b.lng-a.lng)*kx, dy = (b.lat-a.lat)*ky, l = dx*dx+dy*dy;
const t = l ? Math.max(0, Math.min(1, -(ax*dx+ay*dy)/l)) : 0; return Math.hypot(ax+t*dx, ay+t*dy) };
let off = bd*1000; if(bi > 0) off = Math.min(off, seg(pts[bi-1], pts[bi])); if(bi < pts.length-1) off = Math.min(off, seg(pts[bi], pts[bi+1]));
return {i: bi, off};
}
async function start(){
setState("drive"); follow = true; spoken = {}; offCount = 0; $("#gmLoc").classList.remove("off");
$("#gmVoice").textContent = voice ? "🔊" : "🔇";
sheet(`<div class="gm-drive"><button type="button" class="gm-x" id="gmStop" aria-label="End navigation">✕</button><div class="gm-eta"><b id="gmEta"></b><div id="gmEtaS"></div></div></div>`);
if(!YS.me().live) toast("Turn on location so the map can follow you");
if(navigator.geolocation) watch = navigator.geolocation.watchPosition(onFix, () => {}, {enableHighAccuracy:true, maximumAge:0, timeout:15000});
timer = setInterval(tick, 2000); tick();
if(steps[0]) speak(steps[0].x);
try{ lock = await navigator.wakeLock?.request("screen") }catch(e){}
}
function onFix(p){
const n = {lat: p.coords.latitude, lng: p.coords.longitude, live: true};
if(lastFix && km(lastFix, n) < .005) return;
if(lastFix){ const r = Math.PI/180, y = Math.sin((n.lng-lastFix.lng)*r)*Math.cos(n.lat*r), x = Math.cos(lastFix.lat*r)*Math.sin(n.lat*r)-Math.sin(lastFix.lat*r)*Math.cos(n.lat*r)*Math.cos((n.lng-lastFix.lng)*r); heading = Math.atan2(y, x)/r }
lastFix = n; tick();
}
function stopDrive(){
clearInterval(timer); timer = null;
if(watch !== null){ navigator.geolocation.clearWatch(watch); watch = null }
lastFix = null; if(lock){ lock.release().catch(() => {}); lock = null }
try{ speechSynthesis.cancel() }catch(e){}
}
async function reroute(){
lastReroute = Date.now(); toast("Finding a new route…"); speak("Finding a new route");
try{ const rt = await getRoute(mode === "two" ? "car" : mode, dest); routes[mode] = rt; useRoute(rt); spoken = {} }catch(e){}
}
function tick(){
if(!v.classList.contains("on")){ if(state === "drive"){ stopDrive(); setState("route") } return }
const p = me(); meMk.setLatLng([p.lat, p.lng]);
const a = document.querySelector("#v-go .gm-arrow"); if(a) a.style.transform = `rotate(${heading}deg)`;
if(state !== "drive" || !pts.length) return;
if(follow) m.setView([p.lat, p.lng], Math.max(m.getZoom(), 17));
const {i, off} = nearestIdx(p);
if(off > 60){ if(++offCount >= 2 && Date.now() - lastReroute > 15000){ offCount = 0; reroute(); return } } else offCount = 0;
const left = Math.max(0, cum[cum.length-1] - cum[i] + Math.min(off, 60));
const rt = routes[mode], sec = rt ? rt.duration * left / Math.max(1, rt.distance) : left / 8;
$("#gmEta").textContent = mins(sec); $("#gmEtaS").textContent = `${fmt(left)} · arrive ${clock(sec)}`;
if(left < 30 || km(p, dest) < .03){
$("#gmTi").textContent = "◉"; $("#gmTd").textContent = "You have arrived"; $("#gmTt").textContent = dest.name; $("#gmThen").hidden = true;
if(!spoken.arrived){ spoken.arrived = 1; speak("You have arrived at " + dest.name); toast("You have arrived") }
return;
}
let s = steps.findIndex((x, k) => k > 0 && x.k > i); if(s < 0) s = steps.length - 1;
const st = steps[s], dist = Math.max(0, cum[st.k] - cum[i]);
$("#gmTi").textContent = st.i; $("#gmTd").textContent = fmt(dist); $("#gmTt").textContent = st.x;
const nx = steps[s+1]; $("#gmThen").hidden = !nx; if(nx) $("#gmThen").textContent = "Then " + nx.i;
if(dist < 300 && dist > 60 && !spoken["a"+s]){ spoken["a"+s] = 1; speak(`In ${fmt(dist).replace(" m", " metres").replace(" km", " kilometres")}, ${st.x}`) }
else if(dist <= 60 && !spoken["b"+s]){ spoken["a"+s] = spoken["b"+s] = 1; speak(st.x) }
}

// ---------- buttons ----------
v.addEventListener("click", e => {
const t = e.target;
if(t.closest("#gmBack")){ state === "results" ? explore() : YS.show(YS.last || "home"); return }
if(t.closest("#gmOpen") || t.closest("#gmDirBtn") || t.closest("#gmTo")){ openSearch(); return }
if(t.closest("#gmSBack")){ closeSearch(); pendingHW = ""; return }
if(t.closest("#gmDirBack")){ explore(); return }
const n = t.closest("[data-near]"); if(n){ nearby(n.dataset.near, n.dataset.nm, n.dataset.ic); return }
const r = t.closest("[data-res]"); if(r){ const p = results[+r.dataset.res]; $("#gmSearch").hidden ? openRoute(p) : picked(p); return }
const hw = t.closest("[data-hw]");
if(hw){ const s = store.get(hw.dataset.hw === "home" ? "goHome" : "goWork"); if(s) picked(s); else { openSearch(hw.dataset.hw); toast(`Search your ${hw.dataset.hw} address and tap it to save`) } return }
if(t.closest("#gmOnMap")){ closeSearch(); setState("pickmap"); sheet(`<p class="gm-sub">Move the map to put the pin on the place</p><div class="gm-row2"><button type="button" class="gm-steps" id="gmPickNo">Cancel</button><button type="button" class="gm-start" id="gmPickOk">Done</button></div>`); return }
if(t.closest("#gmPickNo")){ explore(); return }
if(t.closest("#gmPickOk")){ const c = m.getCenter(); picked({lat: c.lat, lng: c.lng, name: "Dropped pin", sub: c.lat.toFixed(5) + ", " + c.lng.toFixed(5)}); return }
const md = t.closest("[data-gm]"); if(md){ mode = md.dataset.gm; store.set("goMode", mode); paintModes(); routes[mode] ? showRoute() : sheet(`<p class="gm-sub">Finding the best route…</p>`); return }
if(t.closest("#gmStart")){ start(); return }
if(t.closest("#gmRetry")){ openRoute(dest); return }
if(t.closest("#gmStepsBtn")){ const l = $("#gmStl"); l.hidden = !l.hidden; $("#gmFabs").style.bottom = ($("#gmSheet").offsetHeight + 12) + "px"; return }
const st = t.closest("[data-st]"); if(st){ const s = steps[+st.dataset.st]; follow = false; m.setView([s.at.lat, s.at.lng], 17); return }
if(t.closest("#gmStop")){ stopDrive(); setState("route"); showRoute(); return }
if(t.closest("#gmLoc")){ follow = true; $("#gmLoc").classList.remove("off"); m.setView([me().lat, me().lng], Math.max(m.getZoom(), state === "drive" ? 17 : 15)); return }
if(t.closest("#gmVoice")){ voice = !voice; store.set("goVoice", voice); $("#gmVoice").textContent = voice ? "🔊" : "🔇"; if(!voice) try{ speechSynthesis.cancel() }catch(err){} return }
});

YS.renderers.go = () => {
setTimeout(() => {
if(!m) initMap();
m.invalidateSize();
if(!state || state === "drive") explore();
}, 30);
};
// every "directions" button in the app now opens this map
YS.nav = (lat, lng, name) => { const s = document.getElementById("sheet"); if(s) s.classList.remove("on"); YS.show("go"); setTimeout(() => openRoute({lat: +lat, lng: +lng, name: name || "Destination"}), 80) };
setInterval(() => { if(m && v.classList.contains("on") && state !== "drive") meMk.setLatLng([me().lat, me().lng]) }, 3000);
})();
