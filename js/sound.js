/* ApocDle - Sound mode
   Odd rounds (1, 3, 5) play the unsuppressed sound, even rounds (2, 4, 6) the suppressed one.
   Weapons listed together in CFG.soundGroups share one sound; any of them counts as correct.
   (window.SOUND_TEST is only set by the optional dev-tools soundtest page.) */
const TEST = !!window.SOUND_TEST;
/* the crosses of the home-page grid, drawn behind the play button (the box is 2 x 2 slots, so one cross in the middle) */
$("sndStage").insertAdjacentHTML("afterbegin", crossesSVG("xs-snd", 2, 2, [], THEME_FULL.grid));

const ROUNDS = TEST ? CFG.soundGroups.length : CFG.soundRounds;
const KEY_FREE = "apocdle.sound.free";   // infinite mode: the game in progress survives a refresh (not for the test page)
const supFor = i => i % 2 === 1;
const MAX = CFG.soundMaxGuesses;
const weapon = n => DB.find(w => w.name === n);

let state = null, curUrl = null, loadedUrl = null, err = "";
const audio = new Audio(); audio.preload = "auto";
/* volume slider (under the play button): remembered between visits */
(function(){
  const sl = $("vol"), n = $("volN"); let v = 30;
  try{ const s = parseInt(localStorage.getItem("apocdle.volume"), 10); if(s >= 0 && s <= 100) v = s; }catch(e){}
  const apply = () => { audio.volume = v / 100; sl.value = v; n.textContent = v + " %"; sl.style.setProperty("--v", v); };
  sl.addEventListener("input", () => { v = +sl.value; apply(); try{ localStorage.setItem("apocdle.volume", String(v)); }catch(e){} });
  apply();
})();
const R = () => state.rounds[state.cur];
const save = () => { if(!TEST) store.set(KEY_FREE, state); };

/* Pick the weapon for round i. Suppressed rounds only use weapons that have a suppressed sound (suppressor-capable
   or built-in, minus CFG.soundNoSuppressed); unsuppressed rounds skip the suppressed-only guns. Only weapons whose
   sound file exists are used. Weapons that share a sound count as one, so the same sound never plays twice in a game. */
async function pickWeapon(i, seed, used){
  const sup = supFor(i);
  const urlsFor = n => sup ? soundSupUrls(n) : soundUrls(n);
  let pool;
  if(TEST){
    const g = CFG.soundGroups[i];
    pool = seededShuffle(g.names.filter(n => weapon(n)), seed);
  } else {
    const usedKeys = new Set(used.map(soundKey)), seen = new Set();
    pool = seededShuffle(DB, seed + (sup ? 7 : 3)).map(w => w.name).filter(n => {
      if(sup ? !hasSupSound(n) : !hasUnsupSound(n)) return false;
      const k = soundKey(n);
      if(usedKeys.has(k) || seen.has(k)) return false;
      seen.add(k); return true;
    });
  }
  for(const n of pool){ if(await firstAudio(urlsFor(n))) return n; }
  return null;
}

/* Sound is infinite: every game uses a fresh random seed. fresh=false resumes an unfinished game after a refresh. */
async function start(fresh){
  err = "";
  const saved = (fresh || TEST) ? null : store.get(KEY_FREE, null);
  state = (saved && saved.rounds && saved.cur < ROUNDS) ? saved : { seed: randomSeed(), rounds: [], cur: 0 };
  save();
  await loadRound();
}

async function loadRound(){
  audio.pause(); setPlaying(false); curUrl = null; err = "";
  if(state.cur >= ROUNDS){ showResults(); return; }
  $("results").hidden = true; $("play").hidden = false;
  setMsg("Tuning in...");
  $("playBtn").disabled = true;
  if(!R()){
    const name = await pickWeapon(state.cur, state.seed, state.rounds.map(r => r.name));
    if(!name){
      err = `No ${supFor(state.cur) ? "suppressed" : "unsuppressed"} sound files found${TEST ? " for " + CFG.soundGroups[state.cur].names.join(" / ") : ""}. Put them in assets/sounds/`;
      render(); return;
    }
    state.rounds[state.cur] = { name, sup: supFor(state.cur), guesses: [], done: false, won: false };
    save();
  }
  const r = R();
  curUrl = await firstAudio(r.sup ? soundSupUrls(r.name) : soundUrls(r.name));
  if(!curUrl) err = "Couldn't load the audio file for this round.";
  render();
}

function answerStack(names, st){
  const s = document.createElement("div"); s.className = "stack";
  names.forEach(n => { const b = gbox(st); b.classList.add("name"); b.appendChild(weaponBar(weapon(n))); s.appendChild(b); });
  return s;
}

