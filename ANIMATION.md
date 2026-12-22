# the8x.com replica, animation inventory, WebGL rebuild 2026-12-23

Rebuilt from the frame by frame gap audit
(`~/workspace/8x-overnight/audits/the8x-gap-audit.md`, 28 systems).
All signature effects are hand-written WebGL fragment shaders in
`src/shaders.js` with the helper in `src/gl.js`. No original source,
shaders or assets were viewed or copied.

## Scroll architecture
Displayed scroll progress chases target with a frame-rate independent
lerp (time constant 180ms, about 0.09 per frame at 60fps), pinned
sticky stages, scrubbed and reversible everywhere. No reveal on enter.

## Hero
- Cycle 4.2s Social, Business, Sales. Tab click jumps and resets timer.
- Staged order: background colour and copy rolodex roll first (0.62s
  clipped vertical roll), portrait dissolve starts 0.5s later.
- Portrait dissolve is a WebGL noise-threshold particle erosion over
  1.2s: fbm threshold, edge-weighted so silhouette edges eat first,
  spark particles in the dissolve band, halftone dot screen in
  midtones, duotone ramp per vertical, both faces visible mid-way.
- Glow field, vignette and slow fbm drift in the same shader.
  Portrait rect x 46 to 82 percent of viewport (audit x920 to 1500
  at 1920), feather masked into the field.
- Selector pills bottom right with active dot and pill background.

## Domes
WebGL SDF ellipse, radius 2200 scaled, apex scrubbed: apex y =
vh - 740 x scrollVh, covering at 1.25vh, matching measured apex
positions 815, 630, 435, 235 at 0.25vh steps approximately.
Fresnel rim glow band 75px tracking hero state colour, dashed stitch
line along the arc. Cream exit dome mirrors it with a 180px orange
rim. Hero copy fades and parallaxes under the dome. Reversible.

## Manifesto, 760vh pinned
- Five exact statements, 86px, word by word scrub grey 45 percent to
  white, previous statement dims to 50 percent and shifts up.
- Inline dot globe 125px in statement one: WebGL rotating dot-matrix
  sphere, fbm continents, fresnel rim, scales in.
- Teal hand-drawn ellipse stroke-dash scrub around Distribution.
- Rolodex professions left (86px lines, 96px pitch, gradient mask)
  against fixed right phrase, scrubbed.
- Neon ring 410px with text wrapping both sides, expanding to a
  1200x410 capsule with three tinted portraits, gradient rim.
- Bracket frame walks supplies, orchestrates, those humans.
- Header hides through the manifesto.

## Implications
Cream dome with orange rim, heading 72px second line grey, copy,
black pill with rainbow glow shadow, torn-edge portrait.

## Team, 540vh pinned
Per person: card 550x700 enters, expands to fullscreen 40px inset
with minus 0.3 degree rotate, 260px outlined name and role marquee
scrolls behind the subject, name inverts via blend difference,
shrinks with WebGL barrel and velocity jelly warp (edges bow,
scroll-velocity shear). Theo reveals through an organic blob mask
in the same shader. Settles to two 460x575 cards, names 62px.
Card hover re-triggers jelly warp and barrel in the shader.
Jaka teal, Theo blue per the 2026-12-23 audit.

## Verticals
WebGL SDF metaballs: main ellipse plus two satellite lobes, gooey
merge, springs between columns (0.07 lerp per frame), image barrel
warped inside the mask, halftone grade. Dwell 1.8s or click expands
to fullscreen over 1s, scroll locks, heading flips via mix-blend
difference, Back to all contracts through the blob. Expanded state
has a refraction lens, diameter about 155px at right, radial offset
magnification with rim highlight, portrait in a right rect over the
solid field. Stationary cursor after Back does not re-expand.

## Menu, company, footer
Menu panel 500x563 centred, radius 24, violet top glow, 60px links
with rolodex roll hover, 28px small links, thumbnail strip 128x90
staggered entrance. Company statement 86px centred, torn edge.
Footer canvas: halftone mountain layers colour cycling violet to
blue about every 3.5s, pine silhouette, flock of 9 birds with
wing-flap cycle drifting across, giant serif 8x cropped at bottom.
Global animated film grain is a WebGL fragment overlay at 12fps.

## Verification
`node verify.mjs` frame sequence in screenshots/rebuild/: hero,
dissolve at 250, 750, 1450ms, menu, dome at 0.25 to 1.25vh,
manifesto statements, rolodex, ring, capsule, cream dome, team
stages, cards, hover warp, metaball hover and spring, expanded
lens, Back mid and after, footer, 1440 and 390 widths.
Headless SwiftShader renders far below real GPU speed, so lerped
scrub states lag in screenshots and timed checks can race the 4.2s
hero cycle and 1.8s dwell. Judge motion smoothness on a real GPU.
