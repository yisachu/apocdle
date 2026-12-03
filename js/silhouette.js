/* ApocDle - Silhouette mode
   4 rounds, 4 guesses per round (see js/config.js). Round starts zoomed in on a small part of the gun's outline;
   every wrong guess zooms out further, and the final guess shows the whole silhouette. When the round ends the
   weapon is revealed in full colour. */
/* the crosses of the home-page grid, drawn behind the silhouette (10 x 4 slots, the stage is 5:2) */
$("silStage").insertAdjacentHTML("afterbegin", crossesSVG("xs-sil", 10, 4, [], THEME_FULL.grid));
/* the silhouette can't be picked up and dragged out of the page, or saved from a right-click */
["dragstart", "contextmenu", "selectstart"].forEach(ev => $("silStage").addEventListener(ev, e => e.preventDefault()));

const ROUNDS = CFG.silhouetteRounds, MAX = CFG.silhouetteMaxGuesses, ZOOM = CFG.silhouetteZoom;
const KEY_FREE = "apocdle.silhouette.free";   // infinite mode: the game in progress survives a refresh
const weapon = n => DB.find(w => w.name === n);

/* Weapons used in this mode (CFG.silhouetteExclude are left out, e.g. Rogue UZI looks the same as the UZI) */
const SIL_POOL = DB.filter(w => !CFG.silhouetteExclude.includes(w.name));

let state = null, imgUrl = null, focal = { x: .5, y: .5 }, err = "";
const R = () => state.rounds[state.cur];
const save = () => store.set(KEY_FREE, state);

/* Pick the next weapon (seeded order) that has a silhouette file and hasn't been used this game */
async function pickTarget(seed, used){
  for(const w of seededShuffle(SIL_POOL, seed)){
    if(used.includes(w.name)) continue;
    if(await firstImage(silUrls(w.name))) return w.name;
  }
  return null;
}

/* Silhouette is infinite: every game uses a fresh random seed. fresh=false resumes an unfinished game after a refresh. */
async function start(fresh){
  err = "";
  const saved = fresh ? null : store.get(KEY_FREE, null);
  state = (saved && saved.rounds && saved.cur < ROUNDS) ? saved : { seed: randomSeed(), rounds: [], cur: 0 };
  save();
  await loadRound();
}

async function loadRound(){
  err = ""; imgUrl = null;
  if(state.cur >= ROUNDS){ showResults(); return; }
  $("results").hidden = true; $("play").hidden = false;
  $("silImg").hidden = true; $("silErr").hidden = true;
  setMsg("Loading...");
  ["guess","giveup"].forEach(id => $(id).disabled = true);

  if(!R()){
    const name = await pickTarget(state.seed, state.rounds.map(r => r.name));
    if(!name){ err = "Not enough silhouette images found. Put them in assets/silhouettes/"; render(); return; }
    state.rounds[state.cur] = { name, guesses: [], done: false, won: false };
    save();
  }
  imgUrl = await firstImage(silUrls(R().name));
  if(!imgUrl){ err = "Couldn't load the silhouette for this round."; render(); return; }

  const img = $("silImg");
  img.style.transition = "none"; img.style.transform = "none";
  img.classList.remove("revealed");
  await new Promise(res => { img.onload = img.onerror = res; img.src = imgUrl; });
  img.hidden = false;
  focal = pickFocal(img, state.seed + state.cur * 101);
  img.style.transformOrigin = `${focal.x * 100}% ${focal.y * 100}%`;
  render();
  applyZoom(false);
}

/* Choose where to zoom in. The silhouette is scanned and the starting view is placed where it holds a fair mix of
   gun and empty space (CFG.silhouetteFill). If the browser blocks reading pixels (e.g. opened straight from disk)
   it falls back to a point along the middle of the image. */
