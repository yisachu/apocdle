/* Shared helpers used by every page */
const $ = id => document.getElementById(id);
const DB = parseDatabase(RAW);

const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const titleCase = s => s.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
const sameSet = (a,b) => a.length === b.length && a.every(x => b.includes(x));
const overlap = (a,b) => a.some(x => b.includes(x));
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function hash(str){
  let h = 2166136261;
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/* Today's date as YYYY-MM-DD in the daily reset time zone (CFG.dailyTimezone, New York), so the Daily changes
   at 12:00 am Eastern for everybody, wherever they are. */
function todayKey(){
  try{ return new Intl.DateTimeFormat("en-CA", { timeZone: CFG.dailyTimezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
  catch(e){ const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); }
}
function mulberry32(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function seededShuffle(arr, seed){
  const r = mulberry32(seed), a = [...arr];
  for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const randomSeed = () => Math.floor(Math.random() * 4294967296);

const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};

/* ---------- Asset file lookup ---------- */
function fileCandidates(name, dir, suffix, override){
  if(override) return [`${dir}/${encodeURIComponent(override)}`];
  const bad = /[\/\\:*?"<>|]/g;
  const bases = [
    name,
    name.replace(/\s+/g, "_"),
    name.replace(bad, ""),
    name.replace(bad, "").replace(/\s+/g, "_"),
    name.replace(bad, "_"),
    name.replace(bad, "_").replace(/\s+/g, "_"),
    name.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, ""),
    name.replace(/\s+/g, "")
  ];
  const all = [];
  bases.forEach(b => { all.push(b); all.push(b.toLowerCase()); });
  return [...new Set(all)].map(b => `${dir}/${encodeURIComponent(b)}${suffix}`);
}
const iconUrls    = n => fileCandidates(n, CFG.icons.dir,       CFG.icons.suffix,       CFG.overrides.icons[n]);
const silUrls     = n => fileCandidates(n, CFG.silhouettes.dir, CFG.silhouettes.suffix, CFG.overrides.silhouettes[n]);

/* Sound groups: weapons that share one sound file */
const soundGroupOf = n => CFG.soundGroups.find(g => g.names.includes(n)) || null;
const soundAnswers = n => { const g = soundGroupOf(n); return g ? g.names.filter(x => DB.some(w => w.name === x)) : [n]; };
const soundKey = n => { const g = soundGroupOf(n); return g ? g.names[0] : n; };   // same key = same sound
function soundFileUrls(n, suffix, override){
  if(override) return fileCandidates(n, CFG.sounds.dir, suffix, override);
  const g = soundGroupOf(n), bases = g ? g.files : [n];
  return [...new Set(bases.flatMap(b => fileCandidates(b, CFG.sounds.dir, suffix)))];
}
const soundUrls    = n => soundFileUrls(n, CFG.sounds.suffix,    CFG.overrides.sounds[n]);
const soundSupUrls = n => soundFileUrls(n, CFG.sounds.supSuffix, CFG.overrides.soundsSup[n]);

/* Which sound files a weapon is expected to have */
const _nk = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");          // "AS VAL", "as-val" and "AS Val" all match
const nameIn = (list, n) => list.some(x => _nk(x) === _nk(n));
const hasUnsupSound = n => !nameIn(CFG.soundSuppressedOnly, n);
const hasSupSound = n => soundAnswers(n).some(x => {
  if(nameIn(CFG.soundNoSuppressed, x)) return false;
  if(nameIn(CFG.soundSuppressedOnly, x)) return true;
  const w = DB.find(d => d.name === x);
  return !!w && w.att.includes("Suppressor");
});

const testImage = u => new Promise(res => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = u; });
const testAudio = u => new Promise(res => {
  const a = new Audio(); a.preload = "metadata";
  let done = false;
  const fin = v => { if(done) return; done = true; a.onloadedmetadata = a.onerror = null; res(v); };
  a.onloadedmetadata = () => fin(true);
  a.onerror = () => fin(false);
  setTimeout(() => fin(false), 8000);
  a.src = u;
});
const probeCache = new Map();
function firstFound(urls, tester){
  const key = urls[0] + "|" + tester.name;
  if(probeCache.has(key)) return probeCache.get(key);
  const p = (async () => { for(const u of urls){ if(await tester(u)) return u; } return null; })();
  probeCache.set(key, p);
  return p;
}
const firstImage = urls => firstFound(urls, testImage);
const firstAudio = urls => firstFound(urls, testAudio);

/* ---------- Weapon bar: icon + name (matches the in-game list entry) ---------- */
function itemBar(w, extraClass){
  const bar = document.createElement("div");
  bar.className = "item" + (extraClass ? " " + extraClass : "");
  const ico = document.createElement("div"); ico.className = "ico";
  const img = new Image(); img.alt = "";
  const urls = iconUrls(w.name); let n = 0;
  img.onerror = () => {
    if(++n < urls.length) img.src = urls[n];
    else { img.remove(); ico.classList.add("ph"); ico.textContent = w.name.charAt(0); }
  };
  img.src = urls[0];
  ico.appendChild(img);
  const nm = document.createElement("span"); nm.className = "nm"; nm.textContent = w.name;
  bar.append(ico, nm);
  return bar;
}

/* ---------- Autocomplete guess box ---------- */
/* opts: input, list, button, exclude(): names to hide, onGuess(weapon), onUnknown() */
function setupGuessBox(o){
  const POOL = o.pool || DB;
  let sel = -1, matches = [];
  const close = () => { o.list.classList.remove("open"); sel = -1; };
  const hl = () => [...o.list.children].forEach((c, i) => { c.classList.toggle("sel", i === sel); if(i === sel) c.scrollIntoView({ block: "nearest" }); });
  o.list.addEventListener("mousedown", e => e.preventDefault());   // using the scrollbar must not blur the input (which closes the list)
  const isOpen = () => o.list.classList.contains("open");
  function submit(raw){
    const w = POOL.find(x => norm(x.name) === norm(raw));
    if(!w){ o.onUnknown && o.onUnknown(); return; }
    o.input.value = ""; close();
    o.onGuess(w);
  }
  function build(){
    const q = norm(o.input.value);
    if(!q){ close(); return; }
    const ex = o.exclude ? o.exclude() : [];
    matches = POOL.filter(w => !ex.includes(w.name) && norm(w.name).includes(q))
      .sort((a,b) => (norm(a.name).startsWith(q) ? 0 : 1) - (norm(b.name).startsWith(q) ? 0 : 1) || a.name.localeCompare(b.name));
    o.list.innerHTML = ""; o.list.scrollTop = 0;
    matches.forEach(w => {
      const bar = (o.bar || itemBar)(w, "opt");
      bar.addEventListener("mousedown", e => { e.preventDefault(); submit(w.name); });
      o.list.appendChild(bar);
    });
    sel = matches.length ? 0 : -1; hl();
    o.list.classList.toggle("open", matches.length > 0);
  }
  const go = () => (isOpen() && sel >= 0) ? submit(matches[sel].name) : submit(o.input.value);
  o.input.addEventListener("input", build);
  o.input.addEventListener("keydown", e => {
    if(e.key === "ArrowDown"){ e.preventDefault(); if(matches.length){ sel = (sel + 1) % matches.length; hl(); } }
    else if(e.key === "ArrowUp"){ e.preventDefault(); if(matches.length){ sel = (sel - 1 + matches.length) % matches.length; hl(); } }
    else if(e.key === "Enter"){ e.preventDefault(); go(); }
    else if(e.key === "Escape") close();
  });
  o.input.addEventListener("blur", () => setTimeout(close, 120));
  if(o.button) o.button.addEventListener("click", go);
  return { close };
}

/* ---------- Header (logo + mode tabs) ---------- */
function logoHTML(){
  return `<img class="logo-img" src="assets/logo.png" alt="ApocDle" onerror="this.hidden=true;this.nextElementSibling.hidden=false">` +
         `<span class="logo" hidden><span class="a">APOC</span><span class="d">DLE</span></span>`;
}
function renderHeader(current){
  const tabs = [["classic","Classic"],["silhouette","Silhouette"],["sound","Sound"]];
  $("siteHeader").innerHTML =
    `<header class="top small"><a href="index.html" class="home-link" title="Home">${logoHTML()}</a></header>` +
    `<nav class="modes"><a href="index.html">Home</a>` +
    tabs.map(([k,l]) => `<a href="${k}.html"${k === current ? ' class="on"' : ""}>${l}</a>`).join("") + `</nav>`;
}

/* ---------- Small shared helpers for mode pages ---------- */
function setMsg(t, cls){ const m = $("msg"); m.textContent = t; m.className = "msg" + (cls ? " " + cls : ""); }

/* ---------- Silhouette start position ----------
   mask: Uint8Array (1 = gun pixel), W x H. wFrac/hFrac: the visible window as a fraction of the image at the starting zoom.
   Scans possible window centres and picks one (at random) where the share of gun pixels in the window is between
   fillMin and fillMax, so the first view has a fair mix of gun and empty space. Falls back to the closest match. */
function chooseFocal(mask, W, H, wFrac, hFrac, rng, fillMin, fillMax){
  const sat = new Uint32Array((W + 1) * (H + 1));
  for(let y = 1; y <= H; y++){
    let row = 0;
    for(let x = 1; x <= W; x++){ row += mask[(y - 1) * W + x - 1]; sat[y * (W + 1) + x] = sat[(y - 1) * (W + 1) + x] + row; }
  }
  const sum = (x0, y0, x1, y1) => {
    x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0));
    x1 = Math.min(W, Math.round(x1)); y1 = Math.min(H, Math.round(y1));
    if(x1 <= x0 || y1 <= y0) return 0;
    return sat[y1 * (W + 1) + x1] - sat[y0 * (W + 1) + x1] - sat[y1 * (W + 1) + x0] + sat[y0 * (W + 1) + x0];
  };
  const winW = wFrac * W, winH = hFrac * H, area = winW * winH, mid = (fillMin + fillMax) / 2;
  const range = f => f >= 1 ? [.5, .5] : [f / 2, 1 - f / 2];     // keep the window inside the image where it can fit
  const [xa, xb] = range(wFrac), [ya, yb] = range(hFrac);
  const N = 30, good = []; let best = null;
  for(let i = 0; i < N; i++) for(let j = 0; j < N; j++){
    const x = xa + (xb - xa) * (N > 1 ? i / (N - 1) : .5), y = ya + (yb - ya) * (N > 1 ? j / (N - 1) : .5);
    const fill = sum(x * W - winW / 2, y * H - winH / 2, x * W + winW / 2, y * H + winH / 2) / area;
    const c = { x, y, fill };
    if(fill >= fillMin && fill <= fillMax) good.push(c);
    if(fill > 0 && (!best || Math.abs(fill - mid) < Math.abs(best.fill - mid))) best = c;
  }
  if(good.length) return good[Math.floor(rng() * good.length)];
  return best || { x: .5, y: .5, fill: 0 };
}
