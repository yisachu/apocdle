/* ApocDle - helpers shared by the Classic and Silhouette pages */
/* weapon icon + name; used for dropdown entries, the guess name cell and the result card */
function weaponBar(w, extraClass){
  const bar = document.createElement("div");
  bar.className = "wb" + (extraClass ? " " + extraClass : "");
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

function gbox(st){
  const d = document.createElement("div");
  d.className = "gbox " + st;
  return d;
}

