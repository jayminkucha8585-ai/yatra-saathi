// ---------- Explore: more Nearby types (food, temples, gyms, laundry, gardens, national parks, statues), "who is this statue?", and a Gallery & Music section ----------
(() => {
const {$, esc, store, km, toast} = YS;
const WP = "https://en.wikipedia.org/w/api.php?format=json&origin=*";
const WD = "https://www.wikidata.org/w/api.php?format=json&origin=*";
const getJ = async u => (await fetch(u)).json();
const css = document.createElement("style");
css.textContent = `
#nbKinds .chip.xk{border-style:dashed}
.xcard .meta b{font-weight:700}.xcard .tagv{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:99px;background:#1e8e3e;color:#fff;margin-left:6px;vertical-align:middle}
.xcard .tagv.nv{background:#b3261e}
.pinfo img{width:100%;max-height:300px;object-fit:cover;border-radius:16px;margin:6px 0}
.pinfo .facts{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14px;margin:8px 0}.pinfo .facts b{color:var(--muted,#667);font-weight:600}
.pinfo .story{white-space:pre-line;line-height:1.55}
.whois{margin:12px 0;padding:12px;border-radius:16px;background:rgba(19,112,122,.08)}.whois h3{margin:0 0 4px}
#v-gallery .seg{margin-bottom:8px}
.gpin-grid{columns:2;column-gap:8px}@media(min-width:700px){.gpin-grid{columns:3}}
#v-gallery .gpin{break-inside:avoid;margin:0 0 8px;border-radius:16px;overflow:hidden;position:relative;background:rgba(127,127,127,.15);display:block;width:100%;cursor:pointer;transform:none}
#v-gallery .gpin img{width:100%;display:block;height:auto;opacity:0;transition:opacity .3s}#v-gallery .gpin.ok img{opacity:1}
#v-gallery .gpin:not(.ok){background:linear-gradient(100deg,rgba(127,127,127,.18) 40%,rgba(127,127,127,.32) 50%,rgba(127,127,127,.18) 60%);background-size:200% 100%;animation:gshim 1.2s linear infinite}@keyframes gshim{to{background-position:-200% 0}}
#v-gallery .gpin span{position:absolute;left:0;right:0;bottom:0;padding:18px 8px 6px;font-size:11.5px;color:#fff;text-align:left;background:linear-gradient(transparent,rgba(0,0,0,.65));line-height:1.25}
#v-gallery .gpin i{position:absolute;top:6px;right:6px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.88);color:#b3261e;font-style:normal;display:grid;place-items:center;font-size:16px}
.gl-chips{display:flex;gap:6px;overflow-x:auto;padding:4px 0 8px;scrollbar-width:none}.gl-chips::-webkit-scrollbar{display:none}
.gl-chips button{flex:none;white-space:nowrap;min-height:0;padding:6px 12px;border-radius:99px;font-size:13px}
.mu-card{display:flex;align-items:center;gap:10px}.mu-card div{flex:1;min-width:0}.mu-card .row{margin:0;gap:6px}
.mu-card .row a{min-height:0;padding:6px 9px;font-size:12px}
.mu-lang{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.mu-lang button{min-height:0;padding:6px 11px;font-size:13px;border-radius:99px}`;
document.head.appendChild(css);

// =============================== 1. More Nearby types ===============================
const NW = "[out:json][timeout:25];";
const KINDS = [
  ["food", "🍛 Restaurants", r => `nwr(around:${r},LL)["amenity"~"^(restaurant|fast_food|cafe|food_court)$"];`, [2000, 8000]],
  ["temple", "🛕 Temples", r => `nwr(around:${r},LL)["amenity"="place_of_worship"]["religion"~"^(hindu|jain|buddhist|sikh)$"];`, [3000, 15000]],
  ["gym", "🏋️ Gyms", r => `nwr(around:${r},LL)["leisure"="fitness_centre"];nwr(around:${r},LL)["amenity"="gym"];`, [3000, 15000]],
  ["laundry", "🧺 Laundry", r => `nwr(around:${r},LL)["shop"~"^(laundry|dry_cleaning)$"];`, [3000, 15000]],
  ["garden", "🌳 Gardens & parks", r => `nwr(around:${r},LL)["leisure"~"^(park|garden)$"]["name"];`, [5000, 20000]],
  ["npark", "🐅 National parks", r => `nwr(around:${r},LL)["boundary"="national_park"]["name"];nwr(around:${r},LL)["leisure"="nature_reserve"]["name"];`, [150000, 400000]],
  ["statue", "🗿 Statues", r => `nwr(around:${r},LL)["memorial"~"^(statue|bust)$"];nwr(around:${r},LL)["artwork_type"~"^(statue|bust|sculpture)$"]["name"];`, [5000, 25000]]];
const REL = {hindu: "Hindu temple", jain: "Jain temple (Derasar)", buddhist: "Buddhist temple", sikh: "Gurudwara"};
let xKind = null, xAll = [], xShown = 0, xTok = 0, prevChip = null;
const label = (k, t) => t.name || t["name:en"] || t.operator || t.brand || ({food: "Eatery", temple: REL[t.religion] || "Temple", gym: "Gym", laundry: "Laundry", statue: "Statue"}[k] || "Unnamed");
const sub = (k, t) => {
  const a = [];
  if(k === "food"){ a.push(({restaurant: "Restaurant", fast_food: "Fast food", cafe: "Café", food_court: "Food court"})[t.amenity] || "");
    if(t.cuisine) a.push(t.cuisine.replace(/_/g, " ").replace(/;/g, ", ")) }
  if(k === "temple") a.push(REL[t.religion] || "", t.denomination ? t.denomination.replace(/_/g, " ") : "");
  if(k === "laundry") a.push(t.shop === "dry_cleaning" ? "Dry cleaning" : "Laundry");
  if(k === "garden") a.push(t.leisure === "garden" ? "Garden" : "Park");
  if(k === "npark") a.push(t.boundary === "national_park" ? "National park" : "Wildlife sanctuary / reserve");
  if(k === "statue") a.push(t.subject || (t.memorial === "bust" ? "Bust" : "Statue"));
  return a.filter(Boolean).join(" · ");
};
const vegTag = t => t["diet:vegetarian"] === "only" ? `<span class="tagv">Pure veg</span>` : t["diet:vegetarian"] === "yes" ? `<span class="tagv">Veg options</span>` : t["diet:vegetarian"] === "no" ? `<span class="tagv nv">Non-veg</span>` : "";
const card = (x, i) => { const t = x.t, ph = t.phone || t["contact:phone"] || t["contact:mobile"] || "";
  return `<div class="card xcard"><h3>${esc(x.n)}${xKind === "food" ? vegTag(t) : ""}</h3>
  <div class="meta">${x.d < 10 ? x.d.toFixed(1) : Math.round(x.d)} km away${sub(xKind, t) ? " · " + esc(sub(xKind, t)) : ""}${t.opening_hours ? " · <b>" + esc(t.opening_hours) + "</b>" : ""}</div>
  <div class="row" style="margin:6px 0 0"><button class="sec" type="button" data-navto="${x.lat},${x.lng}" data-name="${esc(x.n)}">Directions</button>
  ${ph ? `<a class="btn sec" href="tel:${esc(ph.split(/[;,]/)[0].replace(/[^\d+]/g, ""))}">Call</a>` : ""}
  ${xKind === "statue" || t.wikidata || t.wikipedia ? `<button class="sec" type="button" data-xwho="${i}">${xKind === "statue" ? "🗿 Who is this?" : "ℹ️ About"}</button>` : ""}</div></div>` };
const drawX = () => {
  const box = $("#nbList"); if(!box) return;
  const k = KINDS.find(x => x[0] === xKind);
  box.innerHTML = xAll.length ? `<div class="meta">${xAll.length} ${esc(k[1].slice(k[1].indexOf(" ") + 1).toLowerCase())} found within ${Math.round(xAll.r / 1000)} km</div>` + xAll.slice(0, xShown).map(card).join("")
    + (xAll.length > xShown ? `<div class="row"><button class="sec" type="button" id="xMore" style="width:100%">Show more (${xAll.length - xShown} left)</button></div>` : "")
    : `<div class="empty">None listed within ${Math.round((k[3].at(-1)) / 1000)} km yet.</div>`;
};
async function loadX(kind){
  const k = KINDS.find(x => x[0] === kind), m = YS.me(), box = $("#nbList"), tok = ++xTok; xKind = kind;
  box.innerHTML = `<div class="empty">Searching ${esc(k[1].slice(k[1].indexOf(" ") + 1).toLowerCase())} near ${esc(m.name || "you")}…</div>`;
  for(const r of k[3]){
    try{
      const j = await YS.overpass(NW + "(" + k[2](r).replace(/LL/g, `${m.lat},${m.lng}`) + ");out center 300;");
      if(tok !== xTok) return;
      const seen = new Set();
      const list = j.elements.map(e => ({lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon, t: e.tags || {}})).filter(x => x.lat != null)
        .map(x => ({...x, n: label(kind, x.t), d: km(m, x)})).filter(x => { const key = x.n + Math.round(x.lat * 500); if(seen.has(key)) return false; seen.add(key); return true })
        .sort((a, b) => a.d - b.d);
      if(!list.length && r !== k[3].at(-1)) continue;
      xAll = list; xAll.r = r; xShown = 30; drawX(); return;
    }catch(e){ if(tok === xTok) box.innerHTML = `<div class="empty">The map server is busy or you're offline. Tap the chip again in a moment.</div>`; return }
  }
}
const addChips = () => {
  const bar = $("#nbKinds"); if(!bar || bar.querySelector(".xk")) return;
  bar.insertAdjacentHTML("beforeend", KINDS.map(k => `<button type="button" class="chip xk" data-xk="${k[0]}">${k[1]}</button>`).join(""));
};
document.addEventListener("click", e => {
  const c = e.target.closest("#nbKinds [data-xk]");
  if(c){ e.stopPropagation(); e.preventDefault();
    const bar = $("#nbKinds"); if(!prevChip || !prevChip.classList.contains("xk")) prevChip = bar.querySelector(".chip.on");
    bar.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); loadX(c.dataset.xk); return }
  if(e.target.closest("#nbKinds .chip:not(.xk)")){ xKind = null; xTok++ }
  if(e.target.closest("#xMore")){ xShown += 30; drawX(); return }
  const w = e.target.closest("[data-xwho]"); if(w && xAll[+w.dataset.xwho]){ const x = xAll[+w.dataset.xwho];
    YS.personSheet({name: x.n, subjectQ: x.t["subject:wikidata"], subjectWp: x.t["subject:wikipedia"], subject: x.t.subject, q: x.t.wikidata, wp: x.t.wikipedia, lat: x.lat, lng: x.lng, statue: xKind === "statue"}) }
}, true);
const oNear = YS.renderers.nearby;
YS.renderers.nearby = () => {
  oNear && oNear(); addChips();
  if(xKind){ xKind = null; xTok++; const bar = $("#nbKinds"); bar && bar.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === prevChip)) }
};
if($("#v-nearby") && $("#nbKinds")) addChips();

