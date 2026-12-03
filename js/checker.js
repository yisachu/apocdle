/* Temporary asset checker: one row per weapon, with every asset and its details. */
const tbody = $("tbody");
const counts = { icon: [0,0], sil: [0,0], snd: [0,0], sup: [0,0,0] };   // [found, missing, (n/a)]
const missing = [];                                                     // lines for the copy button
let finished = 0;

const expected = urls => decodeURIComponent(urls[0].split("/").pop());
const rows = [];

DB.forEach(w => {
  const tr = document.createElement("tr");
  tr.dataset.search = [w.name, w.slot, w.type, w.cls.join(" "), w.ammo, w.fire.join(" "), w.att.join(" ")].join(" ").toLowerCase();
  tr.innerHTML =
    `<td class="c-icon">…</td>` +
    `<td class="c-info"><b>${esc(w.name)}</b>` +
      `<div><span>${esc(w.slot)}</span> · <span>${esc(w.type)}</span></div>` +
      `<div>Class: <span>${esc(w.cls.map(titleCase).join(", ") || "None")}</span></div>` +
      `<div>Ammo: <span>${esc(w.ammo)}</span></div>` +
      `<div>Capacity: <span>${esc(w.cap.join(", "))}</span></div>` +
      `<div>Fire: <span>${esc(w.fire.join(", ") || "None")}</span></div>` +
      `<div>Attachments: <span>${esc(w.att.join(", ") || "None")}</span></div>` +
      `<div>Size: <span>${w.w}x${w.h}</span></div></td>` +
    `<td class="c-sil">…</td><td class="c-snd">…</td><td class="c-sup">…</td>`;
  tbody.appendChild(tr);
  rows.push(tr);
  checkRow(w, tr);
});

function status(cell, cls, text){
  const d = document.createElement("div"); d.className = "st " + cls; d.textContent = text; cell.appendChild(d);
}

async function checkRow(w, tr){
  const iconU = iconUrls(w.name), silU = silUrls(w.name), sndU = soundUrls(w.name), supU = soundSupUrls(w.name);
  const [icon, sil, snd, sup] = await Promise.all([firstImage(iconU), firstImage(silU), firstAudio(sndU), firstAudio(supU)]);
  let anyMissing = false;

  // icon
  let c = tr.querySelector(".c-icon"); c.textContent = "";
  if(icon){
    const i = new Image(); i.className = "thumb"; i.src = icon; c.appendChild(i);
    status(c, "ok", "✓ " + decodeURIComponent(icon.split("/").pop())); counts.icon[0]++;
  } else {
    status(c, "miss", "✗ missing"); status(c, "miss", expected(iconU)); counts.icon[1]++; anyMissing = true;
    missing.push(`${w.name}: icon  (${expected(iconU)})`);
  }

  // silhouette (raw file + black preview)
  c = tr.querySelector(".c-sil"); c.textContent = "";
  if(CFG.silhouetteExclude.includes(w.name)){
    status(c, "na", "n/a (excluded from Silhouette mode)");
  } else if(sil){
    const wrap = document.createElement("div"); wrap.className = "thumbs";
    const a = new Image(); a.className = "thumb big"; a.src = sil;
    const b = new Image(); b.className = "thumb big black"; b.src = sil;
    wrap.append(a, b); c.appendChild(wrap);
    status(c, "ok", "✓ " + decodeURIComponent(sil.split("/").pop())); counts.sil[0]++;
  } else {
    status(c, "miss", "✗ missing"); status(c, "miss", expected(silU)); counts.sil[1]++; anyMissing = true;
    missing.push(`${w.name}: silhouette  (${expected(silU)})`);
  }

  // unsuppressed sound
  c = tr.querySelector(".c-snd"); c.textContent = "";
  if(!snd && !hasUnsupSound(w.name)){
    status(c, "na", "n/a (built-in suppressor: suppressed sound only)");
  } else if(snd){
    const a = document.createElement("audio"); a.controls = true; a.preload = "none"; a.src = snd; c.appendChild(a);
    status(c, "ok", "✓ " + decodeURIComponent(snd.split("/").pop())); counts.snd[0]++;
  } else {
    status(c, "miss", "✗ missing"); status(c, "miss", expected(sndU)); counts.snd[1]++; anyMissing = true;
    missing.push(`${w.name}: sound  (${expected(sndU)})`);
  }

  // suppressed sound: only required for weapons that can take a suppressor
  c = tr.querySelector(".c-sup"); c.textContent = "";
  const canSup = hasSupSound(w.name);
  if(sup){
    const a = document.createElement("audio"); a.controls = true; a.preload = "none"; a.src = sup; c.appendChild(a);
    status(c, "ok", "✓ " + decodeURIComponent(sup.split("/").pop())); counts.sup[0]++;
  } else if(canSup){
    status(c, "miss", "✗ missing"); status(c, "miss", expected(supU)); counts.sup[1]++; anyMissing = true;
    missing.push(`${w.name}: suppressed sound  (${expected(supU)})`);
  } else {
    status(c, "na", CFG.soundNoSuppressed.includes(w.name) ? "n/a (suppressed sound skipped)" : "n/a (no suppressor attachment)"); counts.sup[2]++;
  }

  const sg = soundGroupOf(w.name);
  if(sg){
    [tr.querySelector(".c-snd"), tr.querySelector(".c-sup")].forEach(cell =>
      status(cell, "na", "shared sound group: " + sg.names.join(", ")));
  }

  tr.classList.toggle("hasmiss", anyMissing);
  tr.dataset.missing = anyMissing ? "1" : "";
  if(++finished === DB.length) done();
}

function renderSummary(){
  const box = (label, c, na) =>
    `<div class="sumbox"><span>${label}</span><b>${c[0]} found${c[1] ? `<i class="m">${c[1]} missing</i>` : ""}</b>${na ? `<span>${c[2]} n/a</span>` : ""}</div>`;
  $("summary").innerHTML =
    `<div class="sumbox"><span>Weapons</span><b>${DB.length}</b></div>` +
    box("Icons", counts.icon) + box("Silhouettes", counts.sil) +
    box("Sounds (unsuppressed)", counts.snd) + box("Sounds (suppressed)", counts.sup, true);
}
renderSummary();

function done(){
  renderSummary();
  $("status").textContent = missing.length ? `Done. ${missing.length} missing file${missing.length === 1 ? "" : "s"}.` : "Done. Nothing missing!";
  $("copyMissing").disabled = missing.length === 0;
  applyFilter();
}

function applyFilter(){
  const q = $("q").value.trim().toLowerCase(), only = $("onlyMissing").checked;
  rows.forEach(tr => { tr.hidden = (q && !tr.dataset.search.includes(q)) || (only && !tr.dataset.missing); });
}
$("q").addEventListener("input", applyFilter);
$("onlyMissing").addEventListener("change", applyFilter);
$("copyMissing").addEventListener("click", async () => {
  const text = missing.join("\n");
  try{ await navigator.clipboard.writeText(text); $("status").textContent = "Copied missing list to clipboard."; }
  catch(e){ window.prompt("Copy the missing list:", text); }
});
