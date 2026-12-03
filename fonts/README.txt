FONTS
=====
The site uses only TWO different fonts (plus plain Arial / system fonts as a last-resort fallback):

 1. Barlow Semi Condensed - the main font: every piece of text (menu names, title bars, tables, buttons, search box, credits...).
 2. Barlow Condensed (italic, extra bold) - only the "APOCDLE" text logo, which only shows when assets/logo.png is missing.

(editor.html, the temporary UI editor, also uses your computer's normal system font and a monospace font. Not part of the game.)

HOW TO CHANGE THEM
Put your font files in this folder with EXACTLY these names. Use .woff2, .woff, .ttf or .otf - any one of them per name:

  main-regular      normal text            (weights 400 and 500)
  main-semibold     semi-bold text         (weight 600)
  main-bold         bold text              (weight 700 - titles, buttons)
  main-heavy        extra bold / black     (weights 800 and 900)
  main-italic       italic text            (the "Round 1 / 3" style headings and the category headers)
  logo              the APOCDLE text logo  (italic, extra bold)

Examples:  fonts/main-regular.woff2   fonts/main-bold.ttf   fonts/logo.otf

Tips:
 - If you only have ONE weight of a font, copy that same file under every main-* name (main-regular, main-semibold, main-bold, main-heavy; main-italic too if it has no italic).
 - A name with no file keeps the default Barlow look for just that style.
 - The font names/stacks live in css/fonts.css (--head and --logo-font) if you ever want to add a third font.
 - Refresh the page with Ctrl+F5 after adding files.
