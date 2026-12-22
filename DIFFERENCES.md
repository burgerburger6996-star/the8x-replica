# the8x.com replica, honest differences, WebGL rebuild 2026-12-23

Not identical, and not claimed done. Counted against the 28 animation
systems in the gap audit.

## Animation count: 28 systems
Present with real technique: 24. Present but materially approximate: 4.
Missing outright: 0.

Present: lerped scrub architecture, type geometry, hero cycle 4.2s
staged, portrait noise dissolve shader, glow field, dome scrub,
dome rim shader, word scrub, dot globe shader, ellipse draw,
rolodex, ring text wrap, capsule, bracket walk, implications,
team expand marquee shrink warp, torn edges, metaball hover,
dwell expand heading flip, lens refraction, halftone grade,
company statement, footer birds and colour cycle, footer geometry,
menu panel, menu hover roll, nav chrome, grain post texture.

Approximate, named plainly:
1. Team warp is barrel plus velocity shear plus jelly wobble in one
   shader, not a measured replica of their plane distortion. Name
   blend difference turns pinkish over teal where the original
   inverts cleaner. Portrait crops are generated replacements, not
   likenesses, faces can sit behind the huge name.
2. Capsule portraits are DOM photos with feather masks, not the
   particle-dissolve shader. Ring portrait is the social photo.
3. Metaball field is three inverse-square lobes, close in feel, not
   their exact SDF. Hover blob can cover column labels, original
   travelling ellipse geometry is estimated.
4. Manifesto statement staging overlaps previous and current lines;
   exact original line choreography and pin lengths are estimates.
   Professions list mixes audited roles with earlier job titles.

## Replaced assets
Three generated photographic duotone portraits in public/generated:
social.webp creator with ring light blue, business.webp speaker
purple, sales.webp headset rep teal. Used in hero dissolve, capsule,
team slides and cards (Jaka reuses business, Theo reuses sales,
retinted teal and blue per audit, not likenesses), verticals
metaball and expanded panels, menu thumbnails, torn portrait.
Serif logo, giant footer 8x, birds, mountains, pines recreated.

## Copy
Exact manifesto statements from the 2026-12-23 audit. Hero,
implications and team copy from earlier fetch. Business and Sales
descriptors from 8x careers about page, not verified on the8x.com.
Company statement is a reconstruction. Expanded panels carry label,
descriptor, Visit and Back only.

## Other gaps
Fonts are visual matches, Anton and Inter self hosted, serif falls
back to Georgia. Hex values sampled by eye, background fields
darkened after screenshot check. Mobile is our adaptation, original
mobile not inspected, verified 390px overflow zero only. Keyboard
focus and reduced motion are partial. Headless SwiftShader
verification runs far below real GPU speed: screenshots lag lerped
states, two timed checks raced the hero cycle and dwell in the
first verify run, targeted re-verify passed expand, Back and zero
overflow at 1920, 1440 and 390. Real hardware smoothness unjudged.

## Verified locally 2026-12-23
Build passes, dist JS 254kB. Frame sequence screenshots in
screenshots/rebuild/ 01 to 45: dissolve mid-frame shows both
portraits with particle erosion and halftone, dome rim and stitch
visible, menu panel measured 500x563, expanded lens and portrait
rect correct after fix, Back unmounts with no stationary re-expand,
overflow 0 at 1920, 1440 and 390. Bugs caught by screenshot check
and fixed: texture cache shared across GL contexts (black portrait),
upside-down metaball image, anamorphic expanded portrait, capsule
person slicing, bracket including the word and, dim globe.
