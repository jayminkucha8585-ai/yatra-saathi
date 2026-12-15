// ---------- Speed: smoother scrolling and lighter work for the phone ----------
// 1) the weather scene stops moving while you scroll or when the app is in the background, so glass cards don't have to re-blur it every frame
// 2) no live glass blur on low-memory phones or with Data Saver on
// 3) long lists only draw the cards that are on screen
// 4) every picture loads lazily and decodes off the main thread
(() => {
if(window.YSSpeed) return; window.YSSpeed = 1;
const root = document.documentElement;
const nav = navigator, mem = nav.deviceMemory || 8, cores = nav.hardwareConcurrency || 8;
const lite = mem <= 3 || cores <= 4 || !!(nav.connection && nav.connection.saveData);
if(lite) root.classList.add("ys-lite");

const css = document.createElement("style");
css.textContent = `
/* low-memory phones: solid frosted colour instead of live blur */
html.ys-lite .card,html.ys-lite .glass,html.ys-lite .wg,html.ys-lite #v-home .tiles,html.ys-lite .pc,html.ys-lite .gem-card,html.ys-lite .search,html.ys-lite .offer,html.ys-lite .sec,html.ys-lite .pill,html.ys-lite select,html.ys-lite input,html.ys-lite textarea,html.ys-lite .seg,html.ys-lite .sheet>div{
 -webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgba(255,255,255,.86)!important}
html.ys-lite.ys-dark .card,html.ys-lite.ys-dark .glass,html.ys-lite.ys-dark .wg,html.ys-lite.ys-dark #v-home .tiles,html.ys-lite.ys-dark .pc,html.ys-lite.ys-dark .gem-card,html.ys-lite.ys-dark .search,html.ys-lite.ys-dark .offer,html.ys-lite.ys-dark .sec,html.ys-lite.ys-dark .pill,html.ys-lite.ys-dark select,html.ys-lite.ys-dark input,html.ys-lite.ys-dark textarea,html.ys-lite.ys-dark .seg,html.ys-lite.ys-dark .sheet>div{background:rgba(24,34,40,.9)!important}
html.ys-lite .card::before,html.ys-lite .glass::before,html.ys-lite .wg::before{display:none!important}
/* weather scene holds still while scrolling, and when the app is in the background */
html.ys-scroll #ysScene *,html.ys-off #ysScene *,html.ys-lite #ysScene *{animation-play-state:paused!important}
/* long lists: skip drawing cards that are off screen */
#placeList>.card,#stayList>.card,#nbList>.card,#rdList>.card,.xcard,.pc,.gem-card{content-visibility:auto;contain-intrinsic-size:auto 120px}
img{content-visibility:auto}`;
document.head.appendChild(css);

// pause scene while scrolling (resumes 180 ms after you stop)
let t = 0;
addEventListener("scroll", () => {
  if(!root.classList.contains("ys-scroll")) root.classList.add("ys-scroll");
  clearTimeout(t); t = setTimeout(() => root.classList.remove("ys-scroll"), 180);
}, {passive: true});
// pause scene when the app is hidden or Home isn't showing
const idle = () => {
  root.classList.toggle("ys-off", document.hidden);
};
document.addEventListener("visibilitychange", idle);
idle();

// pictures: lazy + async decode for every <img> the app adds
const fix = img => { if(!img.hasAttribute("loading")) img.loading = "lazy"; if(!img.hasAttribute("decoding")) img.decoding = "async" };
document.querySelectorAll("img").forEach(fix);
new MutationObserver(ms => { for(const m of ms) for(const n of m.addedNodes){
  if(n.nodeType !== 1) continue; if(n.tagName === "IMG") fix(n); else if(n.querySelectorAll) n.querySelectorAll("img").forEach(fix) } })
  .observe(document.body, {childList: true, subtree: true});
})();
