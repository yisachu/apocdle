/* ApocDle - Classic mode */
const COLUMNS = ["Slot","Type","Class","Ammo","Capacity","Fire Mode","Attachments","Size"];
const KEY_DAILY = "apocdle.classic.daily", KEY_FREE = "apocdle.classic.free", KEY_STATS = "apocdle.classic.stats";

function compare(g, t){
  const cells = [];
  cells.push({ st: g.slot === t.slot ? "good" : "bad", text: g.slot });
  cells.push({ st: g.type === t.type ? "good" : "bad", text: g.type });
  cells.push({ st: sameSet(g.cls, t.cls) ? "good" : overlap(g.cls, t.cls) ? "part" : "bad", text: g.cls.map(titleCase).join(", ") });
  cells.push({ st: g.ammo === t.ammo ? "good" : "bad", text: g.ammo });

  // capacity: compare sets of magazine sizes (no higher/lower arrow)
  const capSt = sameSet(g.cap, t.cap) ? "good" : overlap(g.cap, t.cap) ? "part" : "bad";
  cells.push({ st: capSt, text: g.cap.join(", ") });

  cells.push({ st: sameSet(g.fire, t.fire) ? "good" : overlap(g.fire, t.fire) ? "part" : "bad", text: g.fire.join(", ") || "None" });
  cells.push({ st: sameSet(g.att, t.att) ? "good" : overlap(g.att, t.att) ? "part" : "bad", text: g.att.join(", ") || "None" });

  // size: exact WxH = match, same area but different shape = partial
  const sSt = (g.w === t.w && g.h === t.h) ? "good" : (g.area === t.area ? "part" : "bad");
  cells.push({ st: sSt, text: g.w + "x" + g.h });
  return cells;
}

let target, guesses, over, isDaily;

/* Daily #1 is CFG.dailyStart; the number goes up by one each calendar day (local time) */
function dailyNumber(){
  const [y, m, d] = CFG.dailyStart.split("-").map(Number), n = new Date();
  return Math.max(1, Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(y, m - 1, d)) / 864e5) + 1);
}
/* Wordle-style text: one row of squares per guess (the 8 categories), green = correct, yellow = partial, red = wrong */
function shareText(){
  const sq = { good: "\u{1F7E9}", part: "\u{1F7E8}", bad: "\u{1F7E5}" };
  const won = guesses[guesses.length - 1] === target.name;
  const rows = guesses.map(n => compare(DB.find(w => w.name === n), target).map(c => sq[c.st]).join(""));
  const head = `ApocDle Daily #${dailyNumber()} - ${won ? guesses.length + (guesses.length === 1 ? " guess" : " guesses") : "gave up after " + guesses.length}`;
  return [head, "", ...rows, "", new URL("index.html", location.href).href].join("\n");
}
async function copyText(text){
  try{ await navigator.clipboard.writeText(text); return true; }
  catch(e){
    const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select();
    let ok = false; try{ ok = document.execCommand("copy"); }catch(err){}
    ta.remove(); return ok;
  }
}

/* classic.html?daily = the daily weapon (the only daily mode); classic.html = infinite random weapons */
function loadGame(daily, fresh){
  isDaily = daily;
  if(daily){
    const saved = store.get(KEY_DAILY, null);
    if(saved && saved.date === todayKey()){
      target = DB.find(w => w.name === saved.target) || DB[hash("apocdle-" + todayKey()) % DB.length];
      guesses = saved.guesses; over = saved.over;
    } else {
      target = DB[hash("apocdle-" + todayKey()) % DB.length]; guesses = []; over = false;
    }
  } else {
    const saved = fresh ? null : store.get(KEY_FREE, null);
    const t = saved && !saved.over && DB.find(w => w.name === saved.target);
    if(t){ target = t; guesses = saved.guesses; over = false; }       // a refresh keeps the game in progress
    else { target = DB[Math.floor(Math.random() * DB.length)]; guesses = []; over = false; }
  }
  $("title").textContent = daily ? "DAILY #" + dailyNumber() : "CLASSIC";
  document.title = "ApocDle - " + (daily ? "Daily #" + dailyNumber() : "Classic");
  saveGame();
  render(false);
}
const saveGame = () => store.set(isDaily ? KEY_DAILY : KEY_FREE, { date: todayKey(), target: target.name, guesses, over });

