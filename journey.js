// ---------- My trip: every travel tool in the order a traveller needs it ----------
(() => {
const {$, $$} = YS;
const v = document.createElement("section"); v.className = "view"; v.id = "v-journey"; $("main").appendChild(v);
TITLES.journey = "My trip";
if(!MAIN.includes("journey")) MAIN.push("journey");

const STAGES = [
  ["Before you go", [
    ["📍", "Pick your place", "See places to visit and what each is famous for", "places"],
    ["🌤️", "Check the weather", "Know if it's hot, cold or rainy before you leave", "weather"],
    ["🎒", "Plan days & pack", "Day plan and a packing list for your trip", "guide"]]],
  ["Getting there", [
    ["🚆", "Compare transport", "Bus, train, car or bike: time and cost side by side", "routes"],
    ["🎫", "Trains & buses", "Find train and bus options for your route", "transit"],
    ["🛣️", "Along my route", "Food, fuel and stops on the way", "route"]]],
  ["Where to stay", [
    ["🏨", "Find a stay", "Hotels, hostels and dharamshalas by budget", "stays"],
    ["🔎", "Check the booking website", "Find out if it is real before you pay", "check"]]],
  ["At your destination", [
    ["📸", "Photo spots", "The best places for photos nearby", "photos"],
    ["🗣️", "Speak the local language", "Translate and learn useful phrases", "translate"]]],
  ["Stay safe, always", [
    ["🆘", "SOS & emergency", "One tap to call for help and send your location", "sos"],
    ["📡", "Share live location", "Let family follow your trip until you arrive", "live"]]]
];
const exists = id => !!document.getElementById("v-" + id);

function render(){
  let n = 0;
  v.innerHTML = `<div class="jy-hero"><b>Your trip, step by step</b><span>Follow the steps from planning to reaching home safely. Tap any step to open it.</span></div>` +
  STAGES.map(([name, steps]) => {
    const list = steps.filter(s => exists(s[3]));
    if(!list.length) return "";
    return `<h3 class="jy-stage">${name}</h3><ol class="jy-list">` + list.map(([ic, t, d, id]) => { n++;
      return `<li><button type="button" class="jy-step" data-open="${id}"><span class="jy-n">${n}</span><span class="jy-ic" aria-hidden="true">${ic}</span><span class="jy-tx"><b>${t}</b><small>${d}</small></span><span class="jy-go" aria-hidden="true">›</span></button></li>` }).join("") + `</ol>`;
  }).join("");
}
YS.renderers.journey = render;

const css = document.createElement("style");
css.textContent = `
#v-journey .jy-hero{display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:18px;margin:4px 0 6px;background:linear-gradient(135deg,var(--sea,#0F5E63),#2a9aa0);color:#fff}
#v-journey .jy-hero b{font-size:19px}#v-journey .jy-hero span{font-size:13.5px;opacity:.92;line-height:1.35}
#v-journey .jy-stage{margin:18px 4px 8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}
#v-journey .jy-list{list-style:none;margin:0;padding:0 0 0 14px;border-left:2px dashed rgba(15,94,99,.35);display:flex;flex-direction:column;gap:8px}
#v-journey .jy-step{position:relative;display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 12px 12px 22px;border-radius:16px;border:1px solid rgba(0,0,0,.08);background:var(--card,#fff);color:inherit;font:inherit;cursor:pointer}
#v-journey .jy-n{position:absolute;left:-26px;top:50%;transform:translateY(-50%);width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:800;color:#fff;background:var(--sea,#0F5E63)}
#v-journey .jy-ic{font-size:24px;width:30px;text-align:center}
#v-journey .jy-tx{flex:1;display:flex;flex-direction:column;gap:2px}#v-journey .jy-tx b{font-size:15.5px}#v-journey .jy-tx small{font-size:12.5px;opacity:.7;line-height:1.3}
#v-journey .jy-go{font-size:24px;opacity:.4}
html.dark #v-journey .jy-step,[data-theme=dark] #v-journey .jy-step{border-color:rgba(255,255,255,.1)}
@media (prefers-color-scheme:dark){#v-journey .jy-step{border-color:rgba(255,255,255,.1)}}
#v-home .tiles > :is([data-open="weather"],[data-open="translate"],[data-open="guide"],[data-open="photos"],[data-open="route"],[data-open="transit"],[data-open="live"],[data-act="fuel"],[data-act="india"],[data-open="gallery"]){display:none!important}
#v-me .menu > :not([data-open="licence"]){display:none!important}
`;
document.head.appendChild(css);

// home keys already on the Trip page are hidden above, so each feature has one key
// the Trips button in the bottom menu now opens My trip
const btn = $('nav button[data-v="routes"]');
if(btn){
  btn.dataset.v = "journey";
  const svg = btn.querySelector("svg"); btn.textContent = ""; if(svg) btn.appendChild(svg); btn.append("Trip");
  btn.setAttribute("aria-label", "My trip");
}

// back from a step goes back to the trip page
let fromJourney = false; const back = $("#back");
document.addEventListener("click", e => {
  const s = e.target.closest("[data-open]");
  if(s){ fromJourney = !!s.closest("#v-journey");
    if(fromJourney) setTimeout(() => { $$("nav button").forEach(b => b === btn ? b.setAttribute("aria-current","page") : b.removeAttribute("aria-current")); back.classList.add("on") }, 0) }
  else if(e.target.closest("nav button")) fromJourney = false;
}, true);
const oldBack = back.onclick;
back.onclick = e => { if(fromJourney){ fromJourney = false; YS.show("journey") } else if(oldBack) oldBack.call(back, e) };

// Media: Gallery & music gets its own button in the bottom menu, before Profile
if(!MAIN.includes("gallery")) MAIN.push("gallery");
TITLES.gallery = "Media";
const nav = $("nav div"), prof = nav && nav.querySelector('[data-v="me"]');
if(nav && $("#v-gallery") && !nav.querySelector('[data-v="gallery"]')){
  const mb = document.createElement("button"); mb.type = "button"; mb.dataset.v = "gallery"; mb.setAttribute("aria-label", "Media: gallery and music");
  mb.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9v6l5-3z"/></svg>Media';
  mb.onclick = () => YS.show("gallery");
  nav.insertBefore(mb, prof || null);
}
// the bottom bar now has its final buttons: show it
setTimeout(() => document.documentElement.classList.add("ys-nav"), 60);

render();
})();
