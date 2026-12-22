import React, { useEffect, useMemo, useRef, useState } from 'react'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const phase = (p, a, b) => clamp((p - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
// seeded pseudo random so particles are stable between renders
const rnd = (seed) => { let x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x) }

/* bg gradients are sampled from each generated portrait's own background
   tint (edge strips averaged), so the feathered photo mask melts into a
   field of the same colour and no vertical band edge reads */
export const VERTICALS = [
  { id: 'social', label: 'Social', lockup: '8x SOCIAL', name: '8xSocial', desc: 'Consumer brands. TikTok, Instagram, YouTube.', pill: '8x.social', href: 'https://www.8x.social/for-brands',
    bg: 'linear-gradient(160deg,#012787 0%,#01329E 55%,#012C90 100%)', solid: '#01329E', glow: '#3AB6E8', light: '#BFE6F7', mid: '#2E8FC9', dark: '#06365E' },
  { id: 'business', label: 'Business', lockup: '8x BUSINESS', name: '8xBusiness', desc: 'A B2B creator marketplace.', pill: '8x.business', href: 'https://8x.business',
    bg: 'linear-gradient(100deg,#310A63 0%,#440D78 52%,#760D72 100%)', solid: '#440D78', glow: '#E86AA8', light: '#F3D3E6', mid: '#9B5BC4', dark: '#2E1450' },
  { id: 'sales', label: 'Sales', lockup: '8x SALES', name: '8xSales', desc: 'A remote sales floor.', pill: '8x.sale', href: 'https://8x.sale/',
    bg: 'linear-gradient(160deg,#015761 0%,#004F59 55%,#004952 100%)', solid: '#004F59', glow: '#3FD2D8', light: '#C4F0EE', mid: '#25A8B2', dark: '#043D47' },
]
const JOBS = ['Marketers', 'Recruiters', 'Sellers', 'Editors', 'Analysts', 'Jobs', 'Writers', 'Designers', 'Engineers']

/* Generated photographic duotone portraits, replacements named in
   DIFFERENCES.md. Files verified against their names before wiring:
   social = creator with phone and ring light on blue, business = speaker
   with bold glasses on purple, sales = headset rep on teal. */
const PHOTOS = {
  social: { src: '/generated/social.webp', alt: 'Creator holding a phone with a ring light, blue duotone portrait' },
  business: { src: '/generated/business.webp', alt: 'Speaker with bold glasses gesturing on stage, purple duotone portrait' },
  sales: { src: '/generated/sales.webp', alt: 'Sales rep with headset pointing with a pen, teal duotone portrait' },
}
/* crop: object-position and scale per placement, so the same portrait can be
   reused (team slides and cards) without reading as the identical frame */
const CROPS = {
  hero:     { social: ['58% 16%', 1.02], business: ['64% 12%', 1.02], sales: ['60% 14%', 1.02] },
  expanded: { social: ['56% 14%', 1.05], business: ['62% 10%', 1.05], sales: ['58% 12%', 1.05] },
  inset:    { social: ['52% 20%', 1.55], business: ['68% 14%', 1.6],  sales: ['62% 16%', 1.6] },
  capsule:  { social: ['54% 18%', 1.35], business: ['68% 13%', 1.4],  sales: ['63% 15%', 1.4] },
  slide:    { social: ['56% 14%', 1.08], business: ['66% 10%', 1.12], sales: ['62% 12%', 1.12] },
  card:     { social: ['54% 16%', 1.3],  business: ['70% 9%', 1.38],  sales: ['66% 11%', 1.38] },
  torn:     { social: ['56% 16%', 1.15], business: ['66% 12%', 1.15], sales: ['62% 14%', 1.18] },
  blob:     { social: ['56% 15%', 1.12], business: ['66% 11%', 1.12], sales: ['62% 13%', 1.12] },
  thumb:    { social: ['56% 18%', 1.25], business: ['68% 13%', 1.3],  sales: ['63% 15%', 1.3] },
}
const BLENDED = new Set(['hero', 'expanded', 'slide', 'capsule'])
export function Photo({ v, crop = 'hero', className = '' }) {
  const photo = PHOTOS[v.id]
  const [pos, scale] = (CROPS[crop] || CROPS.hero)[v.id]
  return (
    <div className={`photo photo-${crop} ${BLENDED.has(crop) ? 'photo-blend' : ''} ${className}`} style={{ '--glow': v.glow }}>
      <img src={photo.src} alt={photo.alt} draggable="false"
        style={{ objectPosition: pos, transform: `scale(${scale})`, transformOrigin: pos }} />
      <span className="photo-particles" aria-hidden="true" />
    </div>
  )
}

/* Organic liquid blob clip: wobbling radius around a centre that travels
   from the column base to screen centre. Wobble peaks mid-morph and settles
   to zero when fully open so every corner is covered. */
export function blobClip(progress, originXPct) {
  const w = typeof innerWidth !== 'undefined' ? innerWidth : 1920
  const h = typeof innerHeight !== 'undefined' ? innerHeight : 959
  const e = progress < 0.5 ? 4 * progress ** 3 : 1 - ((-2 * progress + 2) ** 3) / 2
  const cx = lerp((originXPct / 100) * w, w / 2, e)
  const cy = lerp(h * 0.9, h / 2, e)
  const cover = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.06
  const R = Math.max(0.01, lerp(0, cover, e))
  const amp = 0.16 * Math.sin(Math.PI * clamp(progress))
  const pts = []
  const N = 72
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2
    const r = R * (1 + amp * Math.sin(3 * t + progress * 7) + amp * 0.55 * Math.sin(5 * t - progress * 5 + 1.3))
    pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.92])
  }
  return `path('${pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} Z')`
}

