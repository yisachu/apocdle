APOCDLE - Apocalypse Rising 2 guessing game
============================================
A static website: upload the whole folder to any web host (no build step, no server code).
Pages: index.html (menu), /daily, /classic, /silhouette, /sound (each is a folder with its own index.html).
Old addresses (classic.html, classic.html?daily, silhouette.html, sound.html) still work: they redirect to the new ones.

FOLDERS
  assets/weapons/<Gun Name>_Icon.webp     weapon icons             e.g. "M1 Thompson_Icon.webp"
  assets/silhouettes/<Gun Name>.webp      silhouettes (transparent background)
  assets/sounds/<Gun Name>.wav            unsuppressed shot
  assets/sounds/<Gun Name>_sup.wav        suppressed shot
  assets/backgrounds/bg1.png, bg2.png...  backgrounds (png/jpg/jpeg/webp), numbered with no gaps; one per page, cycling
  assets/menu/daily.png classic.png silhouette.png sound.png   gun pictures in the menu buttons
  assets/logo.png                         logo (text logo shows until it exists)
  assets/favicon.png                      tab icon (any size)
  assets/easter.png                       shown when both menu inventories are minimised
  fonts/                                  custom fonts - see fonts/README.txt
Spaces vs underscores and upper/lower case are matched automatically. Odd filenames: add them under "overrides" in js/config.js.
Keep file name case exactly right on case-sensitive hosts.

SETTINGS
  js/config.js   file name patterns, siteUrl (link added to shared results), shared sounds (MP5/MP5K, M4A1 group, M249s, PSG/MSG), built-in suppressor guns,
                 Sound rounds/guesses, Silhouette rounds (4) / guesses (4), dailyStart (date of Daily #1)
  js/theme.js    the look of the site: colours, panel, buttons, credits text, backgrounds, easter egg, etc.
  js/data.js     the weapon list (semicolon-delimited)

GAME RULES
  Classic: unlimited guesses. Daily Classic (one weapon per day, same for everyone) has a Share button (Wordle-style squares).
  Silhouette: 4 rounds x 4 guesses, zooming out on each wrong guess.
  Sound: 6 rounds (alternating unsuppressed / suppressed), 4 guesses per round, volume slider.

DEV TOOLS (separate zip, not part of the live site): UI editor, asset checker, sound test. Unzip into the project root to use them,
delete them before uploading.