/* the window under the logo: the weapon and its stats */
function resultCard(won, animate){
  const w = target, el = $("reveal");
  const label = won ? `Identified in ${guesses.length} ${guesses.length === 1 ? "guess" : "guesses"}` : "The weapon was";
  const stats = [["Slot", w.slot], ["Type", w.type], ["Class", w.cls.map(titleCase).join(", ") || "None"], ["Ammo", w.ammo],
    ["Capacity", w.cap.join(", ") || "None"], ["Fire Mode", w.fire.join(", ") || "None"],
    ["Attachments", w.att.join(", ") || "None"], ["Size", w.w + "x" + w.h]];
  el.className = "result" + (won ? "" : " lost");
  el.innerHTML = `<div class="cat">${esc(label)}</div>` +
    `<div class="gbox card"><div class="rbody"><div class="rpic"></div><div class="rinfo">` +
    `<h2>${esc(w.name)}</h2><div class="chips"><span>${esc(w.slot)}</span><span>${esc(w.type)}</span></div>` +
    `<dl class="rstats">${stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` +
    `<button class="rbtn" type="button" id="again">${isDaily ? "Share your results" : "Play again"}</button></div></div></div>`;
  const pic = el.querySelector(".rpic"), img = new Image(), urls = iconUrls(w.name); let n = 0;
  img.alt = w.name;
  img.onerror = () => { if(++n < urls.length) img.src = urls[n]; else { img.remove(); pic.classList.add("ph"); pic.textContent = w.name.charAt(0); } };
  img.src = urls[0]; pic.appendChild(img);
  $("again").addEventListener("click", async e => {
    if(!isDaily){ loadGame(false, true); return; }
    const b = e.currentTarget, ok = await copyText(shareText());
    b.textContent = ok ? "Copied to clipboard!" : "Couldn't copy";
    setTimeout(() => { b.textContent = "Share your results"; }, 1800);
  });
  el.hidden = false;
}

function render(animateLast){
  const rows = $("rows"); rows.innerHTML = "";
  [...guesses].reverse().forEach((name, ri) => {
    const g = DB.find(w => w.name === name);
    const row = document.createElement("div"); row.className = "row";
    const nameCell = gbox(g.name === target.name ? "good" : "bad");
    nameCell.classList.add("name"); nameCell.appendChild(weaponBar(g));
    row.appendChild(nameCell);
    compare(g, target).forEach((c, i) => {
      const d = gbox(c.st);
      const t = document.createElement("span"); t.className = "t"; t.textContent = c.text; d.appendChild(t);
      row.appendChild(d);
    });
    rows.appendChild(row);
  });
  $("headRow").hidden = guesses.length === 0;

  if(over){
    const won = guesses[guesses.length - 1] === target.name;
    resultCard(won, animateLast);
    setMsg(won ? "" : "Out of luck. Better scavenging next time.", won ? "win" : "lose");
  } else {
    $("reveal").hidden = true;
    setMsg(guesses.length ? `${guesses.length} guess${guesses.length === 1 ? "" : "es"} so far` : "");
  }
  $("guess").disabled = over; $("giveup").disabled = over;
}
function recordResult(won){
  if(!isDaily) return;
  const s = store.get(KEY_STATS, { played:0, won:0, streak:0, best:0 });
  s.played++;
  if(won){ s.won++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
  store.set(KEY_STATS, s);
}

function submitGuess(w){
  if(over) return;
  if(guesses.includes(w.name)){ setMsg("Already guessed that one.", "lose"); return; }
  guesses.push(w.name);
  if(w.name === target.name){ over = true; recordResult(true); }
  saveGame();
  render(true);
}
function giveUp(){
  if(over) return;
  over = true; recordResult(false); saveGame(); render(false);
}

setupGuessBox({
  input: $("guess"), list: $("list"), bar: weaponBar,
  exclude: () => guesses,
  onGuess: submitGuess,
  onUnknown: () => setMsg("Unknown weapon. Choose one from the list.", "lose")
});
$("giveup").addEventListener("click", giveUp);

$("headRow").innerHTML = ["Name", ...COLUMNS].map(c => `<div class="cat">${c}</div>`).join("");
loadGame(new URLSearchParams(location.search).has("daily"));