function Words({ text, p, className = '' }) {
  const words = text.split(' ')
  return <p className={`words ${className}`}>{words.map((w, i) => {
    const t = phase(p, i / words.length, (i + 1.6) / words.length)
    return <span key={i} style={{ opacity: lerp(0.42, 1, t), color: t > 0.55 ? '#fff' : '#9a9a9a' }}>{w} </span>
  })}</p>
}

function Globe({ p }) {
  const s = lerp(0.7, 1.15, p)
  return (
    <svg className="globe" viewBox="0 0 200 200" style={{ transform: `scale(${s}) rotate(${p * 40}deg)`, opacity: phase(p, 0, 0.3) }}>
      <defs><pattern id="gdot" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.4" fill="#8B5CF6" /></pattern></defs>
      <circle cx="100" cy="100" r="86" fill="url(#gdot)" opacity="0.85" />
      {[30, 58, 86].map(r => <ellipse key={r} cx="100" cy="100" rx={r} ry="86" fill="none" stroke="#8B5CF6" strokeWidth="1.4" opacity="0.6" />)}
      {[-52, -26, 0, 26, 52].map(y => <ellipse key={y} cx="100" cy={100 + y} rx={Math.sqrt(Math.max(0, 86 * 86 - y * y))} ry="14" fill="none" stroke="#8B5CF6" strokeWidth="1.2" opacity="0.5" />)}
    </svg>
  )
}

const BIRDS = Array.from({ length: 14 }, (_, i) => ({ top: 4 + rnd(i) * 46, dur: 46 + rnd(i + 9) * 50, delay: -rnd(i + 20) * 70, s: 0.6 + rnd(i + 4) * 1.1 }))

