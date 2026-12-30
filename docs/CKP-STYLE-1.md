# CKP track page (CKP Style 1): the base design for the whole site

Owner, 30 Dec 2026: the Chanderkhani Pass page is the **master page** for layout, banner style, colour effects
and everything else. Call it the "Chandrakhani Pass track page" or "CKP track page" (the same page as "CKP Style 1").
**Base every page you design on it**, not only trek pages, so the site looks alike, attractive, elegant and easy to use.
Page: `site/treks/chanderkhani-pass/index.html`.

## Look (all pages)
- Ink #131313, paper #F6F5F1, orange #E8932F only as a small signal. No purple or bright blue. Square corners.
- Host Grotesk regular, DM Mono capitals for labels. No bold. Soft movement; honour reduced motion.
- Banner: full-width photo under the site's soft dark shade, torn-ridge lower edge, breadcrumb, large white title,
  one-line description on the left. Photo treatment: black and white with one subject picked out in colour
  (on CKP, the yellow tents). The owner supplies such pictures: do not recolour photos unasked.
- Photos further down the page (beside the intro, gallery) stay in full colour.
- Even, modest gaps (`space.v1.css`); wide laptop and narrow phone layouts both checked (breakpoint 900px).
- Footer: five logos (Himachal Tourism, ATOAI, ATOA Manali, IMF, ATOA Himachal Pradesh), `recog.v1.css`.
- Other kinds of page take this look and the same plain, short way of presenting; trek-only parts
  (day by day, chooser) go only where they make sense.

# The trek page template

The owner's name for the trek page design approved on 29 Dec 2026 ("CKP style 1", also written "TKP style 1").
Every further trek page is copied from it. Do not redesign, add or remove things unless the owner asks.

**Reference pages (copy from these, they are the truth if this file and a page differ):**
- Master, two options: `site/treks/chanderkhani-pass/index.html`
- One option: `site/treks/rani-sui-lake/index.html`

