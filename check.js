// ---------- Real or fake?: check a booking website against the official addresses before paying ----------
(() => {
const {$, $$, esc, toast} = YS;
const CHECKED = "23 December 2026"; // the day every address below was checked. Change it when you check them again
// t: what people call it, n: who runs it, d: official addresses (the first is shown), f: what it is for, by: who named this address,
// k: words that show a link or message is about this place, g: in Gujarat, only: the owner says bookings happen only there, nl: the owner asks sites not to link to it, wide: a common word that others may use too
const SITES = [
  {g: 1, only: 1, t: "Somnath temple", n: "Shree Somnath Trust", d: ["somnath.org"], f: "Guest houses, puja, prasad and donations", by: "Ministry of Home Affairs", k: /som+a?na+th/},
  {g: 1, t: "Dwarkadhish temple, Dwarka", n: "Dwarkadhish Devasthan Samiti", d: ["dwarkadhish.org"], f: "Temple information and donations", by: "Government of India, Utsav portal", k: /dwar[ai]?ka|jagat? ?mandir/},
  {g: 1, t: "Ambaji temple", n: "Shri Arasuri Ambaji Mata Devasthan Trust", d: ["ambajitemple.in"], f: "Prasad and donations", by: "The temple trust", k: /amba ?ji/},
  {g: 1, t: "Ranchhodraiji temple, Dakor", n: "Shri Ranchhodraiji Maharaj Mandir Trust", d: ["ranchhodraiji.org"], f: "Temple information", by: "Government of India, Utsav portal", k: /dakor|ran?ch?hod/},
  {g: 1, t: "Hanumanji temple, Salangpur", n: "Shri Kashtabhanjandev Hanumanji Temple", d: ["salangpurhanumanji.org"], f: "Temple information", by: "Gujarat Tourism", k: /sa[lr]angpur|kashta?bhanjan/},
  {g: 1, nl: 1, t: "Statue of Unity", n: "the Statue of Unity authority", d: ["soutickets.in"], f: "Entry and viewing gallery tickets", by: "Gujarat Tourism", k: /statue ?of ?unity|sou ?ticket|unity ?tour|kevadi?ya|ekta ?nagar/},
  {g: 1, t: "Rann Utsav", n: "Gujarat Tourism", d: ["rannutsav.net"], f: "Tent city packages and booking", by: "Gujarat Tourism", k: /rann? ?(utsav|of|resort|tent)|white ?(rann|desert)|dhordo/},
  {g: 1, only: 1, t: "Gir lion safari", n: "Gujarat Forest Department", d: ["girlion.gujarat.gov.in"], f: "Safari permits for Gir, Devalia, Girnar and Velavadar", by: "Gujarat Forest Department", k: /gir ?(lion|safari|jungle|national|forest)|sasan ?gir|gir ?sasan|devali?ya|sinh ?sadan/},
  {g: 1, t: "Gujarat Tourism and Toran hotels", n: "Tourism Corporation of Gujarat", d: ["gujarattourism.com"], f: "State tourism hotels and information", by: "Gujarat Tourism", k: /gujarat ?tour|toran ?(hotel|hill|beach|resort)/},
  {g: 1, t: "Girnar, Pavagadh and Ambaji ropeways", n: "Udan Khatola (Usha Breco)", d: ["udankhatola.com"], f: "Ropeway tickets", by: "The ropeway company", k: /udan ?khatola|rope ?way|girnar|pavagadh/},
  {g: 1, t: "Gujarat state buses (GSRTC)", n: "Gujarat State Road Transport Corporation", d: ["gsrtc.in", "gsrtc.org"], f: "Bus tickets and passes", by: "GSRTC", k: /gsrtc/},
  {g: 1, t: "Akshardham, Gandhinagar", n: "Swaminarayan Akshardham", d: ["akshardham.com"], f: "Visiting times and tickets", by: "Akshardham", k: /akshardham/},
  {g: 1, t: "Gujarat pilgrimage board", n: "Gujarat Pavitra Yatradham Vikas Board", d: ["yatradham.gujarat.gov.in"], f: "State government help for pilgrims", by: "GSRTC", k: /pavitra ?yatradham/, wide: 1},
  {t: "Train tickets and tours (IRCTC)", n: "Indian Railways", d: ["irctc.co.in", "irctc.com", "irctctourism.com"], f: "Train tickets and tour packages", by: "Indian Railways", k: /irctc/},
  {only: 1, t: "Kedarnath helicopter", n: "IRCTC HeliYatra", d: ["heliyatra.irctc.co.in"], f: "Helicopter tickets", by: "Ministry of Home Affairs", k: /heli ?yatra|kedarnath.{0,40}heli|heli.{0,40}kedarnath/},
  {t: "Char Dham yatra", n: "Uttarakhand Tourism", d: ["registrationandtouristcare.uk.gov.in"], f: "Yatra registration", by: "Uttarakhand Tourism", k: /char? ?dham|kedarnath|badrinath|gangotri|yamunotri/},
  {only: 1, t: "Tirupati Balaji", n: "Tirumala Tirupati Devasthanams (TTD)", d: ["ttdevasthanams.ap.gov.in"], f: "Darshan, seva and rooms", by: "TTD", k: /tirupat|tirumala|^ttd|ttdev/},
  {only: 1, t: "Vaishno Devi", n: "Shri Mata Vaishno Devi Shrine Board", d: ["maavaishnodevi.org"], f: "All yatra bookings", by: "The Shrine Board", k: /vaishno/},
  {only: 1, t: "Golden Temple sarai, Amritsar", n: "SGPC", d: ["sgpcsarai.com"], f: "Sarai rooms", by: "SGPC", k: /sgpc|golden ?temple|saragarhi|harmandir|darbar ?sahib/},
  {only: 1, t: "Shirdi Sai Baba", n: "Shree Saibaba Sansthan Trust", d: ["sai.org.in"], f: "Darshan, aarti and rooms", by: "The Sansthan", k: /shirdi|sai ?(baba|ashram|sansthan)/},
  {only: 1, t: "Jagannath temple, Puri", n: "Shree Jagannath Temple Administration", d: ["shreejagannatha.in", "stayatpurijagannatha.in"], f: "Bhakta Nivas rooms", by: "The temple administration", k: /jagan+ath|nee?l[ae]dri|nila(chal|dri)|srimandir/},
  {t: "Kashi Vishwanath, Varanasi", n: "Shri Kashi Vishwanath Temple Trust", d: ["shrikashivishwanath.org"], f: "Aarti and puja booking", by: "The temple trust", k: /kashi ?vish|vish[wv]anath/},
  {t: "Ram Mandir, Ayodhya", n: "Shri Ram Janmbhoomi Teerth Kshetra", d: ["srjbtkshetra.org"], f: "Free darshan and aarti passes, and donations", by: "The trust", k: /ayodhya|ram ?(mandir|temple|janma?bhoomi|lalla)|srjbt/},
  {only: 1, t: "Srisailam temple", n: "Srisailam Devasthanam", d: ["srisailadevasthanam.org"], f: "Rooms, darshan and seva", by: "The temple board", k: /sri ?saila?m?/},
  {only: 1, t: "ISKCON Mayapur", n: "ISKCON Mayapur", d: ["visitmayapur.com"], f: "Rooms", by: "ISKCON Mayapur", k: /mayapur/}
];
// things cheats sell that do not exist, in the words of the people who run the place
const NOT_SOLD = [
  {t: "VIP darshan at Somnath", s: "The trust says there is no such thing. Everyone gets the same darshan.", by: "Shree Somnath Trust", p: /som+a?na+th/, q: /\bvip\b|special (entry|darshan)/},
  {t: "VIP darshan at Dwarka through an app, website or agent", s: "The temple trust has not approved anyone to sell it.", by: "Dwarkadhish temple, July 2025", p: /dwar[ai]?ka/, q: /\bvip\b|priority/},
  {t: "Urgent (tatkal) Gir safari permits", s: "The official site has no urgent booking. It warns about fake websites that charge more for a confirmed permit.", by: "Gir safari official site, December 2026", p: /\bgir\b|sasan|devali?ya/, q: /tatkal|urgent/},
  {t: "Online rooms at Sinh Sadan, Sasan Gir", s: "This government guest house has no online booking.", by: "Forest officials, November 2025", p: /sinh ?sadan/, q: /./},
  {t: "Paid live darshan or aarti of Ambaji", s: "The trust says it has no live darshan now, and has gone to the police.", by: "Ambaji temple trust, December 2026", p: /amba ?ji/, q: /live (darshan|aarti)/},
  {t: "Darshan or aarti passes for Ram Mandir, Ayodhya", s: "The trust gives these passes free. It does not charge any fee.", by: "Ram Mandir trust's own website, December 2026", p: /ayodhya|ram ?(mandir|temple|lalla)/, q: /\bvip\b|(darshan|aarti|entry) ?(ticket|pass|booking)/},
  {t: "Darshan tickets for Jagannath temple, Puri", s: "The temple does not charge for darshan.", by: "Temple administration, September 2025", p: /jagan+ath|\bpuri\b/, q: /(paid|vip) darshan|darshan (ticket|pass|booking)/}
];
const KNOWN = {"makemytrip.com": "MakeMyTrip", "goibibo.com": "Goibibo", "booking.com": "Booking.com", "agoda.com": "Agoda", "airbnb.co.in": "Airbnb", "airbnb.com": "Airbnb", "oyorooms.com": "OYO", "redbus.in": "redBus", "redbus.com": "redBus",
  "abhibus.com": "AbhiBus", "cleartrip.com": "Cleartrip", "ixigo.com": "ixigo", "easemytrip.com": "EaseMyTrip", "yatra.com": "Yatra", "trivago.in": "trivago", "expedia.co.in": "Expedia", "expedia.com": "Expedia", "hostelworld.com": "Hostelworld",
  "zostel.com": "Zostel", "treebo.com": "Treebo", "fabhotels.com": "FabHotels", "tripadvisor.in": "Tripadvisor", "tripadvisor.com": "Tripadvisor", "olacabs.com": "Ola", "uber.com": "Uber", "goindigo.in": "IndiGo", "airindia.com": "Air India"};
const list = s => s.split(" ");
const KINDS = [
  [list("bit.ly tinyurl.com t.co cutt.ly rb.gy is.gd shorturl.at tiny.cc rebrand.ly goo.gl g.co s.id"), "This short link hides the real address.", "Ask the sender for the full address, then check that one."],
  [list("wa.me whatsapp.com t.me telegram.me telegram.org facebook.com fb.com fb.me instagram.com youtube.com youtu.be x.com twitter.com linktr.ee"), "This is a chat or social media page, not an official website.", "Anyone can make one with any name and photo. Don't pay through it."],
  [list("forms.gle docs.google.com jotform.com typeform.com"), "This is an online form, not an official website.", "Anyone can make one in minutes. Don't pay or give your ID there."],
  [list("google.com google.co.in share.google bing.com duckduckgo.com"), "This is a search page, not the website itself.", "Open the result, copy its address and paste that here. The first results can be paid ads."],
  [list("sites.google.com blogspot.com wixsite.com weebly.com wordpress.com netlify.app vercel.app github.io pages.dev web.app firebaseapp.com business.site godaddysites.com myshopify.com webflow.io framer.website carrd.co notion.site lovable.app"), "This was made with a free website maker.", "Anyone can make one in minutes, with any name and photo. Don't pay there."]
];
const APP = location.origin + location.pathname.replace(/index(\.html)?$/, ""), MINE = "jayminkucha8585-ai.github.io";

// ===== The check. It runs on the phone: nothing that is pasted leaves it =====
const isIn = (h, d) => h === d || h.endsWith("." + d);
const PAIR = /^(co|org|net|com|gen|firm|ind|ac|edu|gov|nic|res)\.[a-z]{2}$/;
const baseOf = h => { const p = h.split("."); return p.slice(-(p.length > 2 && PAIR.test(p.slice(-2).join(".")) ? 3 : 2)).join(".") };
const word = h => baseOf(h).split(".")[0], nameOf = d => d.split(".")[0];
const LOOKS = {"а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "х": "x", "у": "y", "і": "i", "ѕ": "s", "ԁ": "d", "һ": "h", "ո": "n", "ο": "o", "α": "a", "ν": "v", "ı": "i", "ɡ": "g"}; // letters from other alphabets that look like English ones
const plain = s => s.replace(/[^\x00-\x7f]/g, c => LOOKS[c] || c).replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s");
const apart = (a, b) => { // how many letters differ (two swapped letters count as one)
  const m = [Array.from({length: b.length + 1}, (_, i) => i)];
  for(let i = 1; i <= a.length; i++){ m[i] = [i]; for(let j = 1; j <= b.length; j++){ m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if(i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1) } }
  return m[a.length][b.length] };
const TLD = /\.(com|in|org|net|co|info|biz|online|site|xyz|shop|store|live|app|dev|me|io|club|top|vip|link|website|space|fun|pro|travel|tours|tour|holiday|hotel|hotels|guide|life|world|today|click|icu|cyou|buzz|tech|digital|agency|services|support|help|center|page|asia|us|uk|eu|cc|tv|ws|pw|tk|ml|ga|cf|gq|ru|cn|ly|gl|gle|google|example|bharat)$/;
const lettersOf = host => plain(host).replace(/[^a-z]/g, "");
const placeIn = (host, text) => { const h = host ? lettersOf(host) : ""; return (h && SITES.find(s => s.k.test(h))) || (text && SITES.find(s => s.k.test(text))) || null };

function judge(raw, text){ // one link -> what we can say about it. lv: 0 official, 1 known company, 2 not on the list, 3 a trick
  let u; try{ u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : "http://" + raw) }catch(e){ return null }
  const h = u.hostname.replace(/\.$/, "").replace(/^www\./, ""); if(!h) return null;
  const typed = (raw.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[\/?#]/)[0].split("@").pop().split(":")[0] || "").toLowerCase().replace(/^www\./, "");
  const own = SITES.filter(s => s.d.some(d => isIn(h, d))).sort((a, b) => b.d[0].length - a.d[0].length)[0], r = {host: h, why: []};
  if(isIn(h, MINE)) return {...r, lv: 0, title: "This is Yatra Saathi", why: ["This app never asks you for money."]};
  if(own && !u.username) return {...r, lv: 0, site: own};
  if(/\.(gov|nic)\.in$/.test(h) && !u.username) return {...r, lv: 0, title: "Yes, this is a government website", why: ["Only government offices can get an address that ends in .gov.in or .nic.in."]};
  const site = r.site = placeIn(h, text), trick = why => { r.lv = 3; r.why.push(why) };
  if(u.username) trick("The words before the @ sign are there to fool you. The real address is the one shown above.");
  if(/^[\d.]+$/.test(h) || h.includes(":")) trick("The address is only numbers. Real booking websites have a name.");
  const known = Object.keys(KNOWN).find(d => isIn(h, d)); if(known && !r.lv) return {...r, lv: 1, name: KNOWN[known]};
  const kind = KINDS.slice().reverse().find(k => k[0].some(d => isIn(h, d))); if(kind && !r.lv) return {...r, lv: 2, why: [kind[1], kind[2]]};
  const w = plain(typed && /[^\x00-\x7f]/.test(typed) ? word(typed) : word(h));
  if(/(^|\.)xn--/.test(h)){ const like = SITES.find(s => s.d.some(d => nameOf(d).length > 5 && apart(w, nameOf(d)) <= 1)); if(like){ r.site = like; trick("It uses letters from another alphabet that only look like English ones.") } else r.why.push("It uses special letters, so we can't compare it.") }
  if(!/\.gov(\.[a-z]{2})?$/.test(h) && /(^|[.-])(gov|govt|nic)([.-]|$)|gov-?in\b/.test(h)) trick("It is made to look like a government address. Real ones end in .gov.in.");
  if(!r.lv){ const dash = "-" + h.replace(/\./g, "-") + "-";
    // near copies of a name: a trick where the owner says "only on our site", otherwise only a warning, because other businesses can have a similar name
    const near = (s, why) => { r.site = s; if(s.only) trick(why); else if(!r.why.includes(why)) r.why.push(why) };
    for(const s of SITES) for(const d of s.d){ if(r.lv || r.why.length) break; const o = nameOf(d);
      if(dash.includes("-" + d.replace(/\./g, "-") + "-")){ r.site = s; trick("It puts the official name first, but the address really belongs to someone else.") }
      else if(s.wide || o.length < 6) continue;
      else if(w === o) near(s, "The name is the same, but the ending is different from the official address.");
      else if(apart(w, o) <= (o.length > 8 ? 2 : 1)) near(s, "It is spelled almost like the official address, but not the same.") } }
  if(!r.lv){ r.lv = 2; const p = (u.pathname + u.search).toLowerCase(), inPath = SITES.find(s => s.d.some(d => p.includes(d))); if(inPath){ r.site = inPath; r.why.push("The official name is only in the last part of the link. The real address is the one shown above.") } }
  return r;
}
function check(input){ // a link, or a whole message with links, numbers or a place name in it
  const text = " " + String(input || "").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/\s+/g, " ") + " ", low = text.toLowerCase(), out = [];
  const seen = new Set();
  (text.match(/(?:[a-z][a-z0-9+.-]*:\/\/|www\.)[^\s<>"'()]+|[^\s<>"'():,\/]+\.[^\s<>"'(),]{2,}/gi) || []).forEach(m => {
    const raw = m.replace(/[.,;:!?'")\]]+$/, ""), url = /^([a-z][a-z0-9+.-]*:\/\/|www\.)/i.test(raw), name = raw.split(/[\/?#:]/)[0].toLowerCase();
    if(!url && (!TLD.test(name) || /^[^\/]+@/.test(raw))) return; // "now.Call" and e-mail addresses are not links
    const r = judge(raw, low); if(r && !seen.has(r.host)){ seen.add(r.host); out.push(r) } });
  const pay = /\b[\w.-]{2,}@[a-z]{2,}\b(?!\.)/i.test(text), phone = /(^|\D)(\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/.test(text), place = placeIn("", low);
  const sold = NOT_SOLD.find(x => x.p.test(low) && x.q.test(low)); if(sold && (pay || phone || !out.length || out.some(r => r.lv))) out.unshift({lv: 3, sold, site: place, why: []}); // no warning when the only link is the official one
  if((pay || phone) && !out.some(r => r.lv === 3)) out.push({lv: 2, title: pay ? "Careful. A UPI ID proves nothing" : "Careful. A phone number proves nothing", site: place, why: ["Don't pay a number or UPI ID that came in a message or an ad.", "Call the place on the number given on its official site."]});
  if(!out.length && place) out.push({lv: 0, ask: 1, site: place, why: []});
  return out.sort((a, b) => b.lv - a.lv).slice(0, 4);
}
YS.checkLink = check;

// ===== The page =====
const I = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, SH = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>';
const ICON = [SH + '<path d="M8.4 12l2.5 2.5 4.7-5"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/>', SH + '<path d="M12 8v4.6M12 15.8v.1"/>', SH + '<path d="M9.3 9.3l5.4 5.4M14.7 9.3l-5.4 5.4"/>'];
const LENS = '<circle cx="10.5" cy="10.5" r="7"/><path d="M20.5 20.5l-5-5M7.6 10.7l2.1 2.1 3.8-4.1"/>', OUT = '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', COPY = '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V5a1 1 0 0 1 1-1h10v1"/>';
$("main").insertAdjacentHTML("beforeend", `<section class="view" id="v-check"></section>`);
TITLES.check = "Real or fake?";
const tiles = $("#v-home .tiles");
if(tiles){ const b = `<button type="button" class="tile-ck" data-open="check"><i>${I(LENS)}</i><span><b>Real or fake?</b><small>Check a website before you pay</small></span><em aria-hidden="true">›</em></button>`, map = tiles.querySelector('[data-open="map"]');
  map ? map.insertAdjacentHTML("afterend", b) : tiles.insertAdjacentHTML("beforeend", b) }
const tier = $("#tier"); // a reminder where people look for rooms
if(tier) tier.insertAdjacentHTML("beforebegin", `<button type="button" class="ck-ban" data-open="check">${I(ICON[0])}<span><b>Booking a room online?</b><small>Check the website before you pay</small></span><em aria-hidden="true">›</em></button>`);
document.head.insertAdjacentHTML("beforeend", `<style>
#v-home .tiles .tile-ck{grid-column:1/-1;flex-direction:row;justify-content:flex-start;gap:12px;min-height:66px;margin:2px;padding:7px 14px 7px 9px;border-radius:20px;text-align:left;background:rgba(27,122,67,.13)!important;border:1.5px solid rgba(27,122,67,.38)!important}
#v-home .tiles .tile-ck i{width:48px!important;height:48px!important;flex:none;color:#fff!important;background:#1B7A43!important;border:0!important;box-shadow:none!important;filter:none!important}#v-home .tiles .tile-ck i::before{display:none}
#v-home .tiles .tile-ck span{flex:1;min-width:0}#v-home .tiles .tile-ck b{display:block;font-size:16px;font-weight:700;line-height:1.3}#v-home .tiles .tile-ck small{display:block;font-size:13px;line-height:1.35;opacity:.85}#v-home .tiles .tile-ck em{font-style:normal;font-size:24px;opacity:.6}
.ck-ban{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;margin:0 0 12px;padding:9px 14px;border-radius:16px;background:#0F5E63!important;color:#fff!important;border:0!important;box-shadow:none!important;text-align:left}
.ck-ban svg{width:28px;height:28px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ck-ban span{flex:1}.ck-ban b{display:block;font-size:16px;line-height:1.3}.ck-ban small{display:block;font-size:13.5px;font-weight:500;opacity:.92}.ck-ban em{font-style:normal;font-size:24px}
#v-check h2{margin:24px 2px 6px;font-size:19px}#v-check .lead{margin:2px 2px 12px;font-size:16px;line-height:1.5;text-wrap:pretty}
.ck-in textarea{width:100%;min-height:76px;font-size:17px;line-height:1.4;overflow-wrap:anywhere}.ck-in .row{margin:10px 0 0;flex-wrap:nowrap}.ck-in .pri{flex:2}.ck-in .sec{flex:1}
.ck-try{display:flex;align-items:center;flex-wrap:wrap;gap:4px 14px;margin:10px 2px 0;font-size:14px;color:var(--mute)}.ck-try button{min-height:40px;padding:0;background:none!important;border:0!important;box-shadow:none!important;color:var(--sea);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px}html.ys-dark .ck-try button{color:#7FC9C2}
.ck-res{margin:14px 0 0;border-radius:20px;overflow:hidden;background:var(--bg);border:2px solid var(--c);color:var(--ink);animation:ckin .28s ease-out}@keyframes ckin{from{opacity:0;transform:translateY(10px)}}@media(prefers-reduced-motion:reduce){.ck-res{animation:none}}
.ck-0{--c:#1B7A43}.ck-1{--c:#2F5D8C}.ck-2{--c:#935600}.ck-3{--c:#B3261E}
.ck-top{display:flex;align-items:center;gap:12px;padding:13px 16px;background:var(--c);color:#fff}.ck-top svg{width:38px;height:38px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.ck-top b{font:700 20px/1.3 "Baloo Bhai 2",sans-serif;text-wrap:balance}
.ck-body{padding:12px 16px 16px}.ck-host{margin:0 0 8px;font:700 18px/1.35 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}.ck-body p.l{margin:0 0 7px;font-size:16px;line-height:1.5}
.ck-off{display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:10px 12px;border-radius:14px;background:rgba(27,122,67,.12)}.ck-off span{flex:1;min-width:0}.ck-off small{display:block;font-size:13.5px;color:var(--mute)}.ck-off b{display:block;font-size:17px;overflow-wrap:anywhere}
.ck-go{flex:none;min-height:44px;padding:0 14px;border-radius:12px;background:#1B7A43!important;color:#fff!important;border:0!important;box-shadow:none!important;font-size:15px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:7px}.ck-go svg,.ck-row svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ck-body .sec{width:100%;margin-top:12px}
.ck-paid{border:2px solid #B3261E!important}.ck-paid h2{margin:0 0 6px!important}.ck-paid p{margin:0 0 10px;font-size:16px;line-height:1.5}.ck-paid .btn{width:100%}.ck-paid .ck-call{justify-content:center;background:#B3261E!important;color:#fff!important;font-size:18px;min-height:52px}
.ck-list details{border-bottom:1px solid var(--line)}.ck-list details:last-child{border:0}.ck-list summary{display:flex;align-items:center;min-height:54px;font-size:17px;font-weight:600;cursor:pointer;list-style:none}.ck-list summary::-webkit-details-marker{display:none}.ck-list summary::after{content:"";width:9px;height:9px;margin:0 6px 4px auto;border:solid var(--mute);border-width:0 2.5px 2.5px 0;transform:rotate(45deg);transition:transform .2s}.ck-list details[open] summary::after{transform:rotate(225deg);margin-bottom:-4px}
.ck-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}.ck-row>span{flex:1;min-width:0}.ck-row b{display:block;font-size:16px;font-weight:600;line-height:1.35}.ck-row i{display:block;font-style:normal;font-size:15.5px;color:var(--sea);font-weight:600;overflow-wrap:anywhere}.ck-row small{display:block;font-size:13.5px;line-height:1.45;color:var(--mute)}
.ck-row a,.ck-row button{flex:none;width:46px;height:46px;min-height:0;padding:0;border-radius:14px;display:grid;place-items:center;background:var(--soft)!important;color:var(--sea);border:0!important;box-shadow:none!important}
.ck-no{padding:12px 0;border-bottom:1px solid var(--line)}.ck-no:last-child{border:0;padding-bottom:0}.ck-no:first-child{padding-top:0}.ck-no b{display:flex;gap:8px;font-size:16px;line-height:1.35}.ck-no b::before{content:"✕";color:#B3261E;font-weight:800}html.ys-dark .ck-no b::before{color:#ff8a80}.ck-no p{margin:4px 0 0;font-size:15.5px;line-height:1.5}.ck-no small{font-size:13.5px;color:var(--mute)}
#v-check ul.how{margin:0;padding-left:20px;font-size:16px;line-height:1.5}#v-check ul.how li{margin:0 0 8px}#v-check ul.how li:last-child{margin:0}
</style>`);
const HEAD = ["Yes, this is the official site", "This is a known travel company", "Careful. Not on our official list", "Stop. This is not the official site"];
const N = s => `<span class="notranslate">${esc(s)}</span>`;
const goBtn = s => s.nl ? `<button type="button" class="ck-go" data-ckcopy="${esc(s.d[0])}">${I(COPY)}Copy</button>` : `<a class="ck-go" href="https://${s.d[0]}/" target="_blank" rel="noopener">${I(OUT)}Open</a>`;
const cardOf = (r, i) => { const s = r.site; let lines = r.why.map(x => esc(x)), title = r.title || HEAD[r.lv];
  if(r.sold){ title = "Stop. Nobody can sell this"; lines = [`<b>${esc(r.sold.t)}</b>`, esc(r.sold.s), `<small>Source: ${esc(r.sold.by)}</small>`] }
  else if(r.ask){ title = "Here is the official site"; lines = [esc(s.f) + "."] }
  else if(r.lv === 0 && s) lines = [`It belongs to ${N(s.n)}.`, esc(s.f) + ".", "Look at the address again on the payment page. It should not change."];
  else if(r.lv === 1) lines = [`This is the real address of ${N(r.name)}.`, "Rooms run by a temple trust are booked on the trust's own site, not here."];
  else if(r.host){
    if(r.lv === 3 && !s) title = "Stop. This looks like a trick";
    const hit = s && (lettersOf(r.host).match(s.k) || [])[0];
    if(r.lv === 2 && s && !r.why.length) lines.push(hit ? `It has “${N(hit)}” in its name, but it is not the official address of ${esc(s.t)}.` : `The message is about ${esc(s.t)}, but this is not the official address.`);
    if(s && s.only) lines.push(`${N(s.n)} takes bookings only on its own site.${r.lv === 2 ? " If this one offers the same, don't pay." : ""}`);
    else if(r.lv === 2 && !lines.some(x => /Don't pay/.test(x))) lines.push("This doesn't prove it is fake. Call the hotel first, and ask to pay when you arrive.");
    if(r.lv === 3) lines.push("Don't pay here, and don't type your card, UPI PIN or OTP.");
  }
  const off = s && !(r.lv === 0 && !r.ask) ? `<div class="ck-off"><span><small>Official site: ${esc(s.t)}</small><b class="notranslate">${esc(s.d[0])}</b></span>${goBtn(s)}</div>` : "";
  return `<div class="ck-res ck-${r.lv}"><div class="ck-top">${I(ICON[r.lv])}<b>${title}</b></div><div class="ck-body">${r.host ? `<p class="ck-host notranslate">${esc(r.host)}</p>` : ""}${lines.map(l => `<p class="l">${l}</p>`).join("")}${off}
    ${r.lv > 1 || r.lv === 0 && s ? `<button type="button" class="sec" data-ckshare="${i}">${r.lv > 1 ? "Warn family and friends" : "Send this to family"}</button>` : ""}</div></div>` };
const siteRow = s => `<div class="ck-row"><span><b>${esc(s.t)}</b><i class="notranslate">${esc(s.d[0])}</i><small>${esc(s.f)}</small><small>Named by: ${esc(s.by)}</small></span>${s.nl ? `<button type="button" data-ckcopy="${esc(s.d[0])}" aria-label="Copy the address">${I(COPY)}</button>` : `<a href="https://${s.d[0]}/" target="_blank" rel="noopener" aria-label="Open the official site">${I(OUT)}</a>`}</div>`;
let last = [];
const run = quiet => { const box = $("#ckT"), out = $("#ckOut"), v = box.value.trim();
  if(!v){ out.innerHTML = ""; last = []; return quiet || toast("Paste a website link first") }
  last = check(v);
  out.innerHTML = last.length ? last.map(cardOf).join("") : `<div class="card" style="margin:14px 0 0"><p style="margin:0">No website found here. Paste the full link, for example <b class="notranslate">somnath.org</b>, or type the name of a temple.</p></div>`;
  box.blur(); setTimeout(() => { const c = out.firstElementChild; if(!c) return; const b = c.getBoundingClientRect(), room = innerHeight - 118; // 118: the bottom bar
    const by = b.height > room - 12 || b.top < 12 ? b.top - 12 : Math.max(0, b.bottom - room); if(by) scrollBy({top: by, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}) }, 60) };
const copy = async t => { try{ await navigator.clipboard.writeText(t); toast("Address copied. Paste it in your browser.") }catch(e){ toast(t) } };
const shareText = r => { const s = r.site, end = "\n\nCheck any booking website in Yatra Saathi: " + APP;
  if(r.sold) return `⚠️ Be careful. ${r.sold.t}: ${r.sold.s} (${r.sold.by})` + end;
  if(r.lv === 0) return `✅ Official site for ${s.t}: ${s.d[0]}` + end;
  if(!r.host) return `⚠️ Don't pay a number or UPI ID that comes in a message.${s ? ` Official site for ${s.t}: ${s.d[0]}` : ""}` + end;
  return `⚠️ Be careful: ${r.host} is ${r.lv === 3 && s ? "not the official site" : "not on the official list"}.${s ? ` Official site for ${s.t}: ${s.d[0]}` : " Check before you pay."}` + end };
YS.renderers.check = () => { const el = $("#v-check"); if(el.dataset.ready) return; el.dataset.ready = 1;
  const li = g => SITES.filter(s => !!s.g === g).map(siteRow).join(""), nG = SITES.filter(s => s.g).length;
  el.innerHTML = `<p class="lead">Fake websites copy temples and hotels to take your money. Check the link here before you pay.</p>
    <div class="card ck-in"><textarea id="ckT" rows="2" maxlength="4000" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Paste a link or a whole message" aria-label="Paste a link or a whole message"></textarea>
      <div class="row"><button type="button" class="sec" id="ckP">Paste</button><button type="button" class="pri" id="ckGo">Check</button></div></div>
    <div class="ck-try"><span>Try:</span><button type="button" class="notranslate" data-cktry="somnath.org">somnath.org</button><button type="button" data-cktry="https://somnath.org.room-booking.example/pay">a copied name</button><button type="button" data-cktry="VIP darshan at Somnath, only ₹500. Pay now and skip the line!">a VIP offer</button></div>
    <div id="ckOut" role="status" aria-live="polite"></div>
    <h2>Official sites</h2><div class="card ck-list" style="padding:2px 16px"><details><summary>Gujarat (${nG})</summary>${li(true)}</details><details><summary>All India (${SITES.length - nG})</summary>${li(false)}</details></div>
    <p class="note">We checked these addresses on ${CHECKED}. They can change. If something looks wrong, call the place first.</p>
    <h2>Nobody can sell you these</h2><div class="card">${NOT_SOLD.map(x => `<div class="ck-no"><b>${esc(x.t)}</b><p>${esc(x.s)}</p><small>Source: ${esc(x.by)}</small></div>`).join("")}</div>
    <h2>How cheats fool people</h2><div class="card"><ul class="how"><li>They pay for ads, so a fake site can be the first search result.</li><li>They copy the real logo and photos, and send a receipt made with AI.</li><li>They ask you to pay a person's UPI ID or QR code.</li></ul></div>
    <div class="card ck-paid" style="margin-top:24px"><h2>Already paid a fake site?</h2><p>Call 1930 now. It is the national helpline for online fraud. Then tell your bank, and keep the link and the payment details.</p>
      <a class="btn ck-call" href="tel:1930">Call 1930</a><a class="btn sec" style="margin-top:10px" href="https://cybercrime.gov.in/" target="_blank" rel="noopener">Report online</a></div>`;
  const box = $("#ckT");
  $("#ckGo").onclick = () => run();
  $("#ckP").onclick = async () => { try{ const t = await navigator.clipboard.readText(); if(!t.trim()) return toast("Nothing is copied yet"); box.value = t.slice(0, 4000); run() }catch(e){ box.focus(); toast("Press and hold in the box, then choose Paste") } };
  box.addEventListener("paste", () => setTimeout(() => run(true), 30));
  box.addEventListener("input", () => { if(!box.value.trim()) run(true) });
  box.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); run() } });
  el.addEventListener("click", async e => {
    const t = e.target.closest("[data-cktry]"), c = e.target.closest("[data-ckcopy]"), s = e.target.closest("[data-ckshare]");
    if(t){ box.value = t.dataset.cktry; run() }
    if(c) copy(c.dataset.ckcopy);
    if(s){ const text = shareText(last[+s.dataset.ckshare]); try{ if(navigator.share) return await navigator.share({text}) }catch(x){ return } window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener") } });
};
YS.openCheck = text => { YS.show("check"); $("#ckT").value = text || ""; run(true) }; // for other pages: open with a link already filled in
})();
