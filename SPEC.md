# the8x.com replica, spec

Brief: 1 to 1 replica of https://the8x.com/ for the user's component study
system, overnight 2026-12-22. Built from the cloud browser analysis in
`~/workspace/8x-overnight/the8x-analysis.md` (viewport 1920x959) plus exact
visible copy from a text fetch of the page. No source, shaders or asset files
of the original were viewed or copied. Portraits are generated photographic replacements, named in DIFFERENCES.md.

## Stack and run
Vite + React, single page, no extra dependencies. WebGL rebuild 2026-12-23: hand-written shaders in src/shaders.js, helper src/gl.js, frame verification verify.mjs, screenshots/rebuild/.
`npm install`, `npm run dev` (127.0.0.1:5183), `npm run build`,
`npm run preview` (127.0.0.1:4183). `vercel.json` carries the Vite build and
dist output for the separate deployment step.

## Routes and anchors
Single page. `#manifesto`, `#team`, `#jobs` (implications and hiring zone).
Logo returns to `#top`. External: 8x.social/for-brands, 8x.business, 8x.sale,
8x.careers, jakabavdek.com, theobui.com, LinkedIn company page.

## Layout measurements (desktop, from analysis)
- Full bleed, no centred max width. Header padding 22px 56px, nav 15.5px,
  serif logo 38px centred, Manifesto and Team left, Jobs and Menu right.
- Hero 100vh inside a 250vh pinned wrap. Copy starts 100px left, top 17vh.
  Eyebrow 28px semibold. H1 condensed caps, clamp to 186px, line height 0.94,
  left 55 percent. Portrait right 45 percent, full height, glow behind.
  Vertical side text 13px bottom-up at left 34px. Lockup 30px condensed with
  serif 8x, descriptor 17px, black pill 132x48 fully rounded with faint
  rainbow sheen on the lower edge. Tabs bottom right, right aligned, 17px,
  white dot left of the active tab.
- Manifesto black #050505, 560vh pinned wrap. Statements up to 84px bold,
  dotted purple globe, Distribution in condensed caps to 118px with purple
  ellipse, job rolodex rows 92px, ring headline to 108px, capsule 62vw by
  35vh.
- Implications cream #EDEDE6, 230vh pinned wrap, heading condensed to 80px,
  torn edge teal portrait card right.
- Team cream, 430vh pinned wrap. Full screen colour slides, huge name to
  210px solid, role outlined with 2.5px stroke, settles to two cards about
  380x480 portrait art with condensed name 34px.
- Verticals three cream columns, 100vh, hairline dividers, labels condensed
  to 54px with serif 8x. Expanded panel full screen, heading condensed to
  128px top right, copy bottom left, circular inset right.
- Company cream, statement to 64px bold, purple halftone forest band 150px,
  giant serif 8x at 42vh. Footer cream, three columns, drifting birds.

## Colours (sampled by eye in analysis)
Social blue #0B5FA5 to #1273C4, glow cyan #3AB6E8. Business purple #5B2A86
to #7B3FA0, solid #6D28A8, glow pink #E86AA8. Sales teal #0A6E7E to #14919B,
solid #0A7E8C, glow #3FD2D8. Manifesto black #050505, cream #EDEDE6, ink
#111, orange rim #F97316 to #FB923C, ellipse and globe purple #8B5CF6, neon
ring cyan #22D3EE to purple #A855F7.

## Type
Anton for condensed display caps, Inter for body and nav, Playfair Display
for the serif 8x logo and giant footer mark. Exact original fonts unverified,
these are visual matches. Local screenshots fall back to system condensed
faces because the sandbox has no font network, judge type on the live link.

## Component inventory (for anatomy study)
Header (fixed, colour mode, hide mid manifesto), MenuOverlay (dim, black
rounded card, thumbnail strip, rolling big links), Hero (colour layers,
glow, side text, eyebrow, H1, lockup, descriptor, pill, portrait layers,
tabs), Figure (procedural duotone cut-out, three variants creator, speaker,
rep, halftone dot field, particle edge ring), BlackDome, ManifestoStage
(word reveal, dotted globe, distribution ellipse), JobRolodex, NeonRing
capsule with three tinted figures and stepping brackets, CreamDome with
orange rim, Implications copy and torn portrait, TeamSlide (solid name,
outlined role, figure), TeamCards, VerticalColumn with blob preview,
VerticalExpanded (liquid clip morph, flipping heading letters, circular
inset, Visit pill, Back), TornEdge wipe, Company statement, Forest band,
GiantLogo, Footer with drifting birds, Grain overlay.

## Verified copy
From the page text fetch: "Human orchestration for business outcomes",
"250k+ humans. 50+ countries.", "THE HUMAN COMPANY", Social descriptor
"Consumer brands. TikTok, Instagram, YouTube.", pill "8x.social",
"Implications are global and generational", "Every open role, at 8x and at
partner companies. We're hiring.", "See open roles", "Team", "Jaka Bavdek,
Co-founder, CEO", "Theo Bui, Co-founder, CTO". Job titles, vertical labels
and menu items from the analysis. Everything else is named in DIFFERENCES.md.