## Page order
1. Hero: photo (Chanderkhani Pass: the owner chose their snow camp photo, black and white with the yellow tents in colour), breadcrumb (Home - Treks - the trek's own name, never the region; same rule on every page of the site), title, one-line description. Two or more options only: the "choose" link under it.
2. Three-point strip: "Your group, no strangers added", "With our experienced team", "How we keep you safe".
3. "Quick menu" side tab (`button.sidetab` + `dialog.sidenav`): Choose days (options only), Quick itinerary, Included, What to bring, Day by day, Photos.
4. Two or more options only: `section.pk#options`, "How many days do you have?" (`pick.v5.css`): one plain button per option
   (days, how it starts, nights), side by side. **No graph or bar charts here** (owner, 30 Dec 2026: the climb is drawn once).
   Then `section.qi#quick` "Quick itinerary" (`quick.v7.css`, `quick.v1.js`; in the Quick menu), the owner's "option D":
   a sand-coloured panel (#ebe6da; owner dislikes the black there), one line from Naggar up to the top, **never back down and never Naggar at both ends** (owner, twice), one point per place,
   and each day listed under the place where it ends (return and departure days in one row below, starting under Naggar), orange dot on the top;
   (below 900px: a list, no line). Each day: plan, walking hours, night; tapping it plays that day on the map.
   One-option treks have the same panel without the buttons. Every trek page has it.
5. Intro text and trek photo (full colour; CKP: trekkers among rhododendrons) beside "Trek details": grade gauge, season gauge, Days / Highest point / Longest day
   (plus Climbing skill where known), then `#included`, `#excluded`, `#bring` accordions (`details.acc.tsec`).
6. `div.tsec#days`: "Day by day" (below). Options only: the 6/5 style switch beside the heading, one section per option.
7. `section.gal#photos` and its `dialog.gal-box`. Phones swipe left or right between photos (owner; `swipe.v2.css`, `trek.v5.js`), with no Prev/Next on touch screens. Sideways phones give the photo the whole height; a Full screen button (or a tap) toggles the photo alone. Chanderkhani Pass shows trail photos only (owner removed the base camp ones).
8. `section.yd#dates` "Choose your date" (`dates.v2.css`, `dates.v2.js`; "Dates and price" in the Quick menu): no fixed
   departures, the visitor picks an arrival date and group size, sees each day on their calendar, and enquires. Name is required.
   Buttons: "Enquire on WhatsApp", "Enquire by email", "Call us". No "you see the message before you send it" line. Never show a price. Set `data-trek`, `data-season`, `data-snow` + note (published facts only);
   one-option pages use `data-days` and no length switch.
9. "More treks" cards, then a small "Find another trek →" link to `/treks/#list`, where the filter is.
   No filter on trek pages themselves (owner agreed).

## Spacing
Load `space.v1.css`: an even, modest gap between parts (owner: large gaps looked wrong).

## Removed by the owner: never bring back
- Sticky bottom bar (`div.enq`: duration, facts, "Ask about this").
- Row of four fact icons (`ul.facts`: days, height, season, grade).
- Old height-profile strip and day blocks, "At a glance" table, column charts, notice blocks about the route.
- Horizontal second menu.
- Scroll-driven or pinned day-by-day; real-ground terrain version; solid shaded mountain version.

## Day by day (`journey.v7.css` + `journey.v9.js`)
- Dark panel: schematic contour mountain with ranges behind, story column on the left, big height figure, day bar.
- **Changes only when a day is tapped.** Scrolling moves the page and nothing else. (Drag and arrow keys still turn/step.)
- A plain walking hiker; a coach arrives at base camp on day 1, leaves on the departure day, and carries road stretches.
  Never cartoonish or childish.
- Markup:
  - `section.jr` `data-stops='[["Naggar","1,650 m"],…]'`: each place once, in climbing order. Unknown height: `null`, never invent one.
  - `data-pos`: [across, depth] per stop. Needed with more than 4 stops. A steep stretch must look steep:
    raise the depth number of the upper stop; a flat-looking climb was rejected.
  - `data-drive="0"`: the stretch from stop 0 to 1 is by road. Add `data-return="drive"` if vehicles also bring the group back.
  - Each day: `article.jr-day` with `data-go` (stop numbers walked, in order, e.g. `3,4,3`), "Day N of M", `h3` title,
    text, walking hours, and `[data-alt]` (the day's height).
  - First day is arrival and last is departure (`data-go="0"`).
  - Note line: "Schematic contours, not for navigation. Drag to turn." (+ "Long dashes: by road.")
- Out-and-back treks go up and down the same way. Never put the start village at both ends. Check this from the itinerary.

## Files each page loads
- `<head>`: `Base.BUEE0gQ-.css`, `trek.v2.css`, `journey.v7.css`; options also `options.v2.css`, `pick.v2.css`.
- Before `</body>`: `trek.v5.js`, `journey.v9.js`; options also `options.v1.js`. (The shared Base script stays as it is.)
- Options: buttons carry `data-pick="N"`, anything that differs carries `data-opt="N"`; first button is the default.

## Making a new trek page from an itinerary
1. Read the whole document. Use only its facts; keep the page's existing included / bring lists if it has none, and say so.
2. Compare with the current page and list every changed figure for the owner (days, height, season, places, spellings).
3. Build the page as above. Gallery: this trek's own photos and base camp only, honest captions.
4. Update the figures everywhere else: menu "N days" on every page, trek cards (`data-days`, `data-altitude`,
   `data-season`, visible specs), `meta description` and `og:description`.
5. Ask about anything the document leaves open (e.g. which road head). Do not guess silently.
6. Test at 1440x800 and 390x760: tap every day, open the Quick menu, no errors, no sideways scroll; look at the screenshots.
7. Publish (push to `main`), check the version and the page live, and tell the owner in plain words.

## Owner's way of working
- Plain-words explanations, results shown on the page. Small requests: change only what was asked.
- "Revert" means restore that exact earlier version, with nothing else added or taken away.
- No test-site uploads or offers of them.

## Loops, crossings and two routes (30 Dec 2026)
- Newer trek pages use `journey.v11.js`: `data-go` may join any two stops (loops), `data-drive="0-1,0-4"` lists road stretches.
- Quick itinerary: the line stops at the highest point; later days sit in the row below.
- Two or three routes of one trek (Dhana Kunnu Pass, Bhrigu Lake): buttons `data-pick="north|ridge"`, headed "Which route would you like?", `dates.v3.js`.
- Trek photos on the newer pages are placeholders until the owner sends each trek's own.

## Long treks and treks not starting at Naggar (Pin Parvati Pass)
- Add `long.v2.css` when the climb has 8 or more days.
- `dates.v5.js`: `data-from` names the reporting place, `data-until="09-15"` ends the season mid-month.
- Do not show base camp photos or base camp wording on a trek that does not use base camp.

## Expedition pages (sample: Friendship Peak, awaiting the owner's approval)
- Keep the 3D route map. Page order: hero, key facts, quick menu, quick itinerary, intro and climb details, before you book, gear (we provide / you bring), the map with a day picker, photo gallery (owner: every expedition page has one), choose your date, more climbing.
- `exped.v4.css` and `exped.v2.js`. No sticky bar at the foot.
- Do the other peaks only after the sample is approved. Do not change trek or other pages while doing so.

**Expedition pages (approved):** Friendship Peak is the pattern. Kanamo, Manirang, Deo Tibba, Yunam, UT Kangri, Shinkun East and Leo Purgyil follow it from the owner's itineraries. Jagatsukh followed. Only Hanuman Tibba still waits for theirs.

**Cycling pages:** Manali to Leh layout approved by the owner and used for Manali to Chandertaal and Kullu Valley day rides (day rides have no ride counters; rides.v1.css, daypick.v1.js, dates.v6.js). Expedition pattern plus the road display; ride.v1.css and ride.v1.js. Kilometres driven (Atal Tunnel, the drive up Khardung La) are not counted as ridden.

**Jeep pages:** Leh and Ladakh layout approved by the owner; also used for Trans Himalayan and Spiti Valley Jeep Safari: the cycling layout with the jeep dashboard and road book; jeep.v3.css.
