// ---------- Old Google Maps links open the in-app Navigate map instead ----------
(() => {
const {$} = YS;
// any old Google Maps directions link (petrol pump popups) opens in-app directions instead
document.addEventListener("click", e => {
const a = e.target.closest('a[href*="google.com/maps/dir"]'); if(!a) return;
e.preventDefault();
const q = new URL(a.href).searchParams.get("destination").split(","), pop = a.closest(".leaflet-popup-content");
YS.nav(q[0], q[1], pop && pop.querySelector("b") ? pop.querySelector("b").textContent : "Petrol pump");
}, true);
// Trips page: swap the Google Maps buttons for in-app directions
const dl = $("#dirLinks");
new MutationObserver(() => {
if(!dl.querySelector('a[href*="google"]')) return;
dl.innerHTML = `<button class="pri" type="button" id="navGo">Directions in the app</button>`;
$("#navGo").onclick = () => { const p = PLACES.find(x => x.id === $("#routeTo").value) || PLACES[0]; YS.nav(p.lat, p.lng, p.n) };
}).observe(dl, {childList:true});
})();
