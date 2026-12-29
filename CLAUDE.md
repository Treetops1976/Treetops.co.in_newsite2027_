# UpNorth website

`site/` is the website (built files, edited directly; there is no source project).

- Preview: `python3 tools/serve.py`, then http://localhost:4321
- Pushing to `main` publishes to GitHub Pages (`tools/build-pages.py` adjusts links; `site/` is unchanged).
- The version after "Higher, together" (and the publish date and time, India time) is added at publish time by `tools/build-pages.py` from the run number. Do not type it into `site/`. Renaming the workflow file restarts the count.
- After changing a file in `site/_astro/`, give it a new name and update every reference.
- A change to shared content (header, footer, phone, facts) goes into every page that has it.
- Nothing invented: no facts, quotes or figures the owner has not supplied.
- The "Upload to test site" workflow (run by hand) sends the current version to newsite.upnorth.co.in. Login is in repository secrets.
- Publish only when the owner asks. Never touch the old site at upnorth.co.in or its DNS.
- This repository is public. Do not add private notes, hosting details or passwords.
- "CKP" means Chanderkhani Pass (the owner also writes Chandrakhani; the site spells it Chanderkhani).
- Owner's standing rule: every trek with more than one option (two, three, four or more) uses the same design and script as Chanderkhani Pass. Do not invent a new layout. Copy from `site/treks/chanderkhani-pass/index.html`:
  - `_astro/options.v2.css` in `<head>` and `_astro/options.v1.js` before `</body>` (rename a file if you change it, and update every page).
  - Under the title, the "choose" link; then the compact chooser (`section.pk`, `_astro/pick.v1.css` and `.js`): `pk-tabs` with one button per option, and one `pk-panel` per option with tappable day bars (height = altitude), the day's details and three facts. It replaces the older `opt-card` cards and the "At a glance" table.
  - `opt-switch` beside "Day by day" and in the bottom bar, one button per option, same order. The first button is the default.
  - Buttons carry `data-pick="N"` (N = number of days); day plan, height chart, figures and anything else that differs carry `data-opt="N"`.
  - A route walk drawn for only one option is hidden for the others, with the `opt-note` band.
  - Trek cards, menu and description show the range of days.
  - Two options with the same number of days would need the script extended first.
- The owner's changes go to GitHub Pages only. Do not upload to the test site or offer to, unless asked.
- Trek page side tab, called "Quick menu" (owner rejected a horizontal second menu: it hides items on phones), and photo gallery: `_astro/trek.v2.css` and `trek.v3.js`, used on `site/treks/chanderkhani-pass/`. Gallery photos must really be of that trek or of base camp, with honest captions.
