# the8x.com replica, honest differences

Not identical. Read this before judging side by side.

## Replaced assets, every one named
No original photography, logos or asset files were used. All people are
three generated photographic duotone portraits in public/generated/,
verified against their filenames before wiring:
- social.webp: woman creator holding a phone with a ring light, blue.
- business.webp: speaker with bold glasses gesturing, purple.
- sales.webp: headset rep laughing and pointing with a pen, teal.
Placements, each with its own crop so reuse does not read as one frame:
- Hero verticals: matching portrait per theme, edges melted into the
  colour field with gradient masks and a particle dot overlay, dissolve
  swap kept on theme change.
- Manifesto ring and capsule: crops of all three, blue purple teal.
- Implications torn portrait: sales.webp in the torn clip card.
- Team slides and cards: Jaka Bavdek reuses business.webp and Theo Bui
  reuses sales.webp, tighter crops and a slight tint shift on the cards.
  These are generated replacements, not likenesses of either person.
- Vertical blob previews, expanded panels and circular insets: matching
  portrait per column, inset is a tight face crop.
- Menu thumbnails: the three portraits on their colour fields.
- Serif 8x logo, giant footer 8x, forest band and birds: recreated type
  and CSS or SVG shapes.

## Copy gaps
The page text fetch returned only hero, implications and team copy, listed
in SPEC.md. The full manifesto wording was not legible in the analysis and
not present in the fetch, so the manifesto stages use only verified phrases
plus the single analysed word Distribution and the analysed job titles.
Business descriptor "A B2B creator marketplace." and Sales descriptor "A
remote sales floor." come from 8x's own careers about page, not verified on
the8x.com. Company statement "We find, vet and pay the people behind
marketing and sales." is a reconstruction of the analysed paraphrase.
Footer tagline reuses the verified hero side text. Expanded vertical panels
carry label, descriptor, Visit and Back only, original expanded copy was
not legible.

## Behaviour and visual gaps
- Portrait dissolve is blur, fade and a particle dot overlay, not a true
  per pixel particle and halftone dither shader. Portraits are generated
  photographic replacements, so faces, clothes and props differ from the
  original photography, and team portraits are not likenesses.
- Expanded heading colour flip is in: black base heading over the cream
  columns with an identical white heading clipped to the exact blob shape,
  so letters flip black to white where the panel passes under them, with
  no mix-blend-mode and no green artifact. The clip edge is a hard mask,
  the original blend look may feather slightly.
- Liquid vertical morph is an animated organic blob clip path, wobbling
  radius travelling from the column base to screen centre over about 1s,
  reverse on Back. Hover blob preview is a morphing border-radius blob.
  Both are approximations of the original liquid shader path.
- Team card hover bulge is a border radius and scale approximation, not a
  warp. Team slide order and colours follow the analysis, exact original
  sequencing unverified.
- Fonts are visual matches. Anton and Inter (400, 600, 700, 800) are
  self hosted in public/fonts with preloads, no Google Fonts request, so
  type does not fall back offline or on slow load. The serif logo keeps
  the Playfair Display, Georgia, serif fallback stack and renders Georgia
  where Playfair is not installed. Exact original faces, cycle interval
  (7s used, analysis range 6 to 8s), dwell time (0.8s used) and hex
  values are estimates sampled by eye.
- Scroll is native with smooth anchors and a 0.16s transform lag for
  inertial feel, not a true virtual smooth scroll library. Pinned section
  lengths are our measurements of feel, not theirs.
- Mobile layout is our adaptation, original mobile was not inspected.
  Columns stack as rows, portrait sits behind copy. Verified at 390px for
  overflow and legibility only, not seen on a real phone.
- Keyboard focus states, portrait randomisation and nav reappear timing on
  scroll up mid page are unverified against the original.

## Verified locally
Second fix round 2026-12-22: colour fields retinted to each portrait's
own sampled background (Social deep blue #012787 to #01329E, Business
#310A63 to #760D72, Sales #015761 to #004952) and the photo feather mask
widened to multi stop gradients, so no vertical band edge reads in hero
or expanded panel. Collapsed verticals heading "Three verticals. One
network." added top right at 64px Anton, fades out as the morph starts
so it never collides with the expanded heading, whose black to white
flip still splits mid morph. Anton and Inter self hosted, document.fonts
checks pass offline, zero console errors. Build passes, screenshots
screenshots/fix2-*.png at 1920x959 (hero Social, collapsed verticals,
heading mid morph, expanded Business) and 390x844 verticals, horizontal
overflow 0px at both widths.
Fix round 2026-12-22: photographic portraits wired everywhere the SVG
figure was, heading flip and organic blob morph in, collapsed verticals
cream columns and labels only with no imagery until hover, and Back no
longer leaks a blob or re-expands under a stationary cursor. Build
passes. Headless Chromium 1920x959 and 390x844, screenshots
screenshots/fix-*.png: hero Social Business Sales by tab click, capsule,
team cards, verticals collapsed, blob hover, heading mid-morph with
letters split black and white, expanded Business, after Back, mobile
hero. Horizontal overflow 0px at both widths. Only console error is the
sandbox font network failure.
Earlier round: build passes. Headless Chromium at 1920x959 and 390x844, 22 screenshots in
screenshots/. Clicked by automation: Business and Sales tabs, Menu open and
Close, vertical column hover blob, dwell expansion to full screen, Back
reverse morph and unmount. Scroll scrubbed and screenshotted both
directions: black dome mid rise and hero restored on scroll back up,
manifesto words and ellipse, rolodex, ring capsule, orange rim cream dome,
implications, both team slides, team cards, verticals collapsed and
expanded, footer, mobile hero, verticals and footer. Horizontal overflow
0px at both widths. Console errors only the sandbox font network failure.
