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
- A trek with more than one length: buttons carry `data-pick="N"`, parts that differ carry `data-opt="N"`, and the page loads `_astro/options.v1.css` and `.js`. The first button is the default. See `site/treks/chanderkhani-pass/`.
- The owner's changes go to GitHub Pages only. Do not upload to the test site or offer to, unless asked.
