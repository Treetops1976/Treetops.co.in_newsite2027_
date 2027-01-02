# UpNorth website

`site/` is the website (built files, edited directly; there is no source project).

- Preview: `python3 tools/serve.py`, then http://localhost:4321
- Pushing to `main` publishes to GitHub Pages (`tools/build-pages.py` adjusts links; `site/` is unchanged).
- The publish date and time (India time) after "Higher, together" are added at publish time by `tools/build-pages.py`; the version number, from the run number, is kept in the page (`data-version`) but not shown. Do not type it into `site/`. Renaming the workflow file restarts the count.
- After changing a file in `site/_astro/`, give it a new name and update every reference.
- A change to shared content (header, footer, phone, facts) goes into every page that has it.
- Nothing invented: no facts, quotes or figures the owner has not supplied.
- The "Upload to test site" workflow (run by hand) sends the current version to newsite.upnorth.co.in. Login is in repository secrets.
- Publish only when the owner asks. Never touch the old site at upnorth.co.in or its DNS.
- This repository is public. Do not add private notes, hosting details or passwords.
- **CKP track page** (the Chanderkhani Pass page) is the owner's base for designing **every page**: layout, banner, colour effects. Read the top of `docs/CKP-STYLE-1.md` before designing or restyling any page.
- **CKP Style 1** (also "TKP style 1") is the owner's template for every trek page. Read `docs/CKP-STYLE-1.md` in full before building or changing a trek page; it wins over older notes below.
- "CKP" means Chanderkhani Pass (the owner also writes Chandrakhani; the site spells it Chanderkhani).
- Owner's standing rule: every trek with more than one option (two, three, four or more) uses the same design and script as Chanderkhani Pass. Do not invent a new layout. Copy from `site/treks/chanderkhani-pass/index.html`:
  - `_astro/options.v2.css` in `<head>` and `_astro/options.v1.js` before `</body>` (rename a file if you change it, and update every page).
  - Under the title, the "choose" link; then `section.pk` (`_astro/pick.v5.css`) headed "How many days do you have?": one plain `pk-opt` button per option, no graph. Below it the sand-coloured "Quick itinerary" panel has one card for each day and no graph (`_astro/quick.v9.css`); see `docs/CKP-STYLE-1.md`.
  - `opt-switch` beside "Day by day" and in the bottom bar, one button per option, same order. The first button is the default.
  - Buttons carry `data-pick="N"` (N = number of days); day plan, height chart, figures and anything else that differs carry `data-opt="N"`.
  - "Day by day" is one section per option (`section.jr`, `_astro/journey.v7.css` and `journey.v9.js`), the design the owner picked, "the mountain": a dark scene with a 3D contour mountain (schematic, drawn on canvas) that turns with the chosen day and drag; tap only, with no scroll-driven or pinned behaviour (owner rejected it); mountain ranges sit behind, the story column overlays the left side; a hiker figure walks the chosen day, a coach arrives at base camp on day 1 and leaves on the departure day, and road stretches are ridden. Figures stay adult and plain, never cartoonish, a large height figure, and a day bar. Stops go in `data-stops` as [name, height], each day's walk in `data-go`. Every option gets its own.
  - Trek cards, menu and description show the range of days.
  - Two options with the same number of days would need the script extended first.
- The owner's changes go to GitHub Pages only. Do not upload to the test site or offer to, unless asked.
- Trek page side tab, called "Quick menu" (owner rejected a horizontal second menu: it hides items on phones), and photo gallery: `_astro/trek.v2.css` and `trek.v5.js`, used on `site/treks/chanderkhani-pass/`. Gallery photos must really be of that trek or of base camp, with honest captions.
- Every photo, on any page or gallery: correct it before it goes on the site (exposure, colour, contrast, sharpness, sensible crop) and check it looks bright and crisp where it will show. Never add or move anything in it. If it still looks dull or soft, tell the owner before posting (owner's rule, 2 Jan 2027).
- CKP is out and back: one climb from Naggar to the pass, down the same way. Never draw it with Naggar at both ends. Check each other trek for this before charting it.
- The CKP page has no sticky bottom bar (duration, facts, "Ask about this"): the owner removed it. Do not add it back there, even where a rule above mentions the bottom bar.
- Day by day: the owner chose this version over later redesigns (real-ground terrain, solid shaded mountain). Do not restyle, add or remove things there unless asked.
- Day by day: a steep stretch must look steep. `data-pos` sets where stops sit ([across, depth]); the owner says Ghan Kraree (Dhankradi) to Chaklani is a steep climb.
- `treks/chanderkhani-pass/` is the master trek page (owner). Other treks copy its layout; `treks/rani-sui-lake/` is the single-option example: no chooser, no 6/5 switch, no bottom bar. `data-return="drive"` when the itinerary says vehicles bring the group back.
- Main menu: "Classroom to Nature" (owner's name) opens `/camps/` for schools, colleges and universities; first in the phone menu, styled like every other item (owner: no highlight). Every page with the header carries it, new ones too.
- `/camps/` is headed "Classroom to Nature" and ends with the institution enquiry form (`_astro/campus.v2.js`, `campus.v1.css`, shares `dates.v2.css`). Name fields required; same three buttons as trek pages; never show a price.

## Repository name (30 Dec 2026)
- This project is `Treetops1976/upnorth.co.in_newsite2027_`, live at https://treetops1976.github.io/upnorth.co.in_newsite2027_/ (renamed from `Treetops.co.in_newsite2027_`).
- The Treetops website is a separate project (owner). Nothing for it belongs here.