// =============================== 2. Who is this statue? ===============================
const q1 = (ent, p) => { const c = ent && ent.claims && ent.claims[p]; return c && c[0] && c[0].mainsnak.datavalue ? c[0].mainsnak.datavalue.value : null };
const ents = async ids => ids.length ? (await getJ(`${WD}&action=wbgetentities&ids=${ids.join("|")}&props=claims|sitelinks|labels|descriptions&sitefilter=enwiki&languages=en`)).entities || {} : {};
const yr = v => v && v.time ? (v.time[0] === "-" ? v.time.slice(1, 5).replace(/^0+/, "") + " BCE" : new Date(v.time.slice(1, 11)).toLocaleDateString("en-IN", {day: "numeric", month: "long", year: "numeric"}).replace("Invalid Date", v.time.slice(1, 5))) : "";
const cleanName = n => String(n || "").replace(/\b(statue|bust|memorial|smarak|smarak|pratima|murti|monument|circle|chowk|chok|garden|of|the|at|shri|sri|shree)\b|ની પ્રતિમા|प्रतिमा|પ્રતિમા|मूर्ति/gi, " ").replace(/\s+/g, " ").trim();
async function findPerson(o){
  // 1) the statue's own tags name the person; 2) the statue's Wikidata says whom it depicts; 3) search by name
  let Q = o.subjectQ || null, title = o.subjectWp ? o.subjectWp.replace(/^en:/, "") : null;
  if(!Q && !title && o.q){ const s = (await ents([o.q]))[o.q]; const d = q1(s, "P180") || q1(s, "P547") || q1(s, "P138"); if(d && d.id) Q = d.id;
    else if(!o.statue && s && s.sitelinks && s.sitelinks.enwiki) title = s.sitelinks.enwiki.title }
  if(!Q && !title && o.wp && !o.statue) title = o.wp.replace(/^en:/, "");
  if(!Q && !title){ const term = cleanName(o.subject || o.name); if(term.length > 2){
    const j = await getJ(`${WP}&action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(term)}`); const h = j.query && j.query.search[0]; if(h) title = h.title } }
  let ent = null;
  if(Q){ ent = (await ents([Q]))[Q]; title = ent && ent.sitelinks && ent.sitelinks.enwiki ? ent.sitelinks.enwiki.title : title }
  if(!title && !ent) return null;
  if(!ent && title){ const pj = await getJ(`${WP}&action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(title)}`);
    const pg = Object.values((pj.query && pj.query.pages) || {})[0], qq = pg && pg.pageprops && pg.pageprops.wikibase_item; if(qq) ent = (await ents([qq]))[qq] }
  const sum = title ? await getJ(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`).catch(() => null) : null;
  const full = title ? await getJ(`${WP}&action=query&prop=extracts&explaintext=1&exsectionformat=plain&redirects=1&exchars=6000&titles=${encodeURIComponent(title)}`).catch(() => null) : null;
  const story = full ? (Object.values(full.query.pages)[0].extract || "") : "";
  // a few labelled facts (place of birth, job) need their names looked up
  const ids = ["P19", "P20", "P106", "P27"].map(p => { const v = q1(ent, p); return v && v.id }).filter(Boolean);
  const lab = await ents(ids).catch(() => ({})), L = id => id && lab[id] && lab[id].labels && lab[id].labels.en ? lab[id].labels.en.value : "";
  const id = p => { const v = q1(ent, p); return v && v.id };
  return {title: (sum && sum.title) || title || (ent && ent.labels.en && ent.labels.en.value), desc: (sum && sum.description) || (ent && ent.descriptions && ent.descriptions.en ? ent.descriptions.en.value : ""),
    img: sum && sum.thumbnail ? sum.thumbnail.source : "", extract: sum ? sum.extract : "", story, url: sum && sum.content_urls ? sum.content_urls.mobile.page : "",
    human: q1(ent, "P31") && q1(ent, "P31").id === "Q5",
    facts: [["Born", [yr(q1(ent, "P569")), L(id("P19"))].filter(Boolean).join(", ")], ["Died", [yr(q1(ent, "P570")), L(id("P20"))].filter(Boolean).join(", ")],
      ["Known as", L(id("P106"))], ["Country", L(id("P27"))]].filter(f => f[1])};
}
YS.findPerson = findPerson;
YS.personSheet = async o => {
  $("#sBody").innerHTML = `<div class="pinfo"><h2 style="margin:0">${esc(o.name)}</h2><p class="meta">Finding who this ${o.statue ? "statue shows" : "place is about"}…</p></div>`;
  $("#sheet").classList.add("on");
  let p = null; try{ p = await findPerson(o) }catch(e){}
  const box = $("#sBody .pinfo"); if(!box) return;
  if(!p){ box.innerHTML = `<h2 style="margin:0">${esc(o.name)}</h2><p class="meta">We couldn't find who this ${o.statue ? "statue" : "place"} is about yet. Its map entry doesn't name the person.</p>
    <div class="row">${o.lat ? `<button class="pri" type="button" data-navto="${o.lat},${o.lng}" data-name="${esc(o.name)}">Directions</button>` : ""}<button class="sec" type="button" data-go="close">Close</button></div>`; return }
  box.innerHTML = `${o.statue ? `<div class="meta">🗿 ${esc(o.name)} shows</div>` : ""}<h2 style="margin:2px 0">${esc(p.title)}</h2>${p.desc ? `<div class="meta">${esc(p.desc)}</div>` : ""}
    ${p.img && YS.okImg && YS.okImg(p.img) ? `<img src="${esc(p.img)}" alt="${esc(p.title)}">` : ""}
    ${p.facts.length ? `<div class="facts">${p.facts.map(f => `<b>${f[0]}</b><span>${esc(f[1])}</span>`).join("")}</div>` : ""}
    <p class="story" id="pStory">${esc(p.extract || p.story.slice(0, 600))}</p>
    ${p.story.length > (p.extract || "").length + 80 ? `<button class="sec" type="button" id="pMore" style="width:100%">Read full life story</button>` : ""}
    <div class="row" style="margin-top:10px">${o.lat ? `<button class="pri" type="button" data-navto="${o.lat},${o.lng}" data-name="${esc(o.name)}">Directions</button>` : ""}
      ${p.url ? `<a class="btn sec" href="${esc(p.url)}" target="_blank" rel="noopener">Wikipedia</a>` : ""}<button class="sec" type="button" data-go="close">Close</button></div>
    <p class="note">From Wikipedia and Wikidata.</p>`;
  const mb = $("#pMore"); if(mb) mb.onclick = () => { $("#pStory").textContent = p.story.replace(/\n{3,}/g, "\n\n") + (p.story.length >= 5900 ? "…" : ""); mb.remove() };
};
// place sheets for statues, memorials and samadhis get a "Who is this?" box
const STAT = /statue|bust|memorial|smarak|samadhi|pratima|murti|mausoleum|tomb of|cenotaph|chhatri|ghat of/i;
const oLive = YS.openLive;
YS.openLive = raw => {
  oLive(raw);
  const p = raw && (YS.addPlace ? YS.addPlace(raw) : raw); if(!p || !STAT.test(`${p.n} ${p.d || ""}`)) return;
  const row = $("#sBody .row"); if(!row || $("#sBody .whois")) return;
  row.insertAdjacentHTML("beforebegin", `<div class="whois"><h3>🗿 Who is this?</h3><p class="meta" id="whoTxt">Looking up the person…</p></div>`);
  (async () => {
    let qid = null;
    try{ const pj = await getJ(`${WP}&action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(p.wiki || p.n)}`);
      const pg = Object.values((pj.query && pj.query.pages) || {})[0]; qid = pg && pg.pageprops && pg.pageprops.wikibase_item }catch(e){}
    let per = null; try{ per = await findPerson({q: qid, name: p.n, statue: true}) }catch(e){}
    const w = $("#whoTxt"); if(!w) return;
    if(!per || per.title === p.n){ w.closest(".whois").remove(); return }
    w.outerHTML = `<b>${esc(per.title)}</b>${per.desc ? ` · <span class="meta">${esc(per.desc)}</span>` : ""}<p style="margin:6px 0">${esc((per.extract || "").slice(0, 260))}${(per.extract || "").length > 260 ? "…" : ""}</p>
      <button class="sec" type="button" id="whoMore">Full info about ${esc(per.title)}</button>`;
    $("#whoMore").onclick = () => YS.personSheet({name: p.n, subjectWp: per.title, lat: p.lat, lng: p.lng, statue: true});
  })();
};

// =============================== 3. Gallery (Pinterest-style photos) & Music by place ===============================
$("main").insertAdjacentHTML("beforeend", `<section class="view" id="v-gallery"></section>`);
TITLES.gallery = "Gallery & music";
if(!document.querySelector('link[href="https://upload.wikimedia.org"]')) document.head.insertAdjacentHTML("beforeend", '<link rel="preconnect" href="https://upload.wikimedia.org"><link rel="preconnect" href="https://commons.wikimedia.org">');
const tiles = $("#v-home .tiles"), after = tiles && (tiles.querySelector('[data-open="transit"]') || tiles.querySelector('[data-open="route"]'));
const tileHtml = `<button type="button" data-open="gallery"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="10" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="11" width="8" height="10" rx="2"/><path d="M5 21a2 2 0 1 0 0-.1M9 19.5V15l2-.6"/></svg></i>Gallery & music</button>`;
if(after) after.insertAdjacentHTML("afterend", tileHtml); else if(tiles) tiles.insertAdjacentHTML("beforeend", tileHtml);

const STATE = {
  "Gujarat": ["Gujarati", ["Garba", "Dandiya Raas", "Gujarati lok geet", "Gujarati bhajan", "Dayro"]],
  "Rajasthan": ["Rajasthani", ["Rajasthani folk", "Manganiyar", "Ghoomar", "Kalbeliya"]],
  "Maharashtra": ["Marathi", ["Lavani", "Abhang", "Koli geet", "Marathi bhavgeet"]],
  "Goa": ["Konkani", ["Konkani songs", "Goan Mando", "Dekhni"]],
  "Punjab": ["Punjabi", ["Bhangra", "Punjabi folk", "Gurbani kirtan"]],
  "Haryana": ["Haryanvi", ["Haryanvi folk", "Ragni"]],
  "Himachal Pradesh": ["Pahari", ["Himachali Pahari folk", "Nati"]],
  "Uttarakhand": ["Garhwali", ["Garhwali songs", "Kumaoni songs", "Jagar"]],
  "Jammu and Kashmir": ["Kashmiri", ["Kashmiri folk", "Sufiana kalam", "Dogri songs"]],
  "Ladakh": ["Ladakhi", ["Ladakhi folk songs"]],
  "Uttar Pradesh": ["Hindi", ["Awadhi folk", "Braj Raslila songs", "Thumri", "Kajri"]],
  "Bihar": ["Bhojpuri", ["Bhojpuri folk", "Maithili songs", "Chhath geet"]],
  "Jharkhand": ["Nagpuri", ["Nagpuri songs", "Santhali songs"]],
  "Madhya Pradesh": ["Hindi", ["Bundeli folk", "Malwi folk", "Nimadi songs"]],
  "Chhattisgarh": ["Chhattisgarhi", ["Chhattisgarhi folk", "Pandavani"]],
  "West Bengal": ["Bengali", ["Baul", "Rabindra Sangeet", "Bhatiyali"]],
  "Odisha": ["Odia", ["Odissi music", "Sambalpuri songs", "Odia bhajan"]],
  "Assam": ["Assamese", ["Bihu songs", "Borgeet", "Assamese folk"]],
  "Sikkim": ["Nepali", ["Nepali folk", "Sikkim songs"]],
  "Arunachal Pradesh": ["Nyishi", ["Arunachal folk songs"]], "Nagaland": ["Nagamese", ["Naga folk songs"]], "Manipur": ["Manipuri", ["Manipuri songs", "Pena music"]],
  "Meghalaya": ["Khasi", ["Khasi songs", "Garo songs"]], "Mizoram": ["Mizo", ["Mizo songs"]], "Tripura": ["Kokborok", ["Kokborok songs", "Tripuri folk"]],
  "Tamil Nadu": ["Tamil", ["Carnatic music", "Tamil folk (Naattupura)", "Tamil devotional"]],
  "Kerala": ["Malayalam", ["Malayalam folk", "Sopana sangeetham", "Mappila paattu"]],
  "Karnataka": ["Kannada", ["Kannada folk (Janapada)", "Dasa padagalu", "Yakshagana"]],
  "Andhra Pradesh": ["Telugu", ["Telugu folk", "Annamacharya keerthanalu"]], "Telangana": ["Telugu", ["Telangana folk", "Bathukamma songs"]],
  "Puducherry": ["Tamil", ["Tamil folk"]], "Delhi": ["Hindi", ["Qawwali", "Sufi songs", "Hindustani classical"]],
  "Andaman and Nicobar": ["Hindi", ["Andaman songs"]], "Lakshadweep": ["Malayalam", ["Lakshadweep folk songs"]], "Chandigarh": ["Punjabi", ["Punjabi folk"]],
  "Dadra and Nagar Haveli and Daman and Diu": ["Gujarati", ["Gujarati folk"]]};
const LANGS = ["Hindi", "Gujarati", "Marathi", "Bengali", "Tamil", "Telugu", "Kannada", "Malayalam", "Punjabi", "Odia", "Assamese", "Urdu", "Rajasthani", "Bhojpuri",
  "Konkani", "Kashmiri", "Nepali", "Sanskrit", "English"];
const MOODS = [["", "🎵 All"], ["bollywood|film|filmi", "🎬 Film songs"], ["devotional|bhajan|bhakti|kirtan|aarti|spiritual|gurbani|religious", "🙏 Bhajan"], ["folk|garba|lok", "🪘 Folk"], ["classical|carnatic|hindustani", "🎻 Classical"], ["retro|old|evergreen|60s|70s|80s|90s|gold", "📻 Old hits"], ["news", "📰 News"]];
const PCAT = [["", "✨ All"], ["temple", "🛕 Temples"], ["landscape", "🏞️ Nature"], ["festival", "🎉 Festivals"], ["food", "🍛 Food"], ["architecture", "🏛️ Architecture"],
  ["wildlife", "🐾 Wildlife"], ["market", "🛍️ Street life"], ["sunset", "🌅 Sunsets"], ["night", "🌃 Night"]];
let gTab = "photos", at = null, pcat = "", pics = [], off = 0, more = true, busyP = false, gTok = 0, mLang = "";
const pins = () => store.get("pins", []);
const strip = h => String(h || "").replace(/<[^>]*>/g, "").trim();

async function where(q){
  if(q){ const j = await getJ(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=1&addressdetails=1&q=${encodeURIComponent(q)}`);
    if(!j[0]) return null; const a = j[0].address || {};
    return {lat: +j[0].lat, lng: +j[0].lon, name: j[0].display_name.split(",")[0], state: a.state || a.union_territory || "", city: a.city || a.town || a.village || a.county || ""} }
  const m = YS.me(); let state = "", city = m.name && m.name !== "Your location" ? m.name : "";
  try{ const j = await getJ(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat=${m.lat}&lon=${m.lng}`); const a = j.address || {};
    state = a.state || ""; city = a.city || a.town || a.village || a.county || city }catch(e){}
  return {lat: m.lat, lng: m.lng, name: city || "you", state, city};
}
async function morePics(){
  if(busyP || !more || !at) return; busyP = true; const tok = gTok;
  const grid = $("#glGrid"); if(!off) grid.innerHTML = `<div class="empty" style="column-span:all">Loading photos near ${esc(at.name)}…</div>`;
  try{
    const s = `nearcoord:30km,${at.lat},${at.lng} filetype:bitmap ${pcat}`.trim();
    const j = await getJ(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=${off ? 24 : 14}&gsroffset=${off}&gsrsearch=${encodeURIComponent(s)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=330&iiextmetadatafilter=Artist|ObjectName|LicenseShortName`);
    if(tok !== gTok) return;
    const list = Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index).map(pg => { const i = pg.imageinfo && pg.imageinfo[0]; if(!i || !i.thumburl || !YS.okImg(i.thumburl)) return null;
      const m = i.extmetadata || {}; return {id: pg.pageid, img: i.thumburl, w: i.thumbwidth, h: i.thumbheight, page: i.descriptionurl,
        name: strip(m.ObjectName && m.ObjectName.value) || pg.title.replace(/^File:|\.\w+$/g, "").replace(/[_-]/g, " "), by: strip(m.Artist && m.Artist.value).slice(0, 60), lic: strip(m.LicenseShortName && m.LicenseShortName.value)} }).filter(Boolean);
    more = !!(j.continue && j.continue.gsroffset); off = more ? j.continue.gsroffset : off;
    const have = new Set(pics.map(x => x.id)), fresh = list.filter(x => !have.has(x.id)); const start = pics.length; pics = pics.concat(fresh);
    if(!start) grid.innerHTML = "";
    grid.insertAdjacentHTML("beforeend", fresh.map((p, n) => pinHtml(p, start + n)).join(""));
    if(!pics.length) grid.innerHTML = `<div class="empty" style="column-span:all">No photos here for this type yet. Try ✨ All or another place.</div>`;
  }catch(e){ if(!pics.length) grid.innerHTML = `<div class="empty" style="column-span:all">Couldn't load photos. Check your internet.</div>`; more = false }
  busyP = false; const s = $("#glSentinel"); if(s) s.hidden = !more;
}
const pinHtml = (p, i, saved) => `<div role="button" tabindex="0" class="gpin" data-pin="${i}"${saved ? ' data-saved="1"' : ""}><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="${i < 6 ? "eager" : "lazy"}" decoding="async" onload="this.parentNode.classList.add('ok')" onerror="this.parentNode.remove()"${p.w ? ` width="${p.w}" height="${p.h}"` : ""}>
  <i data-heart="${i}">${pins().some(x => x.id === p.id) ? "♥" : "♡"}</i><span>${esc(p.name.slice(0, 60))}</span></div>`;