function render(){
  $("pips").innerHTML = Array.from({ length: ROUNDS }, (_, i) => {
    const r = state.rounds[i];
    const cls = r && r.done ? (r.won ? "good" : "bad") : (i === state.cur ? "cur" : "");
    return `<div class="gbox ${cls}"><b>${i + 1}</b><small>${supFor(i) ? "Suppressed" : "Unsuppressed"}</small></div>`;
  }).join("");

  const r = R();
  const wrong = $("wrong"); wrong.innerHTML = "";
  const reveal = $("reveal"); reveal.innerHTML = ""; reveal.hidden = true;
  $("next").hidden = true;
  if(!r){
    $("roundTag").textContent = "";
    ["guess","giveup","playBtn"].forEach(id => $(id).disabled = true);
    setMsg(err, "lose"); return;
  }
  $("roundTag").textContent = `Guess ${r.done ? r.guesses.length : r.guesses.length + 1} / ${MAX}`;

  const answers = soundAnswers(r.name);
  const misses = r.guesses.filter(n => !answers.includes(n));
  if(misses.length){
    const l = document.createElement("div"); l.className = "cat"; l.textContent = "Wrong guesses";
    wrong.appendChild(l);
    [...misses].reverse().forEach(n => { const b = gbox("bad"); b.classList.add("name"); b.appendChild(weaponBar(weapon(n))); wrong.appendChild(b); });
  }
  if(r.done){
    reveal.className = "result";
    const label = document.createElement("div"); label.className = "cat";
    label.textContent = r.won ? `Identified in ${r.guesses.length} ${r.guesses.length === 1 ? "guess" : "guesses"}`
                              : (answers.length > 1 ? "The weapon was any of" : "The weapon was");
    reveal.appendChild(label);
    reveal.appendChild(answerStack(answers, r.won ? "good" : "bad"));
    if(answers.length > 1){
      const note = document.createElement("div"); note.className = "reveal-note";
      note.textContent = "These weapons share the same sound, so any of them counts as correct.";
      reveal.appendChild(note);
    }
    reveal.hidden = false;
    $("next").hidden = false;
    $("next").textContent = state.cur === ROUNDS - 1 ? "See Results" : "Next Round";
    setMsg(r.won ? "" : (r.guesses.length >= MAX ? "Out of guesses. Better scavenging next time." : "Out of luck. Better scavenging next time."), r.won ? "win" : "lose");
  } else if(err){
    setMsg(err, "lose");
  } else {
    const left = MAX - r.guesses.length;
    setMsg(r.guesses.length ? `${left} guess${left === 1 ? "" : "es"} left.` : `Press play and listen closely. You have ${MAX} guesses.`);
  }
  $("guess").disabled = r.done; $("giveup").disabled = r.done;
  $("playBtn").disabled = !curUrl;
}

/* ---------- Audio player ---------- */
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17L21 12z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h5v17H5zM14 3.5h5v17h-5z"/></svg>';
function setPlaying(on){
  $("playBtn").innerHTML = on ? ICON_PAUSE : ICON_PLAY;
  $("playBtn").setAttribute("aria-label", on ? "Pause sound" : "Play sound");
}
setPlaying(false);
audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));
audio.addEventListener("ended", () => setPlaying(false));
$("playBtn").addEventListener("click", () => {
  if(!curUrl) return;
  if(audio.paused){
    if(loadedUrl !== curUrl){ audio.src = curUrl; loadedUrl = curUrl; }
    if(audio.ended) audio.currentTime = 0;
    audio.play().catch(() => {});
  } else audio.pause();
});

/* ---------- Guessing ---------- */
function submitGuess(w){
  const r = state && R();
  if(!r || r.done) return;
  if(r.guesses.includes(w.name)){ setMsg("Already guessed that one.", "lose"); return; }
  r.guesses.push(w.name);
  if(soundAnswers(r.name).includes(w.name)){ r.done = true; r.won = true; }   // any weapon sharing the sound is correct
  else if(r.guesses.length >= MAX){ r.done = true; r.won = false; }             // out of guesses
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
  res.innerHTML = `<div class="cat">${TEST ? "Test Complete" : "Game Over"}</div><div class="res-score">${solved} / ${ROUNDS} identified</div>`;
  state.rounds.forEach(r => {
    const row = document.createElement("div"); row.className = "res-row";
    const t = gbox(r.won ? "good" : "bad");
    t.innerHTML = `<span class="t">${r.sup ? "Suppressed" : "Unsuppressed"}</span>`;      // green if identified, red if missed (colour comes from the gbox state)
    row.append(answerStack(soundAnswers(r.name), r.won ? "good" : "bad"), t);
    res.appendChild(row);
  });
  const act = document.createElement("div"); act.className = "res-actions";
  act.innerHTML = TEST
    ? `<button class="rbtn" type="button" id="again">Restart Test</button>`
    : `<button class="rbtn" type="button" id="again">Play Again</button>`;
  res.appendChild(act);
  $("again").addEventListener("click", () => start(true));
  res.hidden = false;
}

start(false);
