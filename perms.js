// ---------- App permissions card on the Profile page ----------
(() => {
const {$, esc, store, toast} = YS;
const canPick = "contacts" in navigator && "ContactsManager" in window;
const ROWS = [
  ["location", "📍", "Location", "Live map, nearby places, SOS and I'm safe"],
  ["camera", "📷", "Camera", "Profile photo, journal and posts"],
  ["microphone", "🎙️", "Microphone", "Speak in the translator"],
  ["notifications", "🔔", "Notifications", "Check-in and trip reminders"],
  ["contacts", "👥", "Contacts", "Pick emergency contacts for SOS"],
  ["media", "🎵", "Photos, music and audio", "You choose each file yourself, so no permission is needed"]];
const css = document.createElement("style");
css.textContent = `.pm-row{display:flex;align-items:center;gap:10px;padding:11px 2px;border-bottom:1px solid var(--line)}.pm-row:last-child{border:0}
.pm-ic{width:38px;height:38px;border-radius:12px;background:var(--soft);display:grid;place-items:center;font-size:18px;flex:none}
.pm-tx{flex:1;min-width:0}.pm-tx b{display:block;font-size:14.5px}.pm-tx span{font-size:12px;color:var(--mute)}
.pm-row button{min-height:0;padding:7px 12px;font-size:13px;border-radius:99px;flex:none}
.pm-ok{font-size:12px;font-weight:700;color:#1b7f4b;flex:none}.pm-no{font-size:12px;font-weight:700;color:#b3261e;flex:none;text-align:right;max-width:90px}`;
document.head.appendChild(css);

const state = async k => {
  try{
    if(k === "notifications") return "Notification" in window ? (Notification.permission === "default" ? "prompt" : Notification.permission === "granted" ? "granted" : "denied") : "na";
    if(k === "contacts") return canPick ? "pick" : "na";
    if(k === "media") return "granted";
    if(k === "location" && !navigator.geolocation) return "na";
    if((k === "camera" || k === "microphone") && !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return "na";
    const r = await navigator.permissions.query({name: k === "location" ? "geolocation" : k});
    return r.state;
  }catch(e){ return "prompt" }
};
const media = async c => { const s = await navigator.mediaDevices.getUserMedia(c); s.getTracks().forEach(t => t.stop()) };
const ask = async k => {
  try{
    if(k === "location") await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, {timeout: 15000}));
    if(k === "camera") await media({video: true});
    if(k === "microphone") await media({audio: true});
    if(k === "notifications") await Notification.requestPermission();
    if(k === "contacts") return pickContacts();
  }catch(e){}
};
async function pickContacts(){
  try{
    const list = await navigator.contacts.select(["name", "tel"], {multiple: true});
    const have = store.get("sos", []), add = [];
    list.forEach(c => { const num = (c.tel || [])[0]; if(num) add.push({name: (c.name || [])[0] || num, num: num.replace(/[^\d+]/g, "")}) });
    if(!add.length) return toast("No numbers picked");
    store.set("sos", [...have, ...add.filter(a => !have.some(h => h.num === a.num))]);
    toast(add.length + (add.length === 1 ? " emergency contact added" : " emergency contacts added"));
  }catch(e){}
}
const label = s => s === "granted" ? `<span class="pm-ok">✓ Allowed</span>`
  : s === "denied" ? `<span class="pm-no">Blocked · allow in phone Settings</span>`
  : s === "na" ? `<span class="pm-no" style="color:var(--mute)">Not on this phone</span>` : null;

async function draw(){
  const box = $("#pmBox"); if(!box) return;
  const st = await Promise.all(ROWS.map(r => state(r[0])));
  box.innerHTML = ROWS.map((r, i) => `<div class="pm-row"><div class="pm-ic">${r[1]}</div><div class="pm-tx"><b>${r[2]}</b><span>${r[3]}</span></div>
    ${label(st[i]) || `<button class="sec" type="button" data-pm="${r[0]}">${st[i] === "pick" ? "Pick" : "Allow"}</button>`}</div>`).join("");
  const left = st.some((s, i) => s === "prompt" && ROWS[i][0] !== "contacts");
  $("#pmAll").style.display = left ? "" : "none";
}
const origMe = YS.renderers.me;
YS.renderers.me = () => {
  origMe && origMe();
  const box = $("#v-me"); if(!box || $("#pmCard")) return;
  const html = `<div id="pmCard"><h2 class="pf-h" style="margin:18px 2px 6px">App permissions</h2>
    <div class="card" style="padding:4px 14px"><div id="pmBox"></div></div>
    <button class="pri" type="button" id="pmAll" style="width:100%;margin-top:10px;display:none">Allow all</button></div>`;
  const pf = $("#pfBox"), anchor = box.querySelector(".menu");
  if(pf && pf.lastElementChild) pf.lastElementChild.insertAdjacentHTML("beforebegin", html);
  else anchor ? anchor.insertAdjacentHTML("beforebegin", html) : box.insertAdjacentHTML("beforeend", html);
  draw();
};
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-pm]"); if(b){ b.disabled = true; await ask(b.dataset.pm); draw(); return }
  if(e.target.closest("#pmAll")){
    for(const k of ["location", "camera", "microphone", "notifications"]) if(await state(k) === "prompt") await ask(k);
    draw();
  }
});
document.addEventListener("visibilitychange", () => { if(!document.hidden) draw() });
if($("#v-me.on")) YS.renderers.me();
})();
