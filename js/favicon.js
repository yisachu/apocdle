/* Favicon: assets/favicon.png is not square, so it is fitted into a square (nothing cropped or stretched) before the browser uses it. */
(function(){
  const link = document.querySelector('link[rel~="icon"]'); if(!link) return;
  const img = new Image();
  img.onload = () => {
    try{
      const S = 64, c = document.createElement("canvas"); c.width = c.height = S;
      const k = Math.min(S / img.width, S / img.height), w = img.width * k, h = img.height * k;
      c.getContext("2d").drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      link.href = c.toDataURL("image/png");
    }catch(e){}          // keep the plain file if the browser won't let the page read it
  };
  img.src = link.getAttribute("href");
})();
