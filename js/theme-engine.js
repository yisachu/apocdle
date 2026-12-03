/* ApocDle theme engine.
   - DEFAULT_THEME : every adjustable value with its default
   - js/theme.js   : your saved overrides (written by editor.html)
   - buildHome()   : creates the home page markup
   - applyTheme()  : turns a theme object into CSS variables, titles and item positions
   Both index.html and editor.html use these, so the editor preview is the real page. */

const DEFAULT_THEME = {
  /* Backgrounds are found automatically in `folder`: <prefix>1, <prefix>2, <prefix>3 ... (bg1.png, bg2.jpg ...), up to the first number that is missing.
     One is shown per page load, in order. `images` is optional: list file names there to use exactly those instead. */
  background: { folder: "assets/backgrounds", prefix: "bg", extensions: "png,jpg,jpeg,webp", images: [], blur: 9, dim: 0 },
  layout:     { columns: 8, cell: 54, gutter: 16, offsetX: 0, offsetY: 40, blockGap: 14, bottomSpace: 300 },
  /* tear* = worn, pixelated top and bottom edge: depth (px), pixel size (px), how much is chipped (0-1), chip length, pattern */
  panel:      { color: "#1c1c1e", opacity: 0, padding: 8,
                extendTop: 0, extendBottom: 0, extendLeft: 0, extendRight: 0,
                tear: 6, tearWear: 0.55, tearRun: 3, tearSeed: 7 },
  grid:       { borderColor: "#ffffff", borderOpacity: 0.22, borderWidth: 2, padding: 2,
                tintColor: "#000000", tintOpacity: 0.3,
                stripeColor: "#ffffff", stripeOpacity: 0.05, stripeAngle: 135, stripeWidth: 2, stripeGap: 4,
                markerOpacity: 0.35, markerSize: 16, markerThickness: 2.4 },
  bar:        { show: true, minus: true, height: 30, color: "#ffffff", opacity: 0.14,
                textColor: "#ffffff", fontSize: 17, fontWeight: 700, paddingX: 8 },
  item:       { borderColor: "#ffffff", borderOpacity: 0.5, borderWidth: 2, radius: 0, inset: 0,
                baseColor: "#1a1a1c", baseOpacity: 0,
                gradientColor: "#ffffff", gradientBottom: 0.22, gradientTop: 0, gradientEnd: 100, gradientAngle: 0, hoverBoost: 0.14,
                logoPadding: 8 },
  /* the gun picture inside each menu button (each button can override the size with placement.<button>.scale, blank = use this one): <folder>/<button>.png (e.g. assets/menu/daily.png) */
  buttons:    { folder: "assets/menu", fit: "cover", padding: 6, scale: 100, offsetX: 0, offsetY: 6, opacity: 1 },
  /* the small name in the top right corner of each menu button */
  tag:        { show: true, fontSize: 11, fontWeight: 700, color: "#ffffff", opacity: 0.95, letterSpacing: 0.3,
                top: 4, right: 5, uppercase: false, shadowOpacity: 0.9 },
  titles:     { top: "ApocDle", bottom: "Game Modes" },
  /* the small mode name under the logo on the Classic / Silhouette / Sound pages */
  modeTitle:  { fontSize: 20, fontWeight: 700, letterSpacing: 4, color: "#ffffff", opacity: 0.85, uppercase: true, top: -14, bottom: 14 },
  /* picture shown on the home page when both inventories are minimised (blank = none) */
  easter:     { image: "assets/easter.png", width: 260, offsetY: 0, opacity: 1 },
  credits:    { title: "Credits",
                lines: ["All 3D models, icons, and intellectual property from Apocalypse Rising 2 belong entirely to Dualpoint Interactive. This is a fan-made project.", "All icons, silhouette, and gun details sourced from the Apocalypse Rising 2 Wiki.", "All background images created and provided by bludisnotgod on discord."],
                fontSize: 10, titleSize: 10, color: "#ffffff", opacity: 0.5, bottom: 14, lineGap: 3 },
  placement:  { topRows: 3, bottomRows: 8,
                logo:       { col: 2, row: 1, w: 6, h: 2 },
                daily:      { col: 2, row: 1, w: 2, h: 2, label: "Daily",      image: "", scale: 133, offsetX: "", offsetY: "" },
                classic:    { col: 6, row: 1, w: 2, h: 2, label: "Classic",    image: "", scale: 133, offsetX: "", offsetY: "" },
                silhouette: { col: 2, row: 4, w: 6, h: 2, label: "Silhouette", image: "", scale: 107, offsetX: "", offsetY: 2 },
                sound:      { col: 2, row: 7, w: 6, h: 2, label: "Sound",      image: "", scale: "", offsetX: "", offsetY: "" } }
};

