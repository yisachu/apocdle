/* ApocDle theme. Replace js/theme.js with this whole file, or paste it into the chat. Made with editor.html. */
const THEME = {
  "background": {
    "folder": "assets/backgrounds",
    "prefix": "bg",
    "extensions": "png,jpg,jpeg,webp",
    "images": [],
    "blur": 9,
    "dim": 0
  },
  "layout": {
    "columns": 8,
    "cell": 54,
    "gutter": 16,
    "offsetX": 0,
    "offsetY": 40,
    "blockGap": 15,
    "bottomSpace": 300
  },
  "panel": {
    "color": "#1c1c1e",
    "opacity": 0.45,
    "padding": 8,
    "extendTop": 14,
    "extendBottom": 242,
    "extendLeft": 0,
    "extendRight": 0,
    "tear": 6,
    "tearWear": 0.55,
    "tearRun": 3,
    "tearSeed": 7
  },
  "grid": {
    "borderColor": "#ffffff",
    "borderOpacity": 0.2,
    "borderWidth": 2,
    "padding": 0,
    "tintColor": "#000000",
    "tintOpacity": 0.3,
    "stripeColor": "#ffffff",
    "stripeOpacity": 0.05,
    "stripeAngle": 135,
    "stripeWidth": 2,
    "stripeGap": 4,
    "markerOpacity": 0.25,
    "markerSize": 16,
    "markerThickness": 2.4
  },
  "bar": {
    "show": true,
    "minus": true,
    "height": 30,
    "color": "#ffffff",
    "opacity": 0.14,
    "textColor": "#ffffff",
    "fontSize": 17,
    "fontWeight": 700,
    "paddingX": 8
  },
  "item": {
    "borderColor": "#ffffff",
    "borderOpacity": 0.5,
    "borderWidth": 0.5,
    "radius": 0,
    "inset": 0,
    "baseColor": "#1a1a1c",
    "baseOpacity": 0,
    "gradientColor": "#ffffff",
    "gradientBottom": 0.11,
    "gradientTop": 0,
    "gradientEnd": 100,
    "gradientAngle": 0,
    "hoverBoost": 0.14,
    "logoPadding": 8
  },
  "buttons": {"folder":"assets/menu","fit":"cover","padding":6,"scale":100,"offsetX":0,"offsetY":6,"opacity":1},
  "tag": {"show":true,"fontSize":11,"fontWeight":700,"color":"#ffffff","opacity":0.95,"letterSpacing":0.3,"top":4,"right":5,"uppercase":false,"shadowOpacity":0.9},
  "titles": {
    "top": "ApocDle",
    "bottom": "Game Modes"
  },
  "modeTitle": {"fontSize":20,"fontWeight":700,"letterSpacing":4,"color":"#ffffff","opacity":0.85,"uppercase":true,"top":-14,"bottom":14},
  "easter": {"image":"assets/easter.png","width":109,"offsetY":0,"opacity":0.43},
  "credits": {
    "title": "Credits",
    "lines": ["All 3D models, icons, and intellectual property from Apocalypse Rising 2 belong entirely to Dualpoint Interactive. This is a fan-made project.","All icons, silhouette, and gun details sourced from the Apocalypse Rising 2 Wiki.","All background images created and provided by bludisnotgod on discord."],
    "fontSize": 10,
    "titleSize": 10,
    "color": "#ffffff",
    "opacity": 0.5,
    "bottom": 14,
    "lineGap": 3
  },
  "placement": {
    "topRows": 4,
    "bottomRows": 8,
    "logo": {"col":2,"row":2,"w":6,"h":2},
    "daily": {"col":2,"row":1,"w":2,"h":2,"label":"Daily","image":"","scale":133,"offsetX":"","offsetY":""},
    "classic": {"col":6,"row":1,"w":2,"h":2,"label":"Classic","image":"","scale":133,"offsetX":"","offsetY":""},
    "silhouette": {"col":2,"row":4,"w":6,"h":2,"label":"Silhouette","image":"","scale":107,"offsetX":"","offsetY":2},
    "sound": {"col":2,"row":7,"w":6,"h":2,"label":"Sound","image":"","scale":119,"offsetX":-9,"offsetY":6}
  }
};
