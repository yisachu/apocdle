/* Parses the semicolon-delimited weapon list.
   Name;Slot;Type;Class;Ammo;Capacity;Fire Modes;Attachments;Size
   - Type  : weapon type, e.g. "Marksman Rifle"
   - Class : one or more tags, e.g. "CIVILIAN, SURPLUS"
   Malformed rows are skipped and reported in the console. */
function parseDatabase(text){
  const out = [];
  text.split(/\r?\n/).forEach((line, i) => {
    line = line.trim();
    if(!line || line.startsWith("/*") || line.startsWith("*/") || line.startsWith("Name;")) return;
    const f = line.split(";").map(s => s.trim());
    if(f.length !== 9){ console.warn(`ApocDle: skipped line ${i+1} (expected 9 fields, got ${f.length}): ${line}`); return; }
    const list = s => s.split(",").map(x => x.trim()).filter(x => x && x.toUpperCase() !== "N/A");
    const m = f[8].toLowerCase().match(/^(\d+)\s*x\s*(\d+)$/);
    if(!m){ console.warn(`ApocDle: skipped line ${i+1} (bad size): ${line}`); return; }
    out.push({
      name: f[0].replace(/^"|"$/g, ""),
      slot: f[1],
      type: f[2],
      cls: list(f[3]),
      ammo: f[4],
      cap: list(f[5]).map(Number).sort((a,b) => a-b),
      fire: list(f[6]),
      att: list(f[7]),
      w: +m[1], h: +m[2], area: +m[1] * +m[2]
    });
  });
  return out;
}
