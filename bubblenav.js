// ---------- Bottom menu animation: the chosen tab rises into a floating circle and the glass bar curves down under it ----------
(() => {
const nav = document.querySelector("nav"), row = nav && nav.querySelector("div");
if(!nav || !row || nav.classList.contains("bn")) return;
nav.classList.add("bn");
nav.insertAdjacentHTML("afterbegin", `<div class="bn-bg"></div><svg class="bn-rim" aria-hidden="true"><path/></svg><div class="bn-ball" aria-hidden="true"></div>`);
const bg = nav.querySelector(".bn-bg"), rim = nav.querySelector(".bn-rim"), rimP = rim.querySelector("path"), ball = nav.querySelector(".bn-ball");
const css = document.createElement("style");
css.textContent = `
html:root body nav.bn.bn{background:transparent!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;overflow:visible!important;padding-top:10px!important}
nav.bn>div{position:relative;z-index:2}
nav.bn .bn-bg,html.ys-scene nav.bn .bn-bg{position:absolute;inset:0;z-index:0;background:transparent!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);pointer-events:none}
nav.bn .bn-rim{position:absolute;inset:0;width:100%;height:100%;z-index:1;overflow:visible;pointer-events:none;}
nav.bn .bn-rim path{fill:none;stroke:rgba(255,255,255,.85);stroke-width:1.5}@media(prefers-color-scheme:dark){nav.bn .bn-rim path{stroke:rgba(255,255,255,.35)}}
nav.bn button,nav.bn button[aria-current=page]{background:none!important;box-shadow:none!important}
nav.bn button svg{transition:opacity .2s,transform .35s cubic-bezier(.3,1.4,.5,1)}
nav.bn button[aria-current=page] svg{opacity:0;transform:translateY(-14px) scale(.6)}
nav.bn button[aria-current=page]{color:var(--tta,var(--sea,#0F5E63))!important;font-weight:700}
nav.bn .bn-ball{position:absolute;z-index:3;left:0;top:0;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;display:grid;place-items:center;pointer-events:none;color:#fff;
 background:linear-gradient(150deg,color-mix(in srgb,var(--tta,var(--sea,#0F5E63)) 78%,#fff),var(--tta,var(--sea,#0F5E63)));border:1.5px solid rgba(255,255,255,.55);
 box-shadow:inset 0 2px 2px rgba(255,255,255,.4),0 8px 18px rgba(15,94,99,.32);will-change:transform;transition:opacity .25s}
nav.bn .bn-ball svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .3s cubic-bezier(.3,1.5,.5,1),opacity .15s}
nav.bn .bn-ball.swap svg{transform:scale(.4);opacity:0}
@media (prefers-reduced-motion:reduce){nav.bn button svg,nav.bn .bn-ball svg{transition:none}}
#v-home .tiles i{background:linear-gradient(150deg,rgba(255,255,255,.7),rgba(255,255,255,.3))!important;border:1px solid rgba(255,255,255,.7)!important;box-shadow:inset 0 1px 1px rgba(255,255,255,.7),0 4px 10px rgba(29,36,51,.09)!important}
#v-home .tiles i::before{left:8px!important;right:8px!important;height:34%!important;background:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,0))!important}
@media(prefers-color-scheme:dark){#v-home .tiles i{background:linear-gradient(150deg,rgba(255,255,255,.12),rgba(255,255,255,.04))!important;border-color:rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 4px 10px rgba(0,0,0,.25)!important}#v-home .tiles i::before{background:linear-gradient(rgba(255,255,255,.14),rgba(255,255,255,0))!important}}`;
document.head.appendChild(css);

const R = 26, HW = 38, DEPTH = 26, BALL = 20;   // corner radius, half-width of the dip, dip depth, circle radius
let W = 0, H = 0, x = -1, depth = 0, raf = 0, from = null, to = null, t0 = 0, cur = null;
const corner = (d) => d >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - d) * (R - d)));
const dip = (px) => { const u = (px - x) / HW; return Math.abs(u) >= 1 ? 0 : depth * Math.pow(Math.cos(u * Math.PI / 2), 2) };
function shape(){
  const top = [], bot = [], step = 3;
  for(let px = 0; px <= W; px += step) top.push([px, Math.max(corner(Math.min(px, W - px)), dip(px))]);
  if(top[top.length - 1][0] !== W) top.push([W, R]);
  for(let i = top.length - 1; i >= 0; i--){ const px = top[i][0]; bot.push([px, H - corner(Math.min(px, W - px))]) }
  const f = n => Math.round(n * 10) / 10;
  return "M" + top.concat(bot).map(p => f(p[0]) + "," + f(p[1])).join("L") + "Z";
}
function draw(){
  const d = shape();
  bg.style.clipPath = `path("${d}")`; bg.style.webkitClipPath = `path("${d}")`; rimP.setAttribute("d", d);
  ball.style.transform = `translate(${x}px,${depth - BALL - 8}px)`;
  ball.style.opacity = depth > 4 ? 1 : 0;
}
const ease = t => 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 0.5) ;   // quick start with a soft settle
function tick(now){
  const t = Math.min(1, (now - t0) / 480), e = ease(t);
  x = from.x + (to.x - from.x) * e;
  // the circle lifts a little in the middle of the trip, like in the reference
  depth = from.d + (to.d - from.d) * e - (from.d && to.d ? Math.sin(t * Math.PI) * 8 : 0);
  draw();
  raf = t < 1 ? requestAnimationFrame(tick) : 0;
}
const centre = b => { const a = b.getBoundingClientRect(), n = nav.getBoundingClientRect(); return a.left - n.left + a.width / 2 };
function measure(){ const n = nav.getBoundingClientRect(); W = n.width; H = n.height; rim.setAttribute("viewBox", `0 0 ${W} ${H}`) }
function go(animate){
  const b = row.querySelector("button[aria-current=page]");
  measure();
  const target = {x: b ? centre(b) : (x < 0 ? W / 2 : x), d: b ? DEPTH : 0};
  if(b !== cur){
    const icon = b && b.querySelector("svg");
    if(icon){ ball.classList.add("swap"); setTimeout(() => { ball.innerHTML = icon.outerHTML; ball.classList.remove("swap") }, cur ? 140 : 0) }
    cur = b;
  }
  if(!animate || x < 0 || matchMedia("(prefers-reduced-motion: reduce)").matches){ cancelAnimationFrame(raf); raf = 0; x = target.x; depth = target.d; draw(); return }
  from = {x, d: depth}; to = target; t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
new MutationObserver(() => go(true)).observe(row, {attributes: true, subtree: true, attributeFilter: ["aria-current"]});
if(window.ResizeObserver) new ResizeObserver(() => { if(!raf) go(false) }).observe(nav); else addEventListener("resize", () => go(false));
go(false);
})();