const startPics = () => { gTok++; pics = []; off = 0; more = true; busyP = false; morePics() };

// ---------- in-app radio: live Indian stations by language, played right here ----------
const RB = ["https://de1.api.radio-browser.info", "https://de2.api.radio-browser.info", "https://fi1.api.radio-browser.info"];
let allSt = null, mMood = "";
async function stations(){
  if(allSt) return allSt;
  const c = store.get("radioList", null); if(c && Date.now() - c.t < 3 * 864e5) return allSt = c.d;
  for(const h of RB){
    try{
      const r = await fetch(`${h}/json/stations/search?countrycode=IN&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=600`);
      if(!r.ok) continue;
      const d = (await r.json()).map(x => ({id: x.stationuuid, n: x.name.trim(), u: x.url_resolved || x.url, lang: (x.language || "").toLowerCase(), tags: (x.tags || "").toLowerCase(),
        img: /^https:/.test(x.favicon || "") ? x.favicon : "", st: x.state || "", hls: x.hls})).filter(x => /^https:/.test(x.u) && x.n);
      store.set("radioList", {t: Date.now(), d}); return allSt = d;
    }catch(e){}
  }
  throw new Error("no radio");
}
const fits = (x, lang, mood) => {
  const L = lang.toLowerCase(), all = `${x.lang} ${x.tags} ${x.n.toLowerCase()}`;
  const okL = L === "hindi" ? /hindi|bollywood/.test(all) || (!x.lang && !/tamil|telugu|malayalam|kannada|bengali|marathi|gujarati|punjabi/.test(all)) : all.includes(L) || (L === "odia" && /oriya|odia/.test(all)) || (L === "rajasthani" && /rajasthan/.test(all));
  return okL && (!mood || new RegExp(mood).test(all));
};
// one player for the whole app, with a small bar above the bottom menu
const au = new Audio(); au.preload = "none";
let now = null;
const IC = {play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>', pause: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>', x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
document.body.insertAdjacentHTML("beforeend", `<div id="ysPlayer" hidden><span class="ph">📻</span><div><b></b><span>Live radio</span></div><button type="button" id="ypPlay" aria-label="Play or pause">${IC.pause}</button><button type="button" id="ypStop" aria-label="Stop">${IC.x}</button></div>`);
const pcss = document.createElement("style");
pcss.textContent = `#ysPlayer{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:18px;
background:rgba(19,112,122,.96);color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.25)}#ysPlayer[hidden]{display:none}
#ysPlayer .ph{width:40px;height:40px;border-radius:10px;background:rgba(255,255,255,.2) center/cover no-repeat;display:grid;place-items:center;font-size:20px;flex:none}#ysPlayer .ph.im{font-size:0}
body.ys-playing main{padding-bottom:76px}#ysPlayer div{flex:1;min-width:0}
#ysPlayer b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}#ysPlayer span{font-size:12px;opacity:.85}
#ysPlayer button{min-height:0;width:40px;height:40px;padding:0;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.2)!important;color:#fff!important;border:0!important;font-size:16px;box-shadow:none!important}
.rd-card{display:flex;align-items:center;gap:10px}.rd-card img,.rd-card .ph{width:48px;height:48px;border-radius:12px;object-fit:cover;flex:none;background:linear-gradient(135deg,#13707a,#2e8fa3);display:grid;place-items:center;color:#fff;font-size:22px}
.rd-card div{flex:1;min-width:0}.rd-card b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rd-card button{min-height:0;width:44px;height:44px;padding:0;display:grid;place-items:center;border-radius:50%;font-size:17px;flex:none}.rd-card.on{outline:2px solid #13707a}
.eq{display:inline-flex;gap:2px;align-items:flex-end;height:12px;margin-left:4px}.eq i{width:3px;background:currentColor;animation:eq .9s ease-in-out infinite}.eq i:nth-child(2){animation-delay:.2s}.eq i:nth-child(3){animation-delay:.4s}
@keyframes eq{0%,100%{height:3px}50%{height:12px}}`;
document.head.appendChild(pcss);
const bar = $("#ysPlayer");
const paint = () => {
  document.body.classList.toggle("ys-playing", !!now);
  if(!now){ bar.hidden = true; document.querySelectorAll(".rd-card").forEach(c => { c.classList.remove("on"); const b = c.querySelector("button"); if(b) b.innerHTML = IC.play }); return }
  bar.hidden = false; bar.querySelector("b").textContent = now.n; const ph = bar.querySelector(".ph"); ph.style.backgroundImage = now.img ? `url("${now.img}")` : ""; ph.classList.toggle("im", !!now.img);
  bar.querySelector(":scope > div > span").textContent = au.paused ? "Paused" : (au.readyState < 3 ? "Connecting…" : "Live radio · " + (now.lang || "India"));
  $("#ypPlay").innerHTML = au.paused ? IC.play : IC.pause;
  document.querySelectorAll(".rd-card").forEach(c => { const on = c.dataset.rid === now.id; c.classList.toggle("on", on); const b = c.querySelector("button"); if(b) b.innerHTML = on && !au.paused ? IC.pause : IC.play });
};
["play", "pause", "playing", "waiting", "canplay"].forEach(ev => au.addEventListener(ev, paint));
au.addEventListener("error", () => { if(now){ toast("This station isn't working right now. Try another one."); now = null; paint() } });
const play = st => {
  if(now && now.id === st.id){ au.paused ? au.play().catch(() => {}) : au.pause(); return }
  now = st; au.src = st.u; au.play().catch(() => toast("Couldn't start this station. Try another one.")); paint();
  if("mediaSession" in navigator){ navigator.mediaSession.metadata = new MediaMetadata({title: st.n, artist: "Yatra Saathi radio", artwork: st.img ? [{src: st.img, sizes: "256x256"}] : []});
    navigator.mediaSession.setActionHandler("pause", () => au.pause()); navigator.mediaSession.setActionHandler("play", () => au.play()); }
};
$("#ypPlay").onclick = () => { if(now) au.paused ? au.play().catch(() => {}) : au.pause() };
$("#ypStop").onclick = () => { au.pause(); au.removeAttribute("src"); au.load(); now = null; paint() };
YS.radio = {play, stop: () => $("#ypStop").click()};

let shown = [];
const musicHtml = () => {
  const st = STATE[at && at.state] || null, lang = mLang || (st ? st[0] : "Hindi"), place = at ? (at.city || at.name) : "India";
  return `<div class="card"><b>🎵 Music of ${esc(place)}${at && at.state ? `, ${esc(at.state)}` : ""}</b><div class="meta">Live radio plays right here in the app. Pick a language${st ? ` (local: ${esc(st[0])})` : ""}.</div>
    <div class="mu-lang">${[...new Set([st && st[0], ...LANGS].filter(Boolean))].map(l => `<button type="button" class="${l === lang ? "pri" : "sec"}" data-mlang="${esc(l)}">${esc(l)}</button>`).join("")}</div>
    <div class="gl-chips">${MOODS.map(m => `<button type="button" class="${m[0] === mMood ? "pri" : "sec"}" data-mood="${m[0]}">${m[1]}</button>`).join("")}</div></div>
    <div id="rdList"><div class="empty">Loading ${esc(lang)} radio…</div></div>
    <p class="note">Live stations from the free Radio Browser directory. Music keeps playing while you use the rest of the app.</p>`;
};
async function fillRadio(){
  const box = $("#rdList"); if(!box) return;
  const st = STATE[at && at.state] || null, lang = mLang || (st ? st[0] : "Hindi");
  try{
    const all = await stations(); if(!$("#rdList")) return;
    shown = all.filter(x => fits(x, lang, mMood)).sort((a, b) => (a.hls - b.hls)).slice(0, 40);
    box.innerHTML = shown.length ? shown.map((x, i) => `<div class="card rd-card" data-rid="${esc(x.id)}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=ph>📻</span>'">` : `<span class="ph">📻</span>`}
      <div><b>${esc(x.n)}</b><div class="meta">${esc([x.lang && x.lang.split(",").slice(0, 2).join(", "), x.st].filter(Boolean).join(" · ") || "Live")}</div></div>
      <button class="pri" type="button" data-rplay="${i}" aria-label="Play ${esc(x.n)}">${IC.play}</button></div>`).join("")
      : `<div class="empty">No ${esc(lang)} stations${mMood ? " of this type" : ""} found right now. Try 🎵 All or another language.</div>`;
    paint();
  }catch(e){ box.innerHTML = `<div class="empty">Couldn't load radio. Check your internet.</div>` }
}

function drawG(){
  const el = $("#v-gallery");
  el.innerHTML = `<div class="seg" id="glSeg"><button type="button" data-g="photos" aria-pressed="${gTab === "photos"}">📷 Photos</button><button type="button" data-g="music" aria-pressed="${gTab === "music"}">🎵 Music</button><button type="button" data-g="saved" aria-pressed="${gTab === "saved"}">♥ Saved</button></div>
    ${gTab !== "saved" ? `<form class="row" id="glForm"><input id="glQ" type="search" placeholder="Any place in India, e.g. Udaipur" style="flex:1" aria-label="Place" value="${esc(at && at.q || "")}"><button class="pri" type="submit">Go</button></form>
    <div class="row" style="margin:4px 0"><button class="sec" type="button" id="glMe">📍 Near me</button><span class="meta" style="align-self:center">${at ? "Showing: " + esc(at.name) : ""}</span></div>` : ""}
    <div id="glBody"></div>`;
  const body = $("#glBody");
  if(gTab === "photos"){
    body.innerHTML = `<div class="gl-chips" id="glCats">${PCAT.map(c => `<button type="button" class="${c[0] === pcat ? "pri" : "sec"}" data-pc="${c[0]}">${c[1]}</button>`).join("")}</div>
      <div class="gpin-grid" id="glGrid"></div><div id="glSentinel" class="empty">Loading more…</div><p class="note">Photos: Wikimedia Commons, by the photographers named on each photo.</p>`;
    if(at) startPics();
    const s = $("#glSentinel"); if(window.IntersectionObserver){ new IntersectionObserver(es => { if(es[0].isIntersecting) morePics() }, {rootMargin: "600px"}).observe(s) }
  } else if(gTab === "music"){ body.innerHTML = at ? musicHtml() : `<div class="empty">Finding where you are…</div>`; if(at) fillRadio() }
  else { const p = pins(); body.innerHTML = p.length ? `<div class="gpin-grid">${p.map((x, i) => pinHtml(x, i, true)).join("")}</div>` : `<div class="empty">Tap ♡ on any photo to save it here.</div>` }
}
async function go(q){
  try{ const w = await where(q); if(!w){ toast("Place not found in India"); return } at = {...w, q: q || ""}; mLang = ""; drawG() }catch(e){ toast("Couldn't find that place. Check your internet.") }
}
const bigPin = p => {
  $("#sBody").innerHTML = `<img class="psbig" src="${esc(p.img.replace(/\/\d+px-/, "/960px-"))}" alt="${esc(p.name)}" style="width:100%;border-radius:16px">
    <h2 style="margin:10px 0 4px">${esc(p.name)}</h2><p class="meta">${p.by ? "Photo by " + esc(p.by) : ""}${p.lic ? ` (${esc(p.lic)})` : ""}</p>
    <div class="row"><button class="pri" type="button" id="pinSave">${pins().some(x => x.id === p.id) ? "♥ Saved" : "♡ Save"}</button>
    ${p.page ? `<a class="btn sec" href="${esc(p.page)}" target="_blank" rel="noopener">Photo details</a>` : ""}<button class="sec" type="button" data-go="close">Close</button></div>`;
  $("#sheet").classList.add("on"); $("#pinSave").onclick = e => { toggle(p); e.target.textContent = pins().some(x => x.id === p.id) ? "♥ Saved" : "♡ Save" };
};
const toggle = p => { let l = pins(); const on = !l.some(x => x.id === p.id); l = on ? [p, ...l].slice(0, 200) : l.filter(x => x.id !== p.id); store.set("pins", l);
  toast(on ? "Saved to ♥ Saved" : "Removed") };
document.addEventListener("click", e => {
  const v = $("#v-gallery"); if(!v || !v.contains(e.target)) return;
  const t = e.target;
  const sg = t.closest("[data-g]"); if(sg){ gTab = sg.dataset.g; drawG(); return }
  if(t.closest("#glMe")){ go(""); return }
  const pc = t.closest("[data-pc]"); if(pc){ pcat = pc.dataset.pc; $("#glCats").querySelectorAll("button").forEach(b => b.className = b === pc ? "pri" : "sec"); startPics(); return }
  const ml = t.closest("[data-mlang]"); if(ml){ mLang = ml.dataset.mlang; $("#glBody").innerHTML = musicHtml(); fillRadio(); return }
  const mo = t.closest("[data-mood]"); if(mo){ mMood = mo.dataset.mood; $("#glBody").innerHTML = musicHtml(); fillRadio(); return }
  const rp = t.closest("[data-rplay]"); if(rp){ const x = shown[+rp.dataset.rplay]; if(x) play(x); return }
  const h = t.closest("[data-heart]"); if(h){ e.preventDefault(); const b = h.closest(".gpin"), src = b.dataset.saved ? pins() : pics, p = src[+h.dataset.heart]; if(!p) return;
    toggle(p); if(b.dataset.saved) drawG(); else h.textContent = pins().some(x => x.id === p.id) ? "♥" : "♡"; return }
  const pn = t.closest("[data-pin]"); if(pn){ const p = (pn.dataset.saved ? pins() : pics)[+pn.dataset.pin]; if(p) bigPin(p) }
});
document.addEventListener("submit", e => { if(e.target.id === "glForm"){ e.preventDefault(); const q = $("#glQ").value.trim(); if(q) go(q) } });
YS.renderers.gallery = () => { if(!at){ drawG(); go("") } else drawG() };
})();
