// ---------- Home: MakeMyTrip-style start screen ----------
(() => {
const {$, $$, esc, store, toast, placeOptions} = YS;
const I = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const TILES = [
["map","Live map",'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>'],
["weather","Weather",'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>'],
["translate","Translate",'<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-3 7-6 8M13 21l4-9 4 9M14.5 18h5"/>'],
["guide","Trip guide",'<path d="M6 3h11a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-3 1V5a2 2 0 0 1 2-2z"/><path d="M9 8h6M9 12h6"/>'],
["connect","Buddies",'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 2 6 5.5"/>'],
["group","Group trip",'<rect x="3" y="5" width="18" height="12" rx="3"/><path d="M3 11h18M7 21v-4M17 21v-4"/>'],
["creator","Creator",'<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>'],
["fuel","Petrol",'<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 3v6a2 2 0 0 0 4 0V9l-3-3"/>']
];
const MODES = [["Bus","State bus"],["Train","Train"],["Car","Car"],["Bike","Bike"],["Boat","Boat"]];
const soon = new Date(Date.now() + 2*864e5).toISOString().slice(0,10);
$("#v-home").innerHTML = `
<div class="tiles"><button type="button" class="tile-go" data-open="go"><i>${I('<path d="M12 2 4.5 20.3l.7.7L12 18l6.8 3 .7-.7z"/>')}</i><span><b>Navigate</b><small>Live directions</small></span></button>${TILES.map(t => `<button type="button" ${t[0] === "fuel" ? 'data-act="fuel"' : `data-open="${t[0]}"`}><i>${I(t[2])}</i>${t[1]}</button>`).join("")}</div>
<div class="search">
<div class="seg" id="hMode">${MODES.map(m => `<button type="button" data-m="${m[0]}" aria-pressed="false">${m[0]}</button>`).join("")}</div>
<div class="fields">
<div class="fld">From<b id="hFrom">Your location</b><span id="hFromSub"></span></div>
<label class="fld">To<select id="hTo">${placeOptions()}</select></label>
<label class="fld">Date<input id="hDate" type="date" value="${esc(store.get("tripDate", soon))}"></label>
<label class="fld">Travellers<input id="hPpl" type="number" min="1" max="200" value="2"></label>
</div>
<button class="go" id="hGo" type="button">COMPARE &amp; PLAN</button>
</div>
<h2>Hidden gems &amp; remote temples</h2>
<div class="offers gems">${PLACES.filter(p => p.rem).map(p => `<button class="gem-card" type="button" data-place="${p.id}"><span class="pc-img" data-photo="${p.id}"><b>${esc(p.n[0])}</b></span><b>${esc(p.n)}</b><span class="meta">${esc(p.c)} · ${esc(p.best)}</span></button>`).join("")}</div>
<h2>Offers &amp; trip tips</h2>
<div class="offers">
<button class="offer a" type="button" data-place="rann"><small>Season</small><b>Rann Utsav season</b><span>Tent city near Dhordo, Nov to Feb</span></button>
<button class="offer b" type="button" data-open="group"><small>Students</small><b>School trip bus quotes</b><span>Tell us the group size, we call back</span></button>
<button class="offer b" type="button" data-place="gir"><small>Wildlife</small><b>Gir lion safari</b><span>Best Dec to Mar, book safaris early</span></button>
</div>`;

const sel = store.get("sel", null); if(sel) $("#hTo").value = sel;
let mode = store.get("mode", "Bus");
const paint = () => $$("#hMode button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === mode));
$$("#hMode button").forEach(b => b.onclick = () => { mode = b.dataset.m; store.set("mode", mode); paint() });
paint();

$("#hGo").onclick = async () => {
const id = $("#hTo").value, p = PLACES.find(x => x.id === id);
selectPlace(id);
$("#ppl").value = Math.max(1, Math.min(200, +$("#hPpl").value || 1));
store.set("tripDate", $("#hDate").value);
YS.show("routes");
await renderRoutes();
const dt = $("#hDate").value;
if(dt) $("#dist").textContent += " · trip on " + new Date(dt).toLocaleDateString("en-IN", {day:"numeric", month:"short"});
if(mode === "Boat"){ toast(p.boat ? "The Okha ferry is included in every option" : "No boat needed for " + p.n + ". Showing road and rail options."); return }
if(mode === "Train" && !p.rail){ toast("No direct train to " + p.n + ". Showing other options."); return }
const name = MODES.find(m => m[0] === mode)[1];
const card = $$("#modeList .card").find(c => c.querySelector("h3").textContent.startsWith(name));
if(card){ card.classList.add("pick"); card.scrollIntoView({block:"center", behavior:"smooth"}) }
};

YS.renderers.home = () => {
const m = YS.me();
$("#hFrom").textContent = m.name || "Your location";
$("#hFromSub").textContent = m.live ? "Your live location" : "Approximate location";
};

// navigation: Home replaces Map as a main tab; Map opens from the tiles
MAIN.splice(MAIN.indexOf("map"), 1, "home"); MAIN.splice(MAIN.indexOf("more"), 1, "me");
TITLES.home = "Yatra Saathi"; TITLES.map = "Live map"; TITLES.routes = "Compare transport"; TITLES.me = "My profile";
YS.last = "home";
document.addEventListener("click", e => {
const pl = e.target.closest("[data-place]"); if(pl){ openPlace(pl.dataset.place); return }
if(e.target.closest('[data-act="fuel"]')){ YS.show("map"); setTimeout(() => { if($("#fuel").getAttribute("aria-pressed") !== "true") $("#fuel").click() }, 300); return }
const nv = e.target.closest("nav [data-v]"); if(nv){ YS.last = nv.dataset.v; return }
const op = e.target.closest("[data-open]");
if(op && !MAIN.includes(op.dataset.open)) $$("nav button").forEach(b => b.dataset.v === YS.last ? b.setAttribute("aria-current","page") : b.removeAttribute("aria-current"));
});
$("#back").onclick = () => YS.show(YS.last || "home");
// after a refresh, stay on the same main page (a fresh app open still starts on Home)
const PAGES = ["home","places","stays","routes","gallery","me"];
const keep = p => { if(PAGES.includes(p)) try{ sessionStorage.setItem("ys-page", p) }catch(e){} };
let sp = null; try{ sp = sessionStorage.getItem("ys-page") }catch(e){}
const late = sp;
if(!PAGES.includes(sp) || !document.getElementById("v-" + sp)) sp = "home";
YS.last = sp; YS.show(sp); YS.paintPhotos && YS.paintPhotos($("#v-home"));
const sh = YS.show; YS.show = function(p){ keep(p); return sh.apply(this, arguments) };
document.addEventListener("click", e => { const b = e.target.closest("nav [data-v]"); if(b) keep(b.dataset.v) }, true);
// pages added later (like Media) open once everything has loaded
addEventListener("load", () => { const v = document.getElementById("v-" + late); if(late !== sp && PAGES.includes(late) && v && !v.classList.contains("on")){ YS.last = late; YS.show(late) } });
})();
// trip search: no dates in the past, a − / + travellers stepper, and the offline kit
(() => {
const {$} = YS, d = $("#hDate"), t = $("#hPpl");
document.body.append(Object.assign(document.createElement("script"), {src: "offkit.js"}));
if(!d || !t) return;
document.head.insertAdjacentHTML("beforeend", `<style id="hSearchCss">
/* Home trip search: one clean route card */
#v-home .search{padding:14px!important;gap:12px;border-radius:26px!important}
#v-home .fields{grid-template-columns:1fr 1fr;gap:10px}
#v-home .fld{position:relative;border:0!important;margin:0;background:rgba(128,140,150,.10);border-radius:16px;padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mute)}
#v-home .fld input,#v-home .fld select{display:block;width:100%;margin:2px 0 0;min-height:30px;padding:0;border:0!important;border-radius:0;background:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none;font:700 17px/1.25 "Hind Vadodara",system-ui,sans-serif;letter-spacing:0;text-transform:none;color:var(--ink);outline:0}
#v-home .fld b{font:700 17px/1.3 "Hind Vadodara",system-ui,sans-serif;letter-spacing:0;text-transform:none;margin-top:2px}
#hFrom::first-letter{text-transform:uppercase}
#hFromSub{display:block;font-size:12px;font-weight:500;letter-spacing:0;text-transform:none}
/* From → To joined, with a dotted route line */
#v-home .f-from,#v-home .f-to{grid-column:1/-1;padding-left:46px}
#v-home .f-from{border-radius:18px 18px 4px 4px}
#v-home .f-to{border-radius:4px 4px 18px 18px;margin-top:-8px}
#v-home .f-from::before,#v-home .f-to::before{content:"";position:absolute;left:17px;top:20px;width:12px;height:12px;border-radius:50%;box-sizing:border-box}
#v-home .f-from::before{border:3px solid var(--sea)}
#v-home .f-to::before{background:var(--dune);box-shadow:0 0 0 4px rgba(184,100,58,.22)}
#v-home .f-from::after{content:"";position:absolute;left:22px;top:38px;bottom:-18px;border-left:2px dotted var(--mute);opacity:.6}
/* any place in India: one search box with the button inside */
#hFind{grid-column:1/-1}
#hFind .row{position:relative;display:block;margin:6px 0 0!important}
#v-home #hFind input{min-height:44px!important;padding:0 82px 0 38px!important;border-radius:14px!important;border:1.5px solid var(--line)!important;background:rgba(255,255,255,.08) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238A96A0' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-4-4'/%3E%3C/svg%3E") 12px 50%/18px no-repeat!important;font:500 15px "Hind Vadodara",system-ui,sans-serif!important}
#hFind input::placeholder{color:var(--mute);opacity:.8;font-weight:400}
#v-home #hFind button{position:absolute;right:5px;top:5px;bottom:5px;min-height:0;padding:0 16px;border-radius:10px!important;font-size:14px;font-weight:700;letter-spacing:0;text-transform:none;background:transparent!important;color:var(--ink)!important;border:1.5px solid rgba(128,140,150,.55)!important;box-shadow:none!important}
/* date and a − 2 + travellers stepper */
#v-home .stepper{display:flex;align-items:center;gap:6px;margin-top:2px}
#v-home .stepper input{text-align:center;min-width:0;flex:1;-moz-appearance:textfield}
#v-home .stepper input::-webkit-inner-spin-button,#v-home .stepper input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
#v-home .stp{flex:none;width:32px;height:32px;min-height:0;padding:0;border-radius:50%;display:grid;place-items:center;font:600 20px/1 system-ui,sans-serif;color:var(--sea);background:rgba(128,140,150,.16)!important;border:0!important;box-shadow:none!important}
#hDate::-webkit-calendar-picker-indicator{opacity:.6}
@media(prefers-color-scheme:dark){#v-home .fld input,#v-home .fld select,#hDate{color-scheme:dark}#v-home .stp{color:#7FC9C2}}
#hGo{min-height:54px;border-radius:18px!important;font-size:17px;letter-spacing:.06em;background:transparent!important;color:var(--ink)!important;border:1.5px solid rgba(128,140,150,.55)!important;box-shadow:none!important}
#hGo::after{content:"  →"}
/* see-through trip arrow */
#tripHome .go{background:transparent!important;color:inherit!important;border:2px solid currentColor!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}
</style>`);
const day = n => { const x = new Date(Date.now() + n*864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") };
d.min = day(0); if(!d.value || d.value < d.min) d.value = day(2);
const f = $("#hFrom").closest(".fld"); f.classList.add("f-from"); $("#hTo").closest(".fld").classList.add("f-to");
const w = document.createElement("span"); w.className = "stepper"; t.before(w);
const btn = (s, n, l) => { const b = document.createElement("button"); b.type = "button"; b.className = "stp"; b.textContent = s; b.setAttribute("aria-label", l); b.onclick = e => { e.preventDefault(); t.value = Math.max(1, Math.min(200, (+t.value || 1) + n)) }; return b };
w.append(btn("−", -1, "Fewer travellers"), t, btn("+", 1, "More travellers"));
})();
// back button: go back one page at a time (the phone's back button too)
(() => {
const stack = []; let going = false, cur = null;
const seen = () => { const v = document.querySelector("main > .view.on"); const id = v && v.id.slice(2); if(!id || id === cur) return; cur = id;
  if(going) return; if(MAIN.includes(id)) stack.length = 0;
  if(stack[stack.length - 1] !== id){ stack.push(id); if(!MAIN.includes(id)) try{ history.pushState({ys: id}, "") }catch(e){} } };
new MutationObserver(seen).observe(document.querySelector("main"), {subtree: true, attributes: true, attributeFilter: ["class"]}); seen();
const goBack = () => { if(stack.length > 1) stack.pop(); going = true; try{ YS.show(stack[stack.length - 1] || "home") } finally { setTimeout(() => going = false, 0) } };
document.getElementById("back").onclick = () => { history.state && history.state.ys ? history.back() : goBack() };
addEventListener("popstate", () => { if(cur && !MAIN.includes(cur)) goBack() });
})();