function pickFocal(img, seed){
  const rng = mulberry32(seed), stage = $("silStage");
  try{
    const k = Math.min(1, 200 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data, mask = new Uint8Array(c.width * c.height);
    let any = false;
    for(let i = 0; i < mask.length; i++){ if(d[i * 4 + 3] > 128){ mask[i] = 1; any = true; } }
    if(any){
      const S = ZOOM[0];
      const wFrac = stage.clientWidth / (S * img.offsetWidth), hFrac = stage.clientHeight / (S * img.offsetHeight);
      return chooseFocal(mask, c.width, c.height, wFrac, hFrac, rng, CFG.silhouetteFill[0], CFG.silhouetteFill[1]);
    }
  }catch(e){}
  return { x: .3 + .4 * rng(), y: .5 };
}

/* Zoom level from the number of wrong guesses so far: 0 wrong = most zoomed in, final guess = full view */
function zoomLevel(){
  const r = R();
  if(!r) return 0;
  return r.done ? ZOOM.length - 1 : Math.min(r.guesses.length, ZOOM.length - 1);
}
function applyZoom(animate = true){
  const img = $("silImg"), stage = $("silStage");
  if(img.hidden || !imgUrl) return;
  const S = ZOOM[zoomLevel()];
  // geometry is measured without the transform: offset* values ignore it
  const P = { x: img.offsetLeft + focal.x * img.offsetWidth, y: img.offsetTop + focal.y * img.offsetHeight };
  const C = { x: stage.clientWidth / 2, y: stage.clientHeight / 2 };
  const w = ZOOM[0] > 1 ? (S - 1) / (ZOOM[0] - 1) : 0;   // slide the focus toward the centre as we zoom in
  img.style.transition = animate ? "" : "none";
  img.style.transform = `translate(${(C.x - P.x) * w}px, ${(C.y - P.y) * w}px) scale(${S})`;
  if(!animate){ void img.offsetWidth; img.style.transition = ""; }
}
window.addEventListener("resize", () => applyZoom(false));

function render(){
  $("pips").innerHTML = Array.from({ length: ROUNDS }, (_, i) => {
    const r = state.rounds[i];
    const cls = r && r.done ? (r.won ? "good" : "bad") : (i === state.cur ? "cur" : "");
    return `<div class="gbox ${cls}"><b>${i + 1}</b>${r && r.done ? `<small>${r.won ? "WIN" : "MISS"}</small>` : ""}</div>`;
  }).join("");

  const r = R();
  const wrong = $("wrong"); wrong.innerHTML = "";
  const reveal = $("reveal"); reveal.innerHTML = ""; reveal.hidden = true;
  $("next").hidden = true;
  if(!r || err){
    $("roundTag").textContent = `Round ${state.cur + 1} / ${ROUNDS}`;
    ["guess","giveup"].forEach(id => $(id).disabled = true);
    $("silErr").hidden = false; $("silErr").textContent = err;
    setMsg("", ""); return;
  }
  $("roundTag").textContent = `Round ${state.cur + 1} / ${ROUNDS}` + (r.done ? "" : ` · Guess ${r.guesses.length + 1} / ${MAX}`);
  $("silImg").classList.toggle("revealed", r.done);

  const misses = r.guesses.filter(n => n !== r.name);
  if(misses.length){
    const l = document.createElement("div"); l.className = "cat"; l.textContent = "Wrong guesses";
    wrong.appendChild(l);
    [...misses].reverse().forEach(n => { const b = gbox("bad"); b.classList.add("name"); b.appendChild(weaponBar(weapon(n))); wrong.appendChild(b); });
  }
  if(r.done){
    const label = document.createElement("div"); label.className = "cat";
    label.textContent = r.won ? `Identified in ${r.guesses.length} ${r.guesses.length === 1 ? "guess" : "guesses"}` : "The weapon was";
    const box = gbox(r.won ? "good" : "bad"); box.classList.add("name"); box.appendChild(weaponBar(weapon(r.name)));
    reveal.className = "result"; reveal.append(label, box);
    reveal.hidden = false;
    $("next").hidden = false;
    $("next").textContent = state.cur === ROUNDS - 1 ? "See Results" : "Next Round";
    setMsg(r.won ? "" : (r.guesses.length >= MAX ? "Out of guesses. Better scavenging next time." : "Out of luck. Better scavenging next time."), r.won ? "win" : "lose");
  } else {
    const left = MAX - r.guesses.length;
    setMsg(r.guesses.length
      ? (left === 1 ? "Final guess! The full silhouette is showing." : `${left} guesses left. The view zooms out with every wrong guess.`)
      : `You have ${MAX} guesses. The view zooms out with every wrong guess.`);
  }
  $("guess").disabled = r.done; $("giveup").disabled = r.done;
  applyZoom(true);
}

function submitGuess(w){
  const r = state && R();
  if(!r || r.done) return;
  if(r.guesses.includes(w.name)){ setMsg("Already guessed that one.", "lose"); return; }
  r.guesses.push(w.name);
  if(w.name === r.name){ r.done = true; r.won = true; }
  else if(r.guesses.length >= MAX){ r.done = true; r.won = false; }
  save(); render();
}
function giveUp(){
  const r = state && R();
  if(!r || r.done) return;
  r.done = true; r.won = false; save(); render();
}
$("next").addEventListener("click", () => { state.cur++; save(); loadRound(); });

setupGuessBox({
  input: $("guess"), list: $("list"), bar: weaponBar,
  pool: SIL_POOL,
  exclude: () => (state && R()) ? R().guesses : [],
  onGuess: submitGuess,
  onUnknown: () => setMsg("Unknown weapon. Choose one from the list.", "lose")
});
$("giveup").addEventListener("click", giveUp);

/* ---------- Stats & results ---------- */
function showResults(){
  $("play").hidden = true;
  const solved = state.rounds.filter(r => r.won).length;
  const res = $("results");
  res.className = "result";
  res.innerHTML = `<div class="cat">Game Over</div><div class="res-score">${solved} / ${ROUNDS} identified</div>`;
  state.rounds.forEach(r => {
    const row = document.createElement("div"); row.className = "res-row";
    const nm = gbox(r.won ? "good" : "bad"); nm.classList.add("name"); nm.appendChild(weaponBar(weapon(r.name)));
    const t = gbox(r.won ? "good" : "bad");
    t.innerHTML = `<span class="t">${r.won ? `${r.guesses.length} ${r.guesses.length === 1 ? "guess" : "guesses"}` : "Missed"}</span>`;
    row.append(nm, t);
    res.appendChild(row);
  });
  const act = document.createElement("div"); act.className = "res-actions";
  act.innerHTML = `<button class="rbtn" type="button" id="again">Play Again</button>`;
  res.appendChild(act);
  $("again").addEventListener("click", () => start(true));
  res.hidden = false;
}

start(false);