export default function App() {
  const [idx, setIdx] = useState(0)
  const [prev, setPrev] = useState(null)
  const [menu, setMenu] = useState(false)
  const [hoverCol, setHoverCol] = useState(null)
  const [expanded, setExpanded] = useState(null) // {i, open}
  const [expP, setExpP] = useState(0) // blob morph progress 0..1
  const expPRef = useRef(0)
  const [prog, setProg] = useState({})
  const [header, setHeader] = useState({ mode: 'light', hidden: false })
  const dwell = useRef(null)
  const suppressHover = useRef(false) // after Back, stationary cursor must not re-expand
  const cycleKey = useRef(0)
  const [, force] = useState(0)

  const goVertical = (n) => {
    setIdx(cur => { if (n !== cur) setPrev(cur); return n })
    cycleKey.current++; force(x => x + 1)
  }
  useEffect(() => {
    const t = setInterval(() => setIdx(cur => { setPrev(cur); return (cur + 1) % 3 }), 7000)
    return () => clearInterval(t)
  }, [cycleKey.current])
  useEffect(() => { if (prev === null) return; const t = setTimeout(() => setPrev(null), 1500); return () => clearTimeout(t) }, [prev])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const vh = innerHeight, out = {}
      document.querySelectorAll('[data-prog]').forEach(el => {
        const r = el.getBoundingClientRect()
        out[el.dataset.prog] = clamp(-r.top / Math.max(1, r.height - vh))
        out[el.dataset.prog + 'Top'] = r.top
        out[el.dataset.prog + 'Bot'] = r.bottom
      })
      setProg(out)
      const mp = out.manifesto ?? 0
      const creamZone = (out.implications ?? 0) > 0.55 || (out.verticalsTop ?? 1e9) < vh * 0.6 || (out.companyTop ?? 1e9) < vh * 0.6
      setHeader({ mode: creamZone && (out.hero ?? 0) > 0.9 ? 'dark' : 'light', hidden: mp > 0.06 && mp < 0.94 && (out.manifestoTop ?? 0) <= 0 && (out.manifestoBot ?? 0) > vh })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  const openVertical = (i) => { clearTimeout(dwell.current); setHoverCol(null); setExpanded({ i, open: true }) }
  const closeVertical = () => { suppressHover.current = true; setHoverCol(null); clearTimeout(dwell.current); setExpanded(e => e && { ...e, open: false }); setTimeout(() => { setExpanded(null); expPRef.current = 0; setExpP(0) }, 1080) }
  /* drive the liquid blob morph, forward on open, reverse on Back */
  useEffect(() => {
    if (!expanded) return
    const target = expanded.open ? 1 : 0
    const from = expPRef.current
    const dur = Math.max(1, 1000 * Math.abs(target - from))
    const start = performance.now()
    let raf
    const tick = (now) => {
      const t = clamp((now - start) / dur)
      const val = lerp(from, target, t)
      expPRef.current = val; setExpP(val)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [expanded])
  const onColEnter = (i) => { if (suppressHover.current) return; setHoverCol(i); clearTimeout(dwell.current); dwell.current = setTimeout(() => openVertical(i), 800) }
  const onColLeave = () => { suppressHover.current = false; setHoverCol(null); clearTimeout(dwell.current) }

  const v = VERTICALS[idx]
  const heroP = prog.hero ?? 0, manP = prog.manifesto ?? 0, impP = prog.implications ?? 0, teamP = prog.team ?? 0, compP = prog.company ?? 0
  const domeIn = phase(heroP, 0.25, 1)
  const rolodexP = phase(manP, 0.38, 0.62)
  const activeJob = Math.min(JOBS.length - 1, Math.floor(rolodexP * JOBS.length))
  const ringP = phase(manP, 0.62, 0.88)
  const bracketStep = Math.floor(phase(manP, 0.66, 0.95) * 3)
  const teamSlide = (a, b) => phase(teamP, a, b)
  const cardsP = phase(teamP, 0.78, 0.97)

  return (
    <div className="page">
      <div className="grain" aria-hidden="true" />
      <header className={`header ${header.mode} ${header.hidden ? 'hidden' : ''} ${expanded ? 'over-expanded' : ''}`}>
        <nav className="header-left"><a href="#manifesto">Manifesto</a><a href="#team">Team</a></nav>
        <a className="logo" href="#top" aria-label="8x home">8x</a>
        <nav className="header-right"><a href="#jobs">Jobs</a><button onClick={() => setMenu(true)}>Menu</button></nav>
      </header>

      {menu && (
        <div className="menu-dim" onClick={() => setMenu(false)}>
          <div className="menu-card" onClick={e => e.stopPropagation()} role="dialog" aria-label="Menu">
            <div className="menu-marquee" aria-hidden="true">{VERTICALS.concat(VERTICALS).map((x, i) => <span key={i} style={{ background: x.bg }}><Photo v={x} crop="thumb" /></span>)}</div>
            <nav className="menu-links">
              {VERTICALS.map(x => <a key={x.id} className="menu-big" href={x.href} target="_blank" rel="noreferrer"><span>{x.label.toUpperCase()}</span></a>)}
              <a href="#manifesto" onClick={() => setMenu(false)}>Manifesto</a>
              <a href="#team" onClick={() => setMenu(false)}>Team</a>
              <a href="#jobs" onClick={() => setMenu(false)}>Jobs</a>
              <button onClick={() => setMenu(false)}>Close</button>
            </nav>
          </div>
        </div>
      )}

      {/* HERO, pinned, black dome rises scroll scrubbed */}
      <section id="top" className="hero-wrap" data-prog="hero">
        <div className="sticky hero">
          {VERTICALS.map((x, i) => <div key={x.id} className="hero-bg" style={{ background: x.bg, opacity: i === idx ? 1 : 0 }} />)}
          <div className="hero-glow" style={{ background: `radial-gradient(circle at 72% 42%, ${v.glow}2e, transparent 42%)` }} />
          <div className="hero-content scrub" style={{ transform: `translateY(${-140 * domeIn}px)`, opacity: 1 - phase(heroP, 0.45, 0.9), filter: `blur(${phase(heroP, 0.5, 1) * 6}px)` }}>
            <p className="hero-side">Human orchestration for business outcomes</p>
            <div className="hero-copy">
              <p className="eyebrow">250k+ humans. 50+ countries.</p>
              <h1>THE HUMAN<br />COMPANY</h1>
              <div className="hero-lockup" key={v.id}>
                <p className="lockup"><span className="serif">8x</span> {v.label.toUpperCase()}</p>
                <p className="descriptor">{v.desc}</p>
                <a className="pill" href={v.href} target="_blank" rel="noreferrer">{v.pill}</a>
              </div>
            </div>
            <div className="hero-portrait">
              {prev !== null && prev !== idx && <div className="portrait-layer dissolving"><Photo v={VERTICALS[prev]} crop="hero" /></div>}
              <div className="portrait-layer resolving" key={idx}><Photo v={v} crop="hero" /></div>
            </div>
            <div className="hero-tabs" role="tablist" aria-label="Verticals">
              {VERTICALS.map((x, i) => (
                <button key={x.id} role="tab" aria-selected={i === idx} className={i === idx ? 'active' : ''} onClick={() => goVertical(i)}>
                  {i === idx && <span className="tab-dot" />}{x.label}
                </button>
              ))}
            </div>
          </div>
          <div className="dome black-dome scrub" style={{ transform: `translate(-50%, ${lerp(80, 6, domeIn)}%)` }} />
        </div>
      </section>

      {/* MANIFESTO */}
      <section id="manifesto" className="manifesto-wrap" data-prog="manifesto">
        <div className="sticky manifesto">
          <div className="man-stage" style={{ opacity: 1 - phase(manP, 0.3, 0.42), transform: `translateY(${-60 * phase(manP, 0.3, 0.42)}px)` }}>
            <Words text="Human orchestration for business outcomes." p={phase(manP, 0, 0.14)} className="man-big" />
            <div className="man-row">
              <Words text="250k+ humans. 50+ countries." p={phase(manP, 0.1, 0.24)} className="man-mid" />
              <Globe p={phase(manP, 0.08, 0.3)} />
            </div>
            <p className="distribution">
              <span className="dist-word">Distribution
                <svg viewBox="0 0 420 130" preserveAspectRatio="none"><ellipse cx="210" cy="65" rx="200" ry="56" pathLength="100"
                  style={{ strokeDashoffset: 100 - phase(manP, 0.16, 0.34) * 100 }} /></svg>
              </span>
            </p>
          </div>

          <div className="rolodex" style={{ opacity: phase(manP, 0.36, 0.44) * (1 - phase(manP, 0.6, 0.68)) }}>
            <div className="rolodex-stack" style={{ transform: `translateY(${-(activeJob + (rolodexP * JOBS.length % 1)) * 92}px)` }}>
              {JOBS.map((j, i) => <p key={j} className={i === activeJob ? 'job active' : 'job'}>{i === activeJob ? `[ ${j} ]` : j}</p>)}
            </div>
          </div>

          <div className="ring-stage" style={{ opacity: phase(manP, 0.62, 0.72) }}>
            <h2 className="ring-headline">
              {['THE', 'HUMAN', 'COMPANY'].map((w, i) => <span key={w} className={bracketStep === i ? 'bracketed' : ''}>{bracketStep === i ? `[ ${w} ]` : w} </span>)}
            </h2>
            <div className="neon-ring" style={{
              width: `${lerp(240, Math.min(innerWidth * 0.62, 1180), ringP)}px`,
              height: `${lerp(240, innerHeight * 0.35, ringP)}px`,
              borderColor: ringP < 0.5 ? '#22D3EE' : '#A855F7',
              boxShadow: `0 0 42px ${ringP < 0.5 ? '#22D3EE88' : '#A855F788'}, inset 0 0 42px #A855F755`,
            }}>
              {VERTICALS.map((x, i) => (
                <div key={x.id} className="capsule-person" style={{ opacity: phase(ringP, 0.25 + i * 0.18, 0.55 + i * 0.18), background: `radial-gradient(circle at 50% 30%, ${x.glow}55, transparent 70%)` }}>
                  <Photo v={x} crop="capsule" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* IMPLICATIONS, orange rimmed cream dome */}
      <section id="jobs" className="implications-wrap" data-prog="implications">
        <div className="sticky implications">
          <div className="dome cream-dome scrub" style={{ transform: `translate(-50%, ${lerp(80, 6, phase(impP, 0, 0.55))}%)` }}>
            <div className="orange-rim" style={{ opacity: Math.sin(phase(impP, 0, 0.55) * Math.PI) }} />
          </div>
          <div className="implications-copy" style={{ opacity: phase(impP, 0.42, 0.62), transform: `translateY(${lerp(50, 0, phase(impP, 0.42, 0.62))}px)` }}>
            <h2>Implications are global<br />and generational</h2>
            <p>Every open role, at 8x and at partner companies. <strong>We&rsquo;re hiring.</strong></p>
            <a className="pill dark" href="https://www.8x.careers" target="_blank" rel="noreferrer">See open roles</a>
          </div>
          <div className="torn-portrait" style={{ opacity: phase(impP, 0.5, 0.7), transform: `translateY(${lerp(80, 0, phase(impP, 0.5, 0.75))}px) rotate(2deg)` }}>
            <Photo v={VERTICALS[2]} crop="torn" />
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section id="team" className="team-wrap" data-prog="team">
        <div className="sticky team">
          <h2 className="team-heading" style={{ opacity: 1 - phase(teamP, 0.06, 0.18) }}>Team</h2>
          {[
            { name: 'Theo Bui', role: 'Co-founder, CTO', v: VERTICALS[2], variant: 2, a: 0.12, b: 0.34, out: 0.44 },
            { name: 'Jaka Bavdek', role: 'Co-founder, CEO', v: VERTICALS[1], variant: 1, a: 0.44, b: 0.62, out: 0.8 },
          ].map((person) => {
            const inn = teamSlide(person.a, person.b), out = teamSlide(person.out, person.out + 0.14)
            const s = lerp(0.55, 1, inn) * lerp(1, 0.32, out)
            return (
              <div key={person.name} className="team-slide scrub" style={{
                background: person.v.bg, opacity: inn * (1 - phase(out, 0.35, 0.8)),
                transform: `translate(-50%,-50%) scale(${s})`, borderRadius: `${lerp(48, 0, inn) + out * 40}px`,
                zIndex: person.a > 0.3 ? 3 : 2,
              }}>
                <p className="team-huge solid" style={{ transform: `translateX(${lerp(12, -14, inn)}%)` }}>{person.name}</p>
                <p className="team-huge outline" style={{ transform: `translateX(${lerp(-14, 10, inn)}%)` }}>{person.role}</p>
                <div className="team-figure"><Photo v={person.v} crop="slide" /></div>
              </div>
            )
          })}
          <div className="team-cards" style={{ opacity: cardsP, transform: `translateY(${lerp(70, 0, cardsP)}px)`, pointerEvents: cardsP > 0.7 ? 'auto' : 'none' }}>
            <h2>Team</h2>
            <div className="cards-row">
              {[
                { name: 'Jaka Bavdek', role: 'Co-founder, CEO', v: VERTICALS[1], variant: 1, href: 'https://jakabavdek.com' },
                { name: 'Theo Bui', role: 'Co-founder, CTO', v: VERTICALS[2], variant: 2, href: 'https://www.theobui.com' },
              ].map(p => (
                <a key={p.name} className="team-card" href={p.href} target="_blank" rel="noreferrer">
                  <div className="team-card-art" style={{ background: p.v.bg }}><Photo v={p.v} crop="card" /></div>
                  <p className="team-card-name">{p.name}</p><p className="team-card-role">{p.role}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* THREE VERTICALS */}
      <section className="verticals" data-prog="verticals">
        <h2 className="verticals-heading" style={{ opacity: expanded ? 1 - phase(expP, 0, 0.35) : 1 }}>
          Three verticals. One network.
        </h2>
        {VERTICALS.map((x, i) => (
          <article key={x.id} className="vertical-col" onMouseEnter={() => onColEnter(i)} onMouseLeave={onColLeave} onClick={() => openVertical(i)}>
            <p className="vertical-label"><span className="serif">8x</span>{x.label}</p>
            <p className="vertical-desc">{x.desc}</p>
            <div className={`blob-preview ${hoverCol === i && !expanded ? 'show' : ''}`} aria-hidden={hoverCol !== i} style={{ background: x.bg }}>
              <Photo v={x} crop="blob" />
            </div>
          </article>
        ))}
      </section>

      {expanded && (() => {
        const x = VERTICALS[expanded.i]
        const originX = [16, 50, 84][expanded.i]
        const clip = blobClip(expP, originX)
        const heading = (cls, hidden) => (
          <h2 className={`expanded-heading ${cls}`} aria-label={hidden ? undefined : x.name} aria-hidden={hidden || undefined}>
            {x.name.split('').map((c, i) => <span key={i}>{c}</span>)}
          </h2>
        )
        return (
          <>
            <section className="vertical-expanded" style={{ background: x.bg, clipPath: clip }}>
              <div className="expanded-copy" style={{ opacity: phase(expP, 0.5, 0.85), transform: `translateY(${lerp(36, 0, phase(expP, 0.5, 0.9))}px)` }}>
                <p className="lockup"><span className="serif">8x</span> {x.label.toUpperCase()}</p>
                <p className="descriptor">{x.desc}</p>
                <div className="expanded-actions">
                  <a className="pill" href={x.href} target="_blank" rel="noreferrer">Visit {x.pill}</a>
                  <button className="back-btn" onClick={closeVertical}>Back</button>
                </div>
              </div>
              <div className="expanded-figure" style={{ opacity: phase(expP, 0.3, 0.75) }}><Photo v={x} crop="expanded" /></div>
              <div className="expanded-inset" style={{ background: `radial-gradient(circle at 40% 30%, ${x.glow}, ${x.dark})`, opacity: phase(expP, 0.55, 0.9) }}>
                <Photo v={x} crop="inset" />
              </div>
            </section>
            {/* Heading colour flip without blend modes: black base heading over
                the cream columns, identical white heading clipped to the exact
                blob shape, so letters flip where the panel passes under them */}
            <div className="expanded-heading-layer" aria-hidden="false">
              {heading('is-black', false)}
              <div className="expanded-heading-clip" style={{ clipPath: clip }} aria-hidden="true">
                {heading('is-white', true)}
              </div>
            </div>
          </>
        )
      })()}

      {/* COMPANY + FOOTER, torn paper wipe */}
      <section className="company-wrap" data-prog="company">
        <svg className="torn-edge scrub" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"
          style={{ transform: `translateY(${lerp(-70, 0, phase(compP, 0, 0.25))}px)` }}>
          <path d="M0 90 L0 38 L60 22 L130 44 L210 18 L300 40 L390 24 L470 48 L560 20 L650 42 L740 16 L830 44 L920 24 L1010 48 L1100 20 L1190 42 L1280 18 L1360 40 L1440 26 L1440 90 Z" fill="#EDEDE6" />
        </svg>
        <div className="company">
          <p className="company-statement">We find, vet and pay the people behind marketing and sales.</p>
          <div className="forest" aria-hidden="true">
            {Array.from({ length: 90 }, (_, i) => (
              <span key={i} style={{ left: `${rnd(i) * 100}%`, height: `${34 + rnd(i + 50) * 74}px`, opacity: 0.25 + rnd(i + 8) * 0.65, animationDelay: `${rnd(i + 3) * 4}s` }} />
            ))}
          </div>
          <p className="giant-logo serif">8x</p>
        </div>
        <footer className="footer">
          <div className="birds" aria-hidden="true">
            {BIRDS.map((b, i) => (
              <svg key={i} className="bird" viewBox="0 0 40 16" style={{ top: `${b.top}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, width: `${26 * b.s}px` }}>
                <path d="M2 12 Q11 2 20 11 Q29 2 38 12" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            ))}
          </div>
          <p className="footer-tagline">Human orchestration for business outcomes.</p>
          <div className="footer-cols">
            <div><h3>Company</h3><a href="#manifesto">Manifesto</a><a href="#team">Team</a><a href="#jobs">Jobs</a></div>
            <div><h3>Verticals</h3>{VERTICALS.map(x => <a key={x.id} href={x.href} target="_blank" rel="noreferrer">{x.name}</a>)}</div>
            <div><h3>Follow</h3><a href="https://www.linkedin.com/company/8x-human" target="_blank" rel="noreferrer">LinkedIn</a></div>
          </div>
          <p className="copyright">© 2026 8x</p>
        </footer>
      </section>
    </div>
  )
}
