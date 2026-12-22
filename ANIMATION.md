# the8x.com replica, animation inventory

Every trigger, timing and technique. Scroll scrubbed items are driven by
section progress (0 to 1 across the pinned wrap) with a 0.16s transform
transition for inertial lag, and all reverse on scroll up. This is the user
flagged signature: the colour theme follows the scroll, both directions.

## Load
No preloader. Hero content fades and rises 34px over 1.4s ease-out. Colour
field, nav, tabs and pill are present in the first frame.

## Hero idle and tabs
- Auto cycle Social blue, Business purple, Sales teal every 7s. Clicking a
  tab overrides and restarts the cycle timer.
- Background layers and glow crossfade 1s ease-out (analysis range 0.8 to
  1.2s). Headline and nav stay white.
- Lockup, descriptor and black pill label swap with a 0.55s fade and rise.
- Portrait lags: previous figure dissolves over 1.25s (blur to 18px, rise,
  fade) while the new figure resolves after a 0.35s delay over 1.25s (blur
  14px to sharp). Particle dots ring every figure edge, halftone dots fill
  the coat.
- Active tab shows a white dot with glow. Pill hover lifts 2px and the
  rainbow sheen on its lower edge brightens.

## Scroll colour theme, hero to manifesto
Hero pinned in a 250vh wrap. From progress 0.25 to 1 a huge black dome
(175vw by 145vh ellipse) rises from below the fold to cover the screen,
proportional to scroll. Hero copy parallaxes up 140px, fades and blurs
under it. Manifesto black #050505 continues seamlessly. Scrolling up
reverses the dome and restores the colour hero, verified in screenshots
05 and 19.

## Manifesto (560vh pinned, black)
- 0.00 to 0.24: word by word reveal, grey to white with opacity, two
  verified statements. Dotted purple globe scales 0.7 to 1.15 and rotates
  40 degrees across the same range.
- 0.16 to 0.34: purple ellipse draws around Distribution, stroke dash
  scrubbed, slight minus 3 degree tilt.
- 0.36 to 0.68: job rolodex. Nine titles, Marketers, Recruiters, Sellers,
  Editors, Analysts, Jobs, Writers, Designers, Engineers. Stack translates
  92px per step, active title white and bracketed, neighbours grey, gradient
  mask top and bottom.
- 0.62 to 0.95: neon ring in the headline expands from a 240px circle to a
  62vw by 35vh capsule, border colour cycles cyan #22D3EE to purple
  #A855F7 with matching glow. Three figures tinted blue, purple, teal fade
  in staggered inside. Bracket highlight steps word to word across THE,
  HUMAN, COMPANY.
- Header hides mid manifesto (progress 0.06 to 0.94) and returns after.

## Manifesto to implications (230vh pinned)
Cream dome rises scroll scrubbed over black from progress 0 to 0.55. A
blurred orange rim (#F97316 to #FB923C) rides the dome edge, widest and
brightest mid transition (sine curve), gone when cream fills the screen.
Copy fades and rises in from 0.42, torn edge teal portrait from 0.5.
Header text flips white to black once cream dominates (progress over 0.55).
Fully reversible.

## Team (430vh pinned, cream)
- Heading first, fades as slides begin.
- 0.12 to 0.44: Theo Bui teal slide scales from 0.55 to full screen,
  border radius 48px to 0, huge solid name drifts left, outlined role
  drifts right behind the figure, then shrinks and fades.
- 0.44 to 0.80: Jaka Bavdek purple slide, same motion.
- 0.78 to 0.97: both settle into two cards on cream, Jaka purple backdrop,
  Theo teal, names and roles under the art, cards link out. Card hover
  scales art 1.025 and bulges the top corners over 0.3s.

## Three verticals
- Hover a cream column: coloured blob preview rises from the column bottom
  over 0.45s with a slight overshoot curve. Leaving drops it back.
- Dwell 0.8s on a column, or click it: liquid morph to full screen over 1s,
  circular clip expanding from the column base (16, 50 or 84 percent x,
  88 percent y). Social blue, Business purple, Sales teal.
- Expanded heading letters flip in one by one, rotateX with 45ms stagger,
  top right. Duotone figure right, circular inset detail, white copy,
  Visit pill, Back control.
- Back reverse morphs the clip to the column over 1s and unmounts.
- Hover under a stationary cursor while scrolling into the section also
  triggers the dwell expansion, so colour appears to follow the scroll.

## Company and footer
Torn paper edge wipes into cream, scrubbed over the first quarter of the
company section. Purple halftone forest band, tree silhouettes sway on a 5s
alternate loop. Giant serif 8x. Footer bird silhouettes drift across on
46 to 96s linear loops at varied heights and sizes. Grain overlay shimmers
on a 1.2s stepped loop over colour fields.

## Menu
Menu button opens a black rounded card, about 70 percent width, dropping
and scaling from top centre over a dimmed blurred page in 0.42s. Thumbnail
strip hue shifts on a 7s alternate loop. Big word links roll up 4px and
grey to white on hover. Close button or clicking the dim reverses. Anchors
smooth scroll with hash.

## Reduced motion
prefers-reduced-motion disables grain, birds, forest sway, thumbnail hue
and smooth scrolling. Scroll scrubbed transforms remain, as they are
user driven.
