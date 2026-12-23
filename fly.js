// ---------- Slide-to-fly login: pull the plane down the runway to sign in, then a boarding pass opens the app ----------
(() => {
const {$, esc, store, toast} = YS;
const el = $("#auth"), body = $("#auBody"); if(!el || !body) return;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.head.insertAdjacentHTML("beforeend", `<style>
#fly{position:fixed;inset:0;z-index:5;overflow:hidden;color:#fff;background:#4a3f8f;--p:0;font-family:"Hind Vadodara",system-ui,sans-serif;user-select:none;-webkit-user-select:none}
#fly[hidden],#fly [hidden],#flyBack[hidden]{display:none!important}#fly>*{position:absolute}
#fly .dusk,#fly .day{inset:0}
#fly .dusk{background:linear-gradient(#2f2f77 0,#6b4a93 32%,#d8707f 58%,#f7a774 72%)}
#fly .day{background:linear-gradient(#1c7fc4 0,#57b1e3 45%,#bfe6f2 72%);opacity:var(--p)}
#fly .sun{width:96px;height:96px;border-radius:50%;background:#ffe3a1;right:13%;top:52%;transform:translateY(calc(var(--p)*-26vh));box-shadow:0 0 60px 12px rgba(255,227,161,.45)}
#fly .cl{width:92px;height:28px;border-radius:20px;background:#fff;opacity:.72}
#fly .cl::before{content:"";position:absolute;left:20px;bottom:8px;width:44px;height:38px;border-radius:50% 50% 0 0;background:inherit}
#fly .c1{right:8%;top:15%;transform:translateX(calc(var(--p)*-40px))}#fly .c2{left:14%;top:47%;scale:.75;transform:translateX(calc(var(--p)*60px))}
#fly .land{left:0;right:0;bottom:0;width:100%;height:46%}
#fly .land .g{opacity:var(--p)}
#fly .hd{left:26px;right:26px;top:calc(82px + env(safe-area-inset-top))}
#fly .hd small{font-size:17px;font-weight:600;display:block}
#fly .hd h2{font:italic 500 clamp(44px,13.5vw,60px)/1.02 Georgia,"Noto Serif",serif;margin:8px 0 0;color:#fff;letter-spacing:-.01em;text-shadow:0 2px 18px rgba(40,20,80,.25)}
#fly .run{left:20px;right:20px;bottom:calc(128px + env(safe-area-inset-bottom));max-width:440px;margin:auto;height:76px;border-radius:40px;background:#23212e;box-shadow:0 14px 34px rgba(10,8,30,.4);touch-action:none;cursor:grab;transition:opacity .3s}
#fly .run>*{position:absolute}
#fly .lamps{left:84px;right:24px;height:4px;background:radial-gradient(circle,#ffd766 1.8px,transparent 2.2px) 0 0/30px 4px;opacity:calc(.35 + var(--p)*.65)}
#fly .lamps.a{top:9px}#fly .lamps.b{bottom:9px}
#fly .dash{left:80px;right:26px;top:36px;height:4px;background:repeating-linear-gradient(90deg,#fff 0 20px,transparent 20px 36px);opacity:0}
#fly.pull .dash{opacity:.85}
#fly .lab{left:78px;right:20px;top:0;line-height:76px;text-align:center;font-size:18px;font-weight:700;color:#fff;white-space:nowrap;transition:opacity .2s}
#fly.pull .lab{opacity:0}#fly.wait .lab{opacity:1;left:20px;right:78px}#fly.wait .dash{opacity:0}
#fly .pl{left:6px;top:6px;width:64px;height:64px;min-height:0;padding:0;border-radius:50%;background:#fff;color:#d9622b;display:grid;place-items:center;box-shadow:0 4px 12px rgba(0,0,0,.3);touch-action:none;transition:none}
#fly .pl svg{width:36px;height:36px;transform:rotate(90deg);transition:transform .3s}
#fly.wait .pl svg{transform:rotate(45deg)}
#fly.snap .pl{transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
#fly:not(.pull):not(.wait):not(.gone) .pl svg{animation:flyn 2.4s ease-in-out infinite}
@keyframes flyn{0%,60%,100%{translate:0}75%{translate:7px}}
#fly .alt{left:20px;right:20px;bottom:calc(26px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:2px;transition:opacity .3s}
#fly .alt button{background:none;color:#fff;font-size:16px;font-weight:600;min-height:44px;padding:6px 14px;text-decoration:underline;text-underline-offset:4px}
#fly .up{left:0;top:0;width:52px;height:52px;color:#fff;opacity:0;pointer-events:none}
#fly .puff{width:10px;height:10px;margin:-5px;border-radius:50%;background:#fff;pointer-events:none}
#fly.gone .run,#fly.gone .alt{opacity:0;pointer-events:none}
#fly .pass{left:22px;right:22px;bottom:16%;max-width:420px;margin:auto;border-radius:22px;overflow:hidden;background:#fffdf7;color:#2b1d14;box-shadow:0 24px 60px rgba(5,40,60,.4);transform:translateY(120vh);transition:transform .7s cubic-bezier(.2,1.1,.4,1)}
#fly.pass-on .pass{transform:none}
#fly .pass .ph{display:flex;justify-content:space-between;background:#0f6e73;color:#fff;padding:13px 20px;font-size:17px;font-weight:700}
#fly .pt{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:18px 20px 6px;font:800 32px/1 system-ui,sans-serif}
#fly .pt svg{flex:1;height:34px;color:#d9622b;min-width:50px}
#fly .pf{display:flex;gap:16px;align-items:flex-end;padding:10px 20px 20px}
#fly .pf div{min-width:0}#fly .pf div:first-child{flex:1}
#fly .pf small{display:block;color:#7b6a5c;font-size:13px}#fly .pf b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fly.bye{opacity:0;transition:opacity .4s}
#auth .hlang{z-index:6}
#flyBack{position:absolute;left:12px;top:calc(12px + env(safe-area-inset-top));background:rgba(0,0,0,.25);color:#fff;min-height:44px;padding:6px 16px;border-radius:22px;font-weight:600}
@media(max-height:640px){#fly .hd{top:62px}#fly .hd h2{font-size:38px}#fly .run{bottom:104px}#fly .alt{bottom:12px}}
</style>`);
const PLANE = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.6c-1 0-1.7 1.2-1.7 2.8v4.4L2.4 13.6v2.2l7.9-2.3v4.6l-2.3 1.7v1.7l4-1.1 4 1.1v-1.7l-2.3-1.7v-4.6l7.9 2.3v-2.2l-7.9-4.8V4.4c0-1.6-.7-2.8-1.7-2.8z"/></svg>`;
// hills with a Gujarat-style temple; the second copy (green) fades in as the sun rises
const land = (a, b, c, t) => `<path fill="${a}" d="M0 120C70 70 130 90 190 60S320 40 400 96V400H0z"/><path fill="${t}" d="M58 176v-40h6c0-26 7-46 16-62v-10h-1v-26l18 7-15 7v22h1c9 16 16 36 16 62h8v-16c7-8 9-16 11-26 2 10 4 18 11 26v56z"/><path fill="${b}" d="M0 170C60 140 120 176 190 160S330 120 400 158V400H0z"/><path fill="${c}" d="M0 226C80 196 150 226 220 212S340 190 400 208V400H0z"/>`;
el.insertAdjacentHTML("beforeend", `<div id="fly" hidden>
  <div class="dusk"></div><div class="day"></div><div class="sun"></div><div class="cl c1"></div><div class="cl c2"></div>
  <svg class="land" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true"><g>${land("#8c4f8b", "#5a3a77", "#352859", "#3f2c66")}</g><g class="g">${land("#69b3a5", "#2f8a7f", "#125a5c", "#1d6a69")}</g></svg>
  <div class="hd"><small>Ready for a new trip?</small><h2>Gujarat<br>is calling</h2></div>
  <div class="run"><i class="lamps a"></i><i class="lamps b"></i><i class="dash"></i><span class="lab" id="flyLab">Slide to fly</span>
    <button class="pl" id="flyPl" type="button" aria-label="Continue with Google">${PLANE}</button></div>
  <div class="alt"><button type="button" id="flyMail">Use email instead</button><button type="button" id="flySkip" hidden>Continue without internet</button></div>
  <div class="up" id="flyUp">${PLANE}</div>
  <div class="pass" id="flyPass" role="status"></div></div>`);
body.insertAdjacentHTML("beforebegin", `<button id="flyBack" type="button" hidden>‹ Back</button>`);
const F = $("#fly"), run = F.querySelector(".run"), pl = $("#flyPl"), lab = $("#flyLab"), up = $("#flyUp");
let mail = false, armed = false, done = false, p = 0;

const set = v => { p = Math.max(0, Math.min(1, v)); F.style.setProperty("--p", p.toFixed(3)); pl.style.transform = `translateX(${p * (run.clientWidth - 76)}px)` };
const reset = () => { F.classList.remove("pull", "wait", "gone", "pass-on", "bye"); F.classList.add("snap"); lab.textContent = "Slide to fly"; set(0) };
// the runway shows whenever the sign-in form would; "Use email instead" shows the form itself
const show = () => { if(done) return; const on = !body.hidden; F.hidden = !on || mail; $("#flyBack").hidden = !on || !mail; $("#flySkip").hidden = $("#auSkip").hidden };
const seen = new MutationObserver(show); seen.observe(body, {attributes: true, attributeFilter: ["hidden"]}); seen.observe($("#auSkip"), {attributes: true, attributeFilter: ["hidden"]});
let wasOn = el.classList.contains("on");
new MutationObserver(() => { const on = el.classList.contains("on"); if(on && !wasOn){ mail = done = armed = false; reset(); show() } wasOn = on }).observe(el, {attributes: true, attributeFilter: ["class"]});
$("#flyMail").onclick = () => { mail = true; show(); el.scrollTop = 0 };
$("#flyBack").onclick = () => { mail = false; reset(); show() };
$("#flySkip").onclick = () => $("#auSkip").click();

async function go(){
  if(F.classList.contains("wait")) return;
  F.classList.remove("snap"); F.classList.add("pull", "wait"); set(1); lab.textContent = "Opening Google…";
  if(!navigator.onLine || typeof firebase === "undefined" || !firebase.apps.length){ toast("No internet connection."); reset(); return }
  armed = true;
  try{ await $("#auG").onclick() }catch(e){ toast("Couldn't sign in. Try again.") }
  if(!done && !YS.signedIn()){ armed = false; reset() }
}
// drag
let x0 = null, moved = 0;
run.addEventListener("pointerdown", e => { e.stopPropagation(); if(F.classList.contains("wait")) return; x0 = e.clientX; moved = 0; F.classList.remove("snap"); run.setPointerCapture(e.pointerId) });
run.addEventListener("pointermove", e => { if(x0 === null) return; const d = e.clientX - x0; moved = Math.max(moved, Math.abs(d)); if(moved > 6) F.classList.add("pull"); set(d / (run.clientWidth - 76)) });
run.addEventListener("pointerup", () => { if(x0 === null) return; x0 = null; if(p > .82) go(); else { if(moved < 7) toast("Pull the plane to the right"); reset() } });
run.addEventListener("pointercancel", () => { x0 = null; reset() });
// keyboard and screen readers press it like a normal button
pl.addEventListener("click", e => { if(e.detail === 0 && !e.pointerType) go() });
// email sign-in gets the take-off too
$("#auF").addEventListener("submit", () => { armed = true }, true);
["auG", "auVerDone"].forEach(i => $("#" + i).addEventListener("click", () => { armed = true }, true));

const wait = ms => new Promise(r => setTimeout(r, ms));
// auth.js closes the login page by removing "on"; after a fresh sign-in, show the take-off first, then close it
const close = el.classList.remove.bind(el.classList, "on"), plain = el.classList.remove.bind(el.classList);
el.classList.remove = (...a) => { if(!a.includes("on")) plain(...a); else if(done) return; else if(armed && YS.signedIn()) fly(); else plain(...a) };
async function fly(){
  done = true; armed = false;
  let left = false; const leave = async () => { if(left) return; left = true; F.classList.add("bye"); await wait(calm ? 0 : 400); close(); done = false; F.hidden = true };
  const name = store.get("profile", {}).name || "Traveller", n = typeof PLACES !== "undefined" ? PLACES.length : 0;
  $("#flyPass").innerHTML = `<div class="ph"><span>Welcome aboard</span><span aria-hidden="true">✓</span></div>
    <div class="pt"><span>HOME</span><svg viewBox="0 0 100 34" preserveAspectRatio="xMidYMid meet" fill="none"><path d="M4 30Q50-8 96 30" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3 5"/><g transform="translate(40 1) rotate(90 10 10) scale(.84)"><path fill="currentColor" d="M12 1.6c-1 0-1.7 1.2-1.7 2.8v4.4L2.4 13.6v2.2l7.9-2.3v4.6l-2.3 1.7v1.7l4-1.1 4 1.1v-1.7l-2.3-1.7v-4.6l7.9 2.3v-2.2l-7.9-4.8V4.4c0-1.6-.7-2.8-1.7-2.8z"/></g></svg><span>YATRA</span></div>
    <div class="pf"><div><small>Traveller</small><b translate="no">${esc(name)}</b></div><div><small>Date</small><b>${new Date().toLocaleDateString("en-IN", {day: "numeric", month: "short"})}</b></div>${n ? `<div><small>Places</small><b>${n}</b></div>` : ""}</div>`;
  $("#flyBack").hidden = true; F.hidden = false; F.onclick = leave;
  F.classList.add("pull", "wait"); set(1); await wait(60);
  if(!calm){
    const r = pl.getBoundingClientRect(), W = innerWidth, sx = r.left + 6, sy = r.top + 6;
    F.classList.add("gone");
    const at = k => [sx - W * .42 * k * k, sy - (sy + 90) * (k * .55 + k * k * .45)];
    const T = 1000, t0 = performance.now(); let last = 0;
    await new Promise(res => { const f = t => { const k = Math.min(1, (t - t0) / T), [x, y] = at(k); up.style.opacity = 1; up.style.transform = `translate(${x}px,${y}px) rotate(${35 - 55 * k}deg)`;
      if(t - last > 55){ last = t; const d = document.createElement("i"); d.className = "puff"; d.style.left = x + 26 + "px"; d.style.top = y + 40 + "px"; F.append(d); d.animate([{opacity: .75, scale: 1}, {opacity: 0, scale: 1.8}], {duration: 1100, fill: "forwards"}).onfinish = () => d.remove() }
      k < 1 && !left ? requestAnimationFrame(f) : res() }; requestAnimationFrame(f); setTimeout(res, T + 400) });
    up.style.opacity = 0;
  } else F.classList.add("gone");
  F.classList.add("pass-on"); await wait(2300); leave();
}
show();
})();
