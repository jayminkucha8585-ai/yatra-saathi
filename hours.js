// ---------- Opening hours on place pages + Rate the app ----------
(() => {
const {$, esc, store, toast} = YS;

// ===== 1. Opening hours, darshan & entry (official sources only, checked Dec 2026) =====
// open: daily windows "HH:MM"; closed: weekdays (0 Sun … 6 Sat); season: yearly closure [from "MM-DD", to "MM-DD"]
const HOURS = {
  sou: {open: [["08:00","18:00"]], closed: [1], fee: "Ticket needed", src: "Incredible India, Govt of India"},
  som: {open: [["06:00","22:00"]], aarti: ["7:00 am", "12:00 noon", "7:00 pm"], fee: "Free", src: "Shree Somnath Trust (somnath.org)"},
  dwk: {open: [["06:30","13:00"], ["17:00","21:30"]], note: "Darshan closes between 1 pm and 5 pm.", src: "Incredible India, Govt of India"},
  sab: {open: [["10:00","18:00"]], fee: "Free", note: "Open every day, including public holidays.", src: "Sabarmati Ashram (gandhiashramsabarmati.org)"},
  aksh: {open: [["10:00","19:30"]], closed: [1], aarti: ["10:00 am", "6:30 pm"], fee: "Free darshan · exhibitions need a ticket",
         note: "Last entry 7:30 pm. Water show after sunset.", src: "Swaminarayan Akshardham (akshardham.com)"},
  gir: {season: ["06-16","10-15"], note: "Jungle safari needs a permit, booked only on the forest department's official website. Devalia Safari Park is closed every Wednesday.",
        src: "Gujarat Forest Department (girlion.gujarat.gov.in)"},
  vela: {season: ["06-16","10-15"], note: "Open every day in season. Weekend entry costs 25% more.", src: "Gujarat Forest Department (girlion.gujarat.gov.in)"},
  pav: {sun: true, fee: "Ticketed · children under 15 free", src: "Archaeological Survey of India (asi.nic.in)"},
  sakk: {closed: [3], src: "Central Zoo Authority (cza.nic.in)"}
};
YS.HOURS = HOURS;
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
// time in India, whatever the phone's time zone
const ist = () => { const d = new Date(new Date().toLocaleString("en-US", {timeZone: "Asia/Kolkata"})); return d };
const mins = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m };
const fmt = m => { m = Math.round(m); let h = Math.floor(m / 60) % 24, mm = m % 60; const ap = h < 12 ? "am" : "pm"; h = h % 12 || 12; return `${h}${mm ? ":" + String(mm).padStart(2, "0") : ""} ${ap}` };
const md = d => String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const inSeason = (d, s) => { const x = md(d); return s[0] <= s[1] ? x >= s[0] && x <= s[1] : x >= s[0] || x <= s[1] };
const niceMD = s => { const [m, d] = s.split("-").map(Number); return `${d} ${MON[m - 1]}` };
const nextMD = s => { const [m, d] = s.split("-").map(Number); const x = new Date(2000, m - 1, d); x.setDate(x.getDate() + 1); return `${x.getDate()} ${MON[x.getMonth()]}` };
// sunrise / sunset (minutes after midnight, India time) — standard NOAA formula
function sunTimes(lat, lng, d){
  const rad = Math.PI / 180, n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
  const g = 2 * Math.PI / 365 * (n - 1);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const noon = 720 - 4 * lng - eq + 330;
  return [noon - 4 * ha, noon + 4 * ha];
}
function status(p, h){
  const d = ist(), now = d.getHours() * 60 + d.getMinutes(), day = d.getDay();
  if(h.season && inSeason(d, h.season)) return ["red", `Closed for the monsoon · reopens ${nextMD(h.season[1])}`];
  if(h.closed && h.closed.includes(day)) {
    let k = 1; while(k < 7 && h.closed.includes((day + k) % 7)) k++;
    return ["red", `Closed today (${DAYS[day]}) · open ${k === 1 ? "tomorrow" : DAYS[(day + k) % 7]}`];
  }
  let wins = h.open ? h.open.map(w => [mins(w[0]), mins(w[1])]) : null;
  if(h.sun) wins = [sunTimes(p.lat, p.lng, d)];
  if(!wins) return h.season ? ["green", `Open today · season runs ${nextMD(h.season[1])} to ${niceMD(h.season[0]).replace(/^\d+/, x => x - 1)}`] : ["green", h.closed ? `Open today · closed only on ${h.closed.map(x => DAYS[x] + "s").join(", ")}` : "Open today"];
  for(const w of wins){
    if(now >= w[0] && now < w[1]) return ["green", `Open now · closes ${fmt(w[1])}`];
  }
  const next = wins.find(w => now < w[0]);
  if(next) return ["amber", `Closed now · opens ${fmt(next[0])}`];
  let k = 1; while(k < 7 && h.closed && h.closed.includes((day + k) % 7)) k++;
  return ["amber", `Closed now · opens ${k === 1 ? "tomorrow" : DAYS[(day + k) % 7]} ${fmt(wins[0][0])}`];
}
const COL = {green: ["#E3F4EA", "#17633A"], amber: ["#FFF3DC", "#8A5A00"], red: ["#FDE7E5", "#9B2318"]};
function hoursCard(p){
  const h = HOURS[p.id]; if(!h) return "";
  const [c, txt] = status(p, h), col = COL[c];
  const lines = [];
  if(h.open) lines.push(`<b>Timings:</b> ${h.open.map(w => `${fmt(mins(w[0]))} – ${fmt(mins(w[1]))}`).join(" and ")}${h.closed ? ` · closed every ${h.closed.map(x => DAYS[x]).join(", ")}` : " · every day"}`);
  else if(h.sun) lines.push(`<b>Timings:</b> sunrise to sunset`);
  else if(h.closed) lines.push(`<b>Closed:</b> every ${h.closed.map(x => DAYS[x]).join(", ")}`);
  if(h.season) lines.push(`<b>Season:</b> closed every year from ${niceMD(h.season[0])} to ${niceMD(h.season[1])} (monsoon)`);
  if(h.aarti) lines.push(`<b>Aarti:</b> ${h.aarti.join(" · ")}`);
  if(h.fee) lines.push(`<b>Entry:</b> ${h.fee}`);
  if(h.note) lines.push(esc(h.note));
  return `<div class="card hrcard" style="margin:10px 0">
   <div style="display:inline-block;padding:5px 11px;border-radius:999px;font-weight:700;font-size:14px;background:${col[0]};color:${col[1]}">${esc(txt)}</div>
   <div style="margin-top:8px;line-height:1.55">${lines.map(l => `<div>${l}</div>`).join("")}</div>
   <p class="note" style="margin:8px 0 0;font-size:12.5px">Source: ${esc(h.src)} · checked Dec 2026. Times can change on festival days — confirm locally.</p></div>`;
}
YS.hoursCard = hoursCard;
const addHours = id => {
  const p = PLACES.find(x => x.id === id), body = $("#sBody"); if(!p || !body || body.querySelector(".hrcard")) return;
  const html = hoursCard(p); if(!html) return;
  const para = body.querySelector("p"); para ? para.insertAdjacentHTML("afterend", html) : body.insertAdjacentHTML("beforeend", html);
};
const op = window.openPlace; window.openPlace = id => { op(id); addHours(id) };

// ===== 2. Rate the app =====
const I = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const STAR = '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>';
$("main").insertAdjacentHTML("beforeend", `<section class="view" id="v-rate"></section>`);
TITLES.rate = "Rate Yatra Saathi";
const tiles = $("#v-home .tiles");
if(tiles) tiles.insertAdjacentHTML("beforeend", `<button type="button" data-open="rate"><i>${I(STAR)}</i>Rate app</button>`);
const db = () => window.CL && CL.db && CL.db(), uid = () => window.CL && CL.uid && CL.uid();
const firstName = () => { const n = store.get("profile", {}).name || (window.firebase && firebase.auth().currentUser && firebase.auth().currentUser.displayName) || "Traveller"; return n.trim().split(/\s+/)[0].slice(0, 20) };
const ago = ms => { const m = Math.round((Date.now() - ms) / 60000); if(m < 1) return "just now"; if(m < 60) return m + " min ago"; const h = Math.round(m / 60); if(h < 48) return h + " h ago"; return Math.round(h / 24) + " days ago" };
const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
let pick = 0;
async function save(r){
  try{ await db().collection("reviews").doc(uid()).set(r); return true }
  catch(e){ // if the database doesn't allow "reviews" yet, keep it with the traveller tips
    try{ await db().collection("tips").add({...r, place: "_app", pname: "Yatra Saathi app"}); return true }catch(e2){ return false } }
}
async function load(){
  const box = $("#rvList"); if(!box) return;
  if(!db()){ box.innerHTML = `<div class="empty">Reviews need the internet and a signed-in account.</div>`; return }
  let list = [];
  try{ const s = await db().collection("reviews").orderBy("t", "desc").limit(30).get(); list = s.docs.map(d => d.data()) }catch(e){}
  try{ const s = await db().collection("tips").where("place", "==", "_app").limit(30).get(); list = list.concat(s.docs.map(d => d.data())) }catch(e){}
  list = list.filter(x => x.stars).sort((a, b) => (b.t || 0) - (a.t || 0));
  if(!list.length){ box.innerHTML = `<div class="empty">No reviews yet. Be the first!</div>`; return }
  const avg = list.reduce((s, x) => s + x.stars, 0) / list.length;
  box.innerHTML = `<p class="meta" style="margin:4px 0 10px"><b style="font-size:18px">${avg.toFixed(1)}</b> <span style="color:#E8A317">${stars(Math.round(avg))}</span> · ${list.length} review${list.length > 1 ? "s" : ""}</p>` +
    list.map(x => `<div class="card"><div style="color:#E8A317;font-size:18px">${stars(x.stars)}</div>${x.text ? `<p style="margin:6px 0">${esc(x.text)}</p>` : ""}<div class="meta">${esc(x.name || "Traveller")} · ${x.t ? ago(x.t) : ""}</div></div>`).join("");
}
function draw(){
  const el = $("#v-rate");
  el.innerHTML = `<div class="card">
   <h3 style="margin-top:0">How is Yatra Saathi for you?</h3>
   <div id="rvStars" style="display:flex;gap:6px;font-size:40px;line-height:1">${[1,2,3,4,5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? "s" : ""}" style="background:none;border:0;padding:0 2px;cursor:pointer;color:#C9C3B8;font-size:40px">★</button>`).join("")}</div>
   <textarea id="rvText" maxlength="300" rows="4" placeholder="What do you like? What should we improve? (optional)" style="width:100%;margin-top:12px;box-sizing:border-box"></textarea>
   <label style="display:flex;gap:10px;align-items:flex-start;margin-top:10px;font-size:14.5px;line-height:1.4"><input type="checkbox" id="rvQuote" style="margin-top:3px">
   <span>Yatra Saathi may quote my review, with my first name, on its Instagram page and in presentations.</span></label>
   <p class="note" style="margin:8px 0 0;font-size:12.5px">Your review is shown in the app with your first name (${esc(firstName())}). Sending again replaces your old review.</p>
   <button type="button" class="pri wide" id="rvSend" style="margin-top:12px">Send review</button></div>
   <h3>What travellers say</h3><div id="rvList"><div class="empty">Loading…</div></div>`;
  const paint = () => el.querySelectorAll("[data-star]").forEach(b => b.style.color = +b.dataset.star <= pick ? "#E8A317" : "#C9C3B8");
  el.querySelector("#rvStars").onclick = e => { const b = e.target.closest("[data-star]"); if(!b) return; pick = +b.dataset.star; paint() };
  $("#rvSend").onclick = async () => {
    if(!pick) return toast("Tap the stars to choose a rating");
    if(!db() || !uid()) return toast("Please sign in and connect to the internet");
    const b = $("#rvSend"); b.disabled = true; b.textContent = "Sending…";
    const ok = await save({stars: pick, text: $("#rvText").value.trim().slice(0, 300), quoteOk: $("#rvQuote").checked, name: firstName(), uid: uid(), t: Date.now()});
    b.disabled = false; b.textContent = "Send review";
    if(ok){ toast("Thank you for your review!"); $("#rvText").value = ""; load() } else toast("Couldn't send. Check your internet.");
  };
  paint();
}
let built = false;
YS.renderers.rate = () => { if(!built){ built = true; draw() } load() };
})();