/* which grid each item lives in */
const THEME_ITEMS = [["logo", "top"], ["daily", "bottom"], ["classic", "bottom"], ["silhouette", "bottom"], ["sound", "bottom"]];

function mergeTheme(base, over){
  const out = base ? JSON.parse(JSON.stringify(base)) : {};   // deep copy, so editing never touches the defaults
  if(!over || typeof over !== "object") return out;
  for(const k of Object.keys(over)){
    const b = out[k], o = over[k];
    if(o && typeof o === "object" && !Array.isArray(o) && b && typeof b === "object") out[k] = mergeTheme(b, o);
    else out[k] = typeof o === "string" ? o.replace(/`/g, "").trim() : o;   // pasted code sometimes wraps values in `backticks`
  }
  return out;
}
const cloneTheme = t => JSON.parse(JSON.stringify(t));
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

function rgba(hex, a){
  let h = String(hex || "#000000").replace("#", "");
  if(h.length === 3) h = h.split("").map(c => c + c).join("");
  const n = parseInt(h, 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.round(clampN(+a, 0, 1) * 1000) / 1000})`;
}
/* Worn panel edge, like the in-game inventory: not a cut-out but a soft, grainy fade at the top and bottom of the panel.
   Two tiny alpha masks (one per edge) are drawn on a canvas, one pixel per column: most columns fade in over a few pixels,
   and a share (`tearWear`) of them are frayed further, in runs of up to `tearRun` columns. `tear` is the fade depth in px. */
function tearRand(seed){ let a = (Math.round(seed) * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function edgeStrip(P, width, seedShift, flip){
  const D = Math.max(1, Math.round(+P.tear)), n = Math.max(8, Math.round(width)), rnd = tearRand((+P.tearSeed || 1) + seedShift);
  const wear = clampN(+P.tearWear, 0, 1), runMax = Math.max(1, Math.round(+P.tearRun || 1));
  const raw = new Array(n); let left = 0, v = 0;
  for(let i = 0; i < n; i++){ if(left <= 0){ left = 1 + Math.floor(rnd() * runMax); v = rnd() < wear ? Math.pow(rnd(), 1.4) : 0; } raw[i] = v; left--; }
  const c = document.createElement("canvas"); c.width = n; c.height = D;
  const ctx = c.getContext("2d"), img = ctx.createImageData(n, D);
  for(let x = 0; x < n; x++){
    const f = (raw[Math.max(0, x - 1)] + 2 * raw[x] + raw[Math.min(n - 1, x + 1)]) / 4;      // light smoothing so fibres aren't single spikes
    const cut = D * (0.2 + 0.8 * f);                                                         // row where the panel becomes solid
    for(let y = 0; y < D; y++){
      let a = clampN(y - cut + 1.5, 0, 1);
      if(a > 0 && a < 1) a = clampN(a + (rnd() - 0.5) * 0.3, 0, 1);                          // grain on the soft part
      a = Math.round(a * 4) / 4;                                                             // quantised: reads as pixels, not a blur
      const o = ((flip ? D - 1 - y : y) * n + x) * 4;   // flip: the bottom edge fades the other way up
 img.data[o] = img.data[o + 1] = img.data[o + 2] = 0; img.data[o + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}
/* the CSS mask for the panel layer: soft top edge, solid middle, soft bottom edge ("none" when the depth is 0) */
function panelMask(P, width){
  if(!(+P.tear >= 1) || typeof document === "undefined") return "none";
  const D = Math.max(1, Math.round(+P.tear)), top = edgeStrip(P, width, 0, false), bot = edgeStrip(P, width, 101, true);
  return `url(${top}) top left / 100% ${D}px no-repeat, url(${bot}) bottom left / 100% ${D}px no-repeat, ` +
         `linear-gradient(#000,#000) 0 ${D}px / 100% calc(100% - ${2 * D}px) no-repeat`;
}
/* keep the mask the same width as the real panel (it changes with the window size); skipped when nothing changed */
function updateEdge(site, t){
  const inv = site.querySelector(".inv"); if(!inv) return;
  site._edgeTheme = t;
  const run = () => {
    const P = site._edgeTheme.panel, w = Math.round(inv.getBoundingClientRect().width + (+P.extendLeft || 0) + (+P.extendRight || 0));
    const key = [w, P.tear, P.tearWear, P.tearRun, P.tearSeed].join("|");
    if(site._edgeKey === key) return;
    site._edgeKey = key; site.style.setProperty("--panel-mask", panelMask(P, w));
  };
  run();
  if(!site._edgeRO && typeof ResizeObserver !== "undefined"){ site._edgeRO = new ResizeObserver(run); site._edgeRO.observe(inv); }
}

/* '+' markers: drawn as SVG in slot units, on the corners between slots only (none on the outer edge).
   They are drawn under the buttons and stay visible through them. */
function crossesSVG(id, cols, rows, items, G){
  const half = G.markerSize / 200, f = n => Math.round(n * 1000) / 1000;
  let d = "";
  for(let i = 1; i < cols; i++) for(let j = 1; j < rows; j++)
    d += `M${i} ${f(j - half)}V${f(j + half)}M${f(i - half)} ${j}H${f(i + half)}`;
  return `<svg class="xs" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none" aria-hidden="true">` +
    `<path d="${d}" stroke="#fff" stroke-opacity="${clampN(+G.markerOpacity, 0, 1)}" stroke-width="${f(G.markerThickness / 100)}" fill="none"/></svg>`;
}

function themeVars(t){
  const L = t.layout, M = t.modeTitle, E = t.easter, P = t.panel, G = t.grid, B = t.bar, I = t.item, PL = t.placement, Bt = t.buttons, Tg = t.tag, C = t.credits, px = v => v + "px";
  const grad = (b, tp) => `linear-gradient(${I.gradientAngle}deg, ${rgba(I.gradientColor, b)} 0%, ${rgba(I.gradientColor, tp)} ${I.gradientEnd}%)`;
  return {
    "--cols": L.columns, "--cell-max": px(L.cell), "--gutter": px(L.gutter), "--off-x": px(L.offsetX),
    "--top-offset": px(L.offsetY), "--block-gap": px(L.blockGap), "--end-space": px(L.bottomSpace),
    "--panel-bg": rgba(P.color, P.opacity), "--panel-pad": px(P.padding),
    "--pn-t": px(P.extendTop), "--pn-b": px(P.extendBottom), "--pn-l": px(P.extendLeft), "--pn-r": px(P.extendRight),
    "--grid-bw": px(G.borderWidth), "--grid-border": rgba(G.borderColor, G.borderOpacity),
    "--grid-pad": px(G.padding), "--grid-tint": rgba(G.tintColor, G.tintOpacity),
    "--stripes": `repeating-linear-gradient(${G.stripeAngle}deg, ${rgba(G.stripeColor, G.stripeOpacity)} 0 ${G.stripeWidth}px, transparent ${G.stripeWidth}px ${+G.stripeWidth + +G.stripeGap}px)`,
    "--bar-h": px(B.height), "--bar-bg": rgba(B.color, B.opacity), "--bar-fg": B.textColor,
    "--bar-fs": px(B.fontSize), "--bar-fw": B.fontWeight, "--bar-px": px(B.paddingX),
    "--item-bw": px(I.borderWidth), "--item-border": rgba(I.borderColor, I.borderOpacity),
    "--item-radius": px(I.radius), "--item-inset": px(I.inset), "--item-base": rgba(I.baseColor, I.baseOpacity),
    "--grad": grad(I.gradientBottom, I.gradientTop),
    "--grad-hover": grad(Math.min(1, +I.gradientBottom + +I.hoverBoost), Math.min(1, +I.gradientTop + +I.hoverBoost / 4)),
    "--logo-pad": px(I.logoPadding),
    "--btn-pad": px(Bt.padding), "--btn-fit": Bt.fit === "cover" ? "cover" : "contain", "--btn-scale": (+Bt.scale || 100) / 100,
    "--btn-x": px(Bt.offsetX), "--btn-y": px(Bt.offsetY), "--btn-op": Bt.opacity,
    "--tag-fs": px(Tg.fontSize), "--tag-fw": Tg.fontWeight, "--tag-fg": rgba(Tg.color, Tg.opacity), "--tag-ls": px(Tg.letterSpacing),
    "--tag-top": px(Tg.top), "--tag-right": px(Tg.right), "--tag-tt": Tg.uppercase ? "uppercase" : "none", "--tag-shadow": Tg.shadowOpacity,
    "--cr-fs": px(C.fontSize), "--cr-ts": px(C.titleSize), "--cr-fg": C.color, "--cr-op": C.opacity, "--cr-bottom": px(C.bottom), "--cr-gap": px(C.lineGap),
    "--mt-fs": px(M.fontSize), "--mt-fw": M.fontWeight, "--mt-ls": px(M.letterSpacing), "--mt-fg": M.color, "--mt-op": M.opacity,
    "--mt-tt": M.uppercase ? "uppercase" : "none", "--mt-top": px(M.top), "--mt-bottom": px(M.bottom),
    "--egg-w": px(E.width), "--egg-y": px(E.offsetY), "--egg-op": E.opacity,
    "--top-rows": PL.topRows, "--bottom-rows": PL.bottomRows,
    "--bg-blur": px(t.background.blur), "--bg-dim": t.background.dim
  };
}

/* Create the home page markup inside `site`. opts.edit adds resize handles (used by the editor). */
function buildHome(site, opts = {}){
  const handle = opts.edit ? '<i class="handle"></i>' : "";
  site.classList.add("site");
  site.classList.toggle("edit", !!opts.edit);
  site.innerHTML = `
    <div class="bg"></div><div class="bg-dim"></div>
    <main class="inv">
      <section class="block">
        <div class="bar"><span class="t-top"></span><button class="min" type="button" aria-label="Collapse" aria-expanded="true">&ndash;</button></div>
        <section class="grid g-top" aria-label="ApocDle">
          <div class="item logo-item" data-key="logo">
            <img src="assets/logo.png" alt="ApocDle" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
            <span class="logo" hidden><span class="a">APOC</span><span class="d">DLE</span></span>${handle}
          </div>
        </section>
      </section>
      <section class="block">
        <div class="bar"><span class="t-bottom"></span><button class="min" type="button" aria-label="Collapse" aria-expanded="true">&ndash;</button></div>
        <nav class="grid g-bottom" aria-label="Game modes">
          <a class="item" data-key="daily" href="classic.html?daily"><img class="btn-img" alt="" hidden><span class="tag"></span>${handle}</a>
          <a class="item" data-key="classic" href="classic.html"><img class="btn-img" alt="" hidden><span class="tag"></span>${handle}</a>
          <a class="item" data-key="silhouette" href="silhouette.html"><img class="btn-img" alt="" hidden><span class="tag"></span>${handle}</a>
          <a class="item" data-key="sound" href="sound.html"><img class="btn-img" alt="" hidden><span class="tag"></span>${handle}</a>
        </nav>
      </section>
      <div class="easter"><img alt="" hidden></div>
      <footer class="credits"><h2></h2><div class="lines"></div></footer>
    </main>`;
  /* the minus sign on each title bar folds its inventory grid away (and the plus sign opens it again) */
  if(!opts.edit) site.querySelectorAll(".block").forEach(block => {
    const btn = block.querySelector(".bar .min");
    btn.addEventListener("click", () => {
      const shut = block.classList.toggle("collapsed");
      btn.innerHTML = shut ? "+" : "&ndash;";
      btn.setAttribute("aria-expanded", String(!shut)); btn.setAttribute("aria-label", shut ? "Expand" : "Collapse");
      site.classList.toggle("egg", [...site.querySelectorAll(".block")].every(b => b.classList.contains("collapsed")));   // both minimised: easter egg
    });
  });
  return site;
}

/* Apply a theme object to a site element made by buildHome */
/* Theme variables + background only (used by pages that have their own markup, e.g. classic.html) */
/* Backgrounds: t.background.images is cycled through, one per page load (the position is remembered in localStorage).
   The editor always shows t.background.image so the preview doesn't jump around. */
let _bgPick = null;
function bgUrl(t, name){
  name = String(name || "").trim();
  if(!name) return "";
  if(name.includes("/") || /^(https?:|data:)/.test(name)) return name;                     // already a path
  const f = String(t.background.folder || "").trim().replace(/\/+$/, "");
  return f ? `${f}/${name}` : name;
}
/* find bg1, bg2, ... in the backgrounds folder (a site can't list a folder, so each number is tried in turn; stops at the first gap) */
const _bgFound = {};
function discoverBackgrounds(t){
  const B = t.background, prefix = String(B.prefix || "bg").trim(), exts = String(B.extensions || "png").split(",").map(x => x.trim().replace(/^\./, "")).filter(Boolean);
  const key = [B.folder, prefix, exts.join()].join("|");
  if(_bgFound[key]) return _bgFound[key];
  const probe = url => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = url; });
  return _bgFound[key] = (async () => {
    const out = [];
    for(let n = 1; n <= 60; n++){
      const urls = exts.map(e => bgUrl(t, `${prefix}${n}.${e}`)), hit = (await Promise.all(urls.map(probe))).indexOf(true);
      if(hit < 0) break;
      out.push(urls[hit]);
    }
    try{ localStorage.setItem("apocdle.bg.found", JSON.stringify({ key, list: out })); }catch(e){}
    return out;
  })();
}
/* paint the background: the next picture in the list on every page load (position kept in localStorage); the editor always shows the first */
function setBackground(site, t){
  const bg = site.querySelector(".bg"); if(!bg) return;
  const edit = site.classList.contains("edit");
  const paint = list => {
    if(!list.length) return;
    if(_bgPick === null){
      if(edit) _bgPick = 0;
      else try{ _bgPick = parseInt(localStorage.getItem("apocdle.bg"), 10) || 0; localStorage.setItem("apocdle.bg", String(_bgPick + 1)); }
      catch(e){ _bgPick = Math.floor(Math.random() * list.length); }
    }
    bg.style.backgroundImage = `url("${String(list[_bgPick % list.length]).replace(/"/g, "%22")}"), linear-gradient(160deg,#55665d,#1b2220 70%)`;
  };
  bg.style.backgroundImage = "linear-gradient(160deg,#55665d,#1b2220 70%)";
  const listed = (t.background.images || []).map(x => String(x).trim()).filter(Boolean);
  if(listed.length){ paint(listed.map(x => bgUrl(t, x))); return; }
  /* use the remembered list at once (no flash), and look again in the background so new files are picked up next time */
  let cached = null;
  try{ const c = JSON.parse(localStorage.getItem("apocdle.bg.found") || "null"); if(c && c.list && c.list.length) cached = c.list; }catch(e){}
  if(cached && !edit) paint(cached);
  discoverBackgrounds(t).then(list => { if(!(cached && !edit)) paint(list); });
}
function applyThemeVars(site, t){
  const vars = themeVars(t);
  for(const k in vars) site.style.setProperty(k, vars[k]);
  setBackground(site, t);
  updateEdge(site, t);
}

/* picture for a menu button: placement.<key>.image, or <buttons.folder>/<key>.png when that is blank */
function buttonSrc(t, key){
  const f = String((t.placement[key] || {}).image || "").trim();
  if(f.includes("/") || /^(https?:|data:)/.test(f)) return f;
  const dir = String(t.buttons.folder || "").trim().replace(/\/+$/, "");
  return (dir ? dir + "/" : "") + (f || key + ".png");
}

function applyTheme(site, t){
  applyThemeVars(site, t);

  site.querySelector(".t-top").textContent = t.titles.top;
  site.querySelector(".t-bottom").textContent = t.titles.bottom;
  const cr = t.credits || {}, crEl = site.querySelector(".credits");
  crEl.querySelector("h2").textContent = cr.title || "";
  crEl.querySelector(".lines").replaceChildren(...(cr.lines || []).map(l => Object.assign(document.createElement("p"), { textContent: l })));
  crEl.hidden = !(cr.title || (cr.lines || []).length);
  site.classList.toggle("no-bars", !t.bar.show);
  site.classList.toggle("no-minus", !t.bar.minus);

  const cols = Math.max(1, Math.round(t.layout.columns)), pl = t.placement;
  const placed = { top: [], bottom: [] };
  THEME_ITEMS.forEach(([key, grid]) => {
    const el = site.querySelector(`[data-key="${key}"]`), p = pl[key];
    const rows = Math.max(1, Math.round(grid === "top" ? pl.topRows : pl.bottomRows));
    const w = clampN(Math.round(p.w), 1, cols), h = clampN(Math.round(p.h), 1, rows);
    const col = clampN(Math.round(p.col), 1, cols - w + 1), row = clampN(Math.round(p.row), 1, rows - h + 1);
    el.style.gridColumn = `${col} / span ${w}`;
    el.style.gridRow = `${row} / span ${h}`;
    placed[grid].push({ x: col - 1, y: row - 1, w, h });
    if(p.label !== undefined){ const l = el.querySelector(".tag"); if(l) l.textContent = p.label; }
    const pic = el.querySelector(".btn-img");
    if(pic){
      /* per-button overrides (blank = use the shared "buttons" value) */
      const ov = (v, name, f) => { if(v !== "" && v != null && isFinite(+v)) pic.style.setProperty(name, f(+v)); else pic.style.removeProperty(name); };
      ov(+p.scale > 0 ? p.scale : "", "--btn-scale", v => v / 100); ov(p.offsetX, "--btn-x", v => v + "px"); ov(p.offsetY, "--btn-y", v => v + "px");
      const src = buttonSrc(t, key);
      if(pic.dataset.src !== src){            // only reload when the file name changes
        pic.dataset.src = src; pic.hidden = true;
        pic.onload = () => { pic.hidden = false; }; pic.onerror = () => { pic.hidden = true; };
        pic.src = src;
      }
    }
  });
  site.classList.toggle("no-tag", !t.tag.show);
  const egg = site.querySelector(".easter img"), eggSrc = String(t.easter.image || "").trim();
  if(egg && egg.dataset.src !== eggSrc){
    egg.dataset.src = eggSrc; egg.hidden = true;
    if(eggSrc){ egg.onload = () => { egg.hidden = false; }; egg.onerror = () => { egg.hidden = true; }; egg.src = eggSrc; } else egg.removeAttribute("src");
  }
  [["top", ".g-top", pl.topRows], ["bottom", ".g-bottom", pl.bottomRows]].forEach(([k, sel, r]) => {
    const g = site.querySelector(sel), old = g.querySelector(":scope > .xs");
    if(old) old.remove();
    g.insertAdjacentHTML("afterbegin", crossesSVG("xm-" + k, cols, Math.max(1, Math.round(r)), placed[k], t.grid));
  });
}

/* The text of js/theme.js for a theme */
/* keep only the settings that exist in DEFAULT_THEME (drops settings from older versions) */
function pruneTheme(t){
  const out = {};
  for(const g of Object.keys(DEFAULT_THEME)){
    const d = DEFAULT_THEME[g], src = t[g] || {};
    out[g] = {};
    for(const k of Object.keys(d)){
      const dv = d[k], sv = src[k] !== undefined ? src[k] : dv;
      if(dv && typeof dv === "object" && !Array.isArray(dv)){
        out[g][k] = {};
        for(const kk of Object.keys(dv)) out[g][k][kk] = (sv && sv[kk] !== undefined) ? sv[kk] : dv[kk];
      } else out[g][k] = sv;
    }
  }
  return out;
}
function themeToFile(t){
  const full = pruneTheme(mergeTheme(DEFAULT_THEME, t)), groups = Object.keys(full), lines = [];
  groups.forEach((g, gi) => {
    const o = full[g], ks = Object.keys(o);
    lines.push(`  ${JSON.stringify(g)}: {`);
    ks.forEach((k, i) => lines.push(`    ${JSON.stringify(k)}: ${JSON.stringify(o[k])}${i < ks.length - 1 ? "," : ""}`));
    lines.push(`  }${gi < groups.length - 1 ? "," : ""}`);
  });
  return `/* ApocDle theme. Replace js/theme.js with this whole file, or paste it into the chat. Made with editor.html. */\nconst THEME = {\n${lines.join("\n")}\n};\n`;
}
function parseThemeText(text){
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if(a < 0 || b < a) throw new Error("No theme found in that text.");
  return JSON.parse(text.slice(a, b + 1));
}
