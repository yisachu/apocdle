/* ============ ASSET SETTINGS ============
   Drag and drop your files into these folders. Nothing needs renaming as long as the pattern matches.

   Icons        assets/weapons/<Gun Name>_Icon.webp        e.g. "M1 Thompson_Icon.webp"
   Silhouettes  assets/silhouettes/<Gun Name>.webp         e.g. "M1 Thompson.webp"
   Sounds       assets/sounds/<Gun Name>.wav               unsuppressed
                assets/sounds/<Gun Name>_sup.wav           suppressed

   Spaces vs underscores, upper/lower case (on case-sensitive hosts keep it matching) and characters that
   can't be in filenames (like the / in "M1911 F/A") are handled automatically.
   For any oddly named file, add it to the matching list under "overrides" below:
       "Weapon Name": "exact_filename.webp"
*/
const CFG = {
  icons:       { dir: "assets/weapons",     suffix: "_Icon.webp" },
  silhouettes: { dir: "assets/silhouettes", suffix: ".webp" },
  sounds:      { dir: "assets/sounds",      suffix: ".wav", supSuffix: "_sup.wav" },
  overrides: {
    icons: {},
    silhouettes: {},
    sounds: {},
    soundsSup: {}
  },
  siteUrl: "",   // the link put at the end of shared results, e.g. "https://apocdle.com" (blank = the address the page is on)
  dailyTimezone: "America/New_York",   // the Daily changes at 12:00 am in this time zone (Eastern; follows EST/EDT automatically)
  dailyStart: "2026-12-03",   // Daily #1 is this date (YYYY-MM-DD); each day after counts up by one
  soundRounds: 6,         // Sound mode: rounds per game (odd rounds unsuppressed, even rounds suppressed)
  soundMaxGuesses: 4,     // Sound mode: guesses per round (Classic has no limit)

  /* Weapons with a built-in, non-removable suppressor: they only ever play in suppressed rounds
     and only need a "_sup.wav" file. */
  soundSuppressedOnly: ["VSS Vintorez", "AS Val", "Snake's MAC-10"],

  /* Weapons that can take a suppressor but whose suppressed sound isn't recorded: skipped in suppressed rounds
     and not reported as missing. */
  soundNoSuppressed: ["Stunted AK-47"],

  /* Silhouette mode: rounds per game, guesses per round, and the zoom level for 0, 1, 2, 3 wrong guesses.
     Bigger number = more zoomed in. The last value must be 1 (the full silhouette, shown on the final guess).
     Keep the list the same length as silhouetteMaxGuesses. */
  silhouetteRounds: 4,
  silhouetteMaxGuesses: 4,
  silhouetteZoom: [3.8, 2.5, 1.6, 1],
  /* The starting view is placed so that between these fractions of it is gun (the rest empty space). */
  silhouetteFill: [0.25, 0.6],

  /* Weapons that sound identical. In Sound mode, any weapon in a group counts as a correct answer.
       names: the weapons in the group (exactly as named in data.js)
       files: sound file base names to look for (tried in order), e.g. "MP5" -> MP5.wav / MP5_sup.wav */
  soundGroups: [
    { names: ["MP5", "MP5K"],                          files: ["MP5"] },
    { names: ["M4A1", "XM177", "Operator M4A1"],       files: ["M4A1"] },
    { names: ["M249 SAW", "M249 Paratrooper"],         files: ["M249", "M249 SAW"] },
    { names: ["PSG-1", "MSG-90"],                      files: ["MSG-90", "MSG", "PSG-1"] }
  ],

  /* Weapons left out of Silhouette mode (as answers and as guesses), e.g. because they look identical to another */
  silhouetteExclude: ["Rogue UZI"]
};
