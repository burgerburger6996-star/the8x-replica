import React, { useEffect, useRef, useState } from 'react'
import { useGLCanvas, hex, mix3 } from './gl.js'
import { HERO_FRAG, DOME_FRAG, TEAM_FRAG, VERT_FRAG, GRAIN_FRAG, GLOBE_FRAG } from './shaders.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const phase = (p, a, b) => clamp((p - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
const ease = t => t < .5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2
const rnd = (seed) => { let x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x) }

export const VERTICALS = [
  { id: 'social', label: 'Social', name: '8xSocial', desc: 'Consumer brands. TikTok, Instagram, YouTube.', pill: '8x.social', href: 'https://www.8x.social/for-brands',
    bgA: '#0E63B0', bgB: '#083F73', solid: '#0B5FA5', glow: '#3AB6E8', dark: '#04263F', mid: '#1273C4', light: '#D6F0FF' },
  { id: 'business', label: 'Business', name: '8xBusiness', desc: 'A B2B creator marketplace.', pill: '8x.business', href: 'https://8x.business',
    bgA: '#5E2A8C', bgB: '#3E1666', solid: '#6D28A8', glow: '#E86AA8', dark: '#24093F', mid: '#7B3FA0', light: '#F6D9EE' },
  { id: 'sales', label: 'Sales', name: '8xSales', desc: 'A remote sales floor.', pill: '8x.sale', href: 'https://8x.sale/',
    bgA: '#0E7E8C', bgB: '#064E5C', solid: '#0A7E8C', glow: '#3FD2D8', dark: '#03303A', mid: '#14919B', light: '#D2F5F2' },
]
const PHOTO_SRC = VERTICALS.map(v => `/generated/${v.id}.webp`)
const STATEMENTS = [
  'AI is changing the world',
  'Work is becoming distributed',
  'Distribution is becoming automated',
  'Humans are becoming more valuable and more bottlenecked',
  '8x supplies and orchestrates those humans',
]
const PROFESSIONS = ['Social creators', 'Business operators', 'Sales reps', 'Marketers', 'Recruiters', 'Editors', 'Analysts', 'Writers', 'Designers', 'Engineers']

function Photo({ v, className = '', pos = '60% 14%' }) {
  return <div className={`photo ${className}`}><img src={`/generated/${v.id}.webp`} alt="" draggable="false" style={{ objectPosition: pos }} /></div>
}

function Grain() {
  const ref = useGLCanvas(GRAIN_FRAG, () => ({}))
  return <canvas ref={ref} className="grain-gl" aria-hidden="true" data-always="1" data-scale="0.5" data-fps="12" />
}

function Dome({ apex, fill, rim, rimWidth, alpha = 1 }) {
  const ref = useGLCanvas(DOME_FRAG, () => ({
    uFill: hex(fill), uRim: hex(rim), uApex: apex,
    uRadius: 2200 * Math.min(innerWidth / 1920, 1.15), uRimWidth: rimWidth, uAlpha: alpha,
  }))
  return <canvas ref={ref} className="dome-gl" aria-hidden="true" />
}

function Globe({ p }) {
  const ref = useGLCanvas(GLOBE_FRAG, t => ({ uRot: t * 0.25 + p * 2.2, uColor: hex('#8B5CF6') }))
  return <canvas ref={ref} className="globe-gl" aria-hidden="true" style={{ transform: `scale(${lerp(.8, 1, phase(p, 0, .5))})`, opacity: .35 + .65 * phase(p, 0, .25) }} />
}

function TeamPlane({ v, warp, vel, blob, hover, crop = [0.17, 0.03], aspect = 0.8 }) {
  const ref = useGLCanvas(TEAM_FRAG, t => ({
    uWarp: warp, uVel: vel, uBlob: blob, uHover: hover,
    uDark: hex(v.dark), uMid: hex(v.mid), uLight: hex(v.light), uCrop: crop,
    uCropW: aspect >= 0.667 ? 1 : aspect / 0.667, uCropH: aspect >= 0.667 ? 0.667 / aspect : 1,
  }), [`/generated/${v.id}.webp`])
  return <canvas ref={ref} className="team-gl" aria-hidden="true" />
}

function Birds() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d')
    let raf, dead = false
    const flock = Array.from({ length: 9 }, (_, i) => ({
      ox: (i % 3) * 46 + rnd(i) * 30, oy: Math.floor(i / 3) * 34 + rnd(i + 9) * 22,
      s: 15 + rnd(i + 4) * 15, ph: rnd(i + 7) * 6.28,
    }))
    const draw = (now) => {
      if (dead) return
      raf = requestAnimationFrame(draw)
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      const W = canvas.clientWidth, H = canvas.clientHeight
      if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H)
      const t = now / 1000
      // halftone mountain layers, colour cycling violet to blue every ~3.5s
      const cyc = (Math.sin(t * Math.PI * 2 / 7) + 1) / 2
      for (let layer = 0; layer < 3; layer++) {
        const base = H * (0.52 + layer * 0.13)
        for (let x = 0; x < W; x += 13) {
          const ridge = base - (Math.sin(x * .004 + layer * 2.1) * 46 + Math.sin(x * .011 + layer) * 22 + 60)
          for (let y = ridge; y < H; y += 13) {
            const a = 0.10 + layer * 0.10 + (y - ridge) / H * 0.25
            ctx.fillStyle = `rgba(${Math.round(lerp(124, 37, cyc))},${Math.round(lerp(58, 99, cyc))},${Math.round(lerp(237, 235, cyc))},${a})`
            ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.29); ctx.fill()
          }
        }
      }
      // pine forest silhouette
      ctx.fillStyle = '#1B1035'
      for (let x = -10; x < W + 10; x += 17) {
        const h = 52 + rnd(x) * 58, w = 15 + rnd(x + 3) * 12
        ctx.beginPath()
        ctx.moveTo(x, H); ctx.lineTo(x + w / 2, H - h); ctx.lineTo(x + w, H); ctx.closePath(); ctx.fill()
      }
      // flock: drifts across, wings flap
      const fx = ((t * 34) % (W + 420)) - 210
      const fy = H * 0.30 + Math.sin(t * .5) * 26
      ctx.strokeStyle = '#111'; ctx.lineCap = 'round'
      flock.forEach(b => {
        const flap = Math.sin(t * 9 + b.ph) * b.s * 0.42
        const x = fx + b.ox, y = fy + b.oy + Math.sin(t * 2 + b.ph) * 4
        ctx.lineWidth = 2.2
        ctx.beginPath()
        ctx.moveTo(x - b.s, y + flap); ctx.quadraticCurveTo(x - b.s * .4, y - b.s * .34, x, y)
        ctx.quadraticCurveTo(x + b.s * .4, y - b.s * .34, x + b.s, y + flap)
        ctx.stroke()
      })
    }
    raf = requestAnimationFrame(draw)
    return () => { dead = true; cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={ref} className="birds-gl" aria-hidden="true" />
}

export default function App() {
  const [idx, setIdx] = useState(0)
  const [menu, setMenu] = useState(false)
  const [hoverCol, setHoverCol] = useState(null)
  const [hoverCard, setHoverCard] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [expP, setExpP] = useState(0)
  const [prog, setProg] = useState({})
  const [header, setHeader] = useState({ mode: 'light', hidden: false })
  const heroRef = useRef({ from: 0, to: 0, start: -1e9 })
  const cycleKey = useRef(0)
  const [, force] = useState(0)
  const dwell = useRef(null)
  const suppressHover = useRef(false)
  const suppressPoint = useRef(null)
  const pointerRef = useRef(null)
  const hoverRef = useRef(null)
  const expandedRef = useRef(null)
  const showRef = useRef(0)
  const expPRef = useRef(0)
  const ballRef = useRef({ x: innerWidth / 2, y: innerHeight * 0.70, tx: innerWidth / 2, ty: innerHeight * 0.70, t: 0 })
  const velRef = useRef(0)

  const goVertical = (n) => {
    if (n === idx) return
    heroRef.current = { from: idx, to: n, start: performance.now() }
    setIdx(n); cycleKey.current++; force(x => x + 1)
  }
  useEffect(() => {
    const t = setInterval(() => {
      setIdx(cur => {
        const n = (cur + 1) % 3
        heroRef.current = { from: cur, to: n, start: performance.now() }
        return n
      })
    }, 4200)
    return () => clearInterval(t)
  }, [cycleKey.current])

  /* smooth lerped scroll: displayed progress chases target at 0.09/frame */
  useEffect(() => {
    const target = { current: {} }
    const shown = { current: {} }
    let raf = 0, lastY = scrollY
    const measure = () => {
      const vh = innerHeight, out = {}
      document.querySelectorAll('[data-prog]').forEach(el => {
        const r = el.getBoundingClientRect()
        out[el.dataset.prog] = clamp(-r.top / Math.max(1, r.height - vh), -0.25, 1)
        out[el.dataset.prog + 'Top'] = r.top
        out[el.dataset.prog + 'Bot'] = r.bottom
      })
      target.current = out
      velRef.current = velRef.current * 0.8 + clamp((scrollY - lastY) / 60, -1, 1) * 0.2
      lastY = scrollY
    }
    let lastT = performance.now()
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const now = performance.now()
      const alpha = 1 - Math.exp(-(now - lastT) / 180) // frame-rate independent lerp, ~0.09 at 60fps
      lastT = now
      let dirty = false
      for (const k in target.current) {
        const cur = shown.current[k] ?? target.current[k]
        const next = cur + (target.current[k] - cur) * alpha
        const px = k.endsWith('Top') || k.endsWith('Bot')
        if (Math.abs(next - cur) > (px ? 1 : 0.0004)) dirty = true
        shown.current[k] = Math.abs(target.current[k] - next) < (px ? 0.6 : 0.0004) ? target.current[k] : next
      }
      if (dirty) {
        setProg({ ...shown.current })
        const out = shown.current, vh = innerHeight
        const mp = out.manifesto ?? 0
        const creamZone = (out.implications ?? 0) > 0.5 || (out.verticalsTop ?? 1e9) < vh * 0.6 || (out.companyTop ?? 1e9) < vh * 0.6
        setHeader({
          mode: creamZone && (out.hero ?? 0) > 0.9 ? 'dark' : 'light',
          hidden: mp > 0.008 && mp < 0.97 && (out.manifestoTop ?? 0) <= 0 && (out.manifestoBot ?? 0) > vh,
        })
      }
    }
    measure(); shown.current = { ...target.current }; setProg({ ...shown.current })
    raf = requestAnimationFrame(tick)
    addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', measure); removeEventListener('resize', measure) }
  }, [])

  const openVertical = (i) => { clearTimeout(dwell.current); expandedRef.current = { i, open: true }; setExpanded({ i, open: true }) }
  const closeVertical = () => {
    // stationary cursor must not re-expand, but moving it resumes hover (see pointer tracker)
    suppressHover.current = true; suppressPoint.current = pointerRef.current
    hoverRef.current = null; setHoverCol(null); clearTimeout(dwell.current)
    setExpanded(e => { const n = e && { ...e, open: false }; expandedRef.current = n; return n })
    setTimeout(() => { expandedRef.current = null; setExpanded(null); expPRef.current = 0; setExpP(0) }, 1080)
  }
  useEffect(() => {
    document.body.style.overflow = expanded?.open ? 'hidden' : ''
    if (!expanded) return
    const target = expanded.open ? 1 : 0, from = expPRef.current
    const dur = Math.max(1, 1000 * Math.abs(target - from)), start = performance.now()
    let raf
    const tick = (now) => {
      const t = clamp((now - start) / dur)
      const val = lerp(from, target, ease(t))
      expPRef.current = val; setExpP(val)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); document.body.style.overflow = '' }
  }, [expanded])
  const onColEnter = (i) => {
    if (suppressHover.current || expandedRef.current || hoverRef.current === i) return
    hoverRef.current = i; setHoverCol(i)
    const b = ballRef.current
    b.tx = innerWidth * (i + 0.5) / 3
    b.ty = innerHeight * 0.70
    if (showRef.current < 0.05) { b.x = b.tx; b.y = b.ty + innerHeight * 0.18 } // rises in its column first time
    clearTimeout(dwell.current)
    dwell.current = setTimeout(() => openVertical(i), 1800)
  }
  const onColLeave = () => {
    if (expandedRef.current) return
    suppressHover.current = false; hoverRef.current = null; setHoverCol(null); clearTimeout(dwell.current)
  }
  const enterRef = useRef(onColEnter); enterRef.current = onColEnter
  const leaveRef = useRef(onColLeave); leaveRef.current = onColLeave
  /* Pointer tracker: hover works with cursor parked while scrolling into the
     section, and resumes after Back once the cursor actually moves. */
  useEffect(() => {
    const check = () => {
      const p = pointerRef.current
      if (!p || expandedRef.current) return
      if (suppressHover.current) {
        const s = suppressPoint.current
        if (s && Math.hypot(p.x - s.x, p.y - s.y) > 28) suppressHover.current = false
        else return
      }
      const sec = document.querySelector('.verticals')
      if (!sec) return
      const r = sec.getBoundingClientRect()
      if (p.x >= r.left && p.x < r.right && p.y >= r.top && p.y < r.bottom && r.top < innerHeight * 0.18 && r.bottom > innerHeight * 0.82) {
        enterRef.current(Math.min(2, Math.floor((p.x - r.left) / r.width * 3)))
      } else if (hoverRef.current !== null) leaveRef.current()
    }
    const move = (e) => { pointerRef.current = { x: e.clientX, y: e.clientY }; check() }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', check, { passive: true })
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', check) }
  }, [])

  const v = VERTICALS[idx]
  const heroP = prog.hero ?? 0, manP = prog.manifesto ?? 0, impP = prog.implications ?? 0, teamP = prog.team ?? 0, compP = prog.company ?? 0
  const vh = typeof innerHeight !== 'undefined' ? innerHeight : 959
  // Measured apex (959 viewport): y815/630/435/235 at .25/.5/.75/1vh scroll, covers by 1.25vh.
  // heroP is scroll/(1.25vh), so scroll in vh = heroP*1.25. Piecewise through measured points.
  const apexAt = (s) => {
    const pts = [[0, 1005], [0.25, 815], [0.5, 630], [0.75, 435], [1, 235], [1.25, -10]]
    for (let i = 1; i < pts.length; i++) {
      if (s <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])) * (vh / 959)
    }
    return -10 * (vh / 959)
  }
  const domeApex = apexAt(heroP * 1.25)
  const creamApex = apexAt(phase(impP, 0, 0.55) * 1.25)
  const heroShift = -60 * heroP
  const heroMask = `linear-gradient(to bottom, #000 0, #000 ${Math.max(0, domeApex - heroShift - 150)}px, transparent ${Math.max(1, domeApex - heroShift + 30)}px)`

  const heroGL = useGLCanvas(HERO_FRAG, () => {
    const h = heroRef.current
    const mix = clamp((performance.now() - h.start - 500) / 1200)
    const from = VERTICALS[h.from], to = VERTICALS[h.to]
    const bgT = clamp((performance.now() - h.start) / 900)
    return {
      uFrom: h.from, uTo: h.to, uMix: h.from === h.to ? 1 : mix,
      uBgA: mix3(hex(from.bgA), hex(to.bgA), bgT), uBgB: mix3(hex(from.bgB), hex(to.bgB), bgT),
      uGlow: mix3(hex(from.glow), hex(to.glow), bgT),
      uDark: hex(from.dark), uMid: hex(from.mid), uLight: hex(from.light),
      uDark2: hex(to.dark), uMid2: hex(to.mid), uLight2: hex(to.light),
      uRect: innerWidth < 700 ? [0.28, 0.0, 0.98, 1.0] : [0.46, 0.0, 0.82, 1.0],
    }
  }, PHOTO_SRC)

  const vertActive = expanded ? expanded.i : (hoverCol ?? 0)
  const vertGL = useGLCanvas(VERT_FRAG, () => {
    const b = ballRef.current
    const now = performance.now()
    const dt = Math.min(64, now - (b.t || now)); b.t = now
    const k = 1 - Math.exp(-dt / 210) // spring between columns, settled ~0.8s
    b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k
    const sec = document.querySelector('.verticals')
    const sr = sec ? sec.getBoundingClientRect() : { top: 1e9, bottom: -1e9 }
    const secVisible = sr.top < innerHeight * 0.18 && sr.bottom > innerHeight * 0.82
    const showTarget = ((hoverRef.current !== null && secVisible) || expandedRef.current) ? 1 : 0
    showRef.current += (showTarget - showRef.current) * (1 - Math.exp(-dt / 160))
    const x = VERTICALS[vertActive]
    const s = Math.min(innerWidth / 1920, 1) * 0.8 // canvas renders at 0.8 scale
    return {
      uBall: [b.x * 0.8, b.y * 0.8],
      uRadii: [450 * s, 650 * s], // measured travelling ellipse rx450 ry650 css px
      uExpand: expP, uActive: vertActive,
      uShow: showRef.current,
      uSolid: hex(x.solid), uGlow: hex(x.glow),
    }
  }, PHOTO_SRC)

  const stmtIdx = Math.min(4, Math.floor(phase(manP, 0, 0.30) * 5))
  const STMT_LINES = [1, 1, 2, 3, 2] // rendered line counts at 86px / 1250px
  const stmtOffset = (si) => {
    if (si === stmtIdx) return 0
    const dir = si < stmtIdx ? -1 : 1
    let d = 0
    for (let i = Math.min(si, stmtIdx); i < Math.max(si, stmtIdx); i++)
      d += (STMT_LINES[i] + STMT_LINES[i + 1]) / 2 * 97 + 34
    return dir * d
  }
  const rolodexP = phase(manP, 0.32, 0.48)
  const roloPos = rolodexP * (PROFESSIONS.length - 1)
  const roloSnap = Math.min(PROFESSIONS.length - 1,
    Math.floor(roloPos) + phase(roloPos % 1, 0.42, 0.58))
  const activeProf = Math.round(roloSnap)
  const ringP = phase(manP, 0.50, 0.62)
  const capsuleP = ease(phase(manP, 0.64, 0.82))
  const bracketWords = ['supplies', 'orchestrates', 'those humans']
  const bracketStep = Math.min(2, Math.floor(phase(manP, 0.68, 0.94) * 3))

  const teamPerson = (a, b, c, d) => ({
    enter: ease(phase(teamP, a, b)), expand: ease(phase(teamP, b, c)), shrink: ease(phase(teamP, c, d)),
  })
  const jaka = teamPerson(-0.18, -0.02, 0.20, 0.33)
  const theo = teamPerson(0.27, 0.37, 0.53, 0.62)
  const cardsP = ease(phase(teamP, 0.55, 0.72))
  const slideStyle = (s) => {
    const w = lerp(550, innerWidth - 80, s.expand) * lerp(1, 0.42, s.shrink)
    const h = lerp(700, vh - 80, s.expand) * lerp(1, 0.42, s.shrink)
    return {
      width: w, height: h,
      opacity: Math.min(1, s.enter * 1.6) * (1 - phase(s.shrink, 0.55, 0.98)),
      transform: `translate(-50%,-50%) rotate(${lerp(0, -0.3, s.expand) + s.shrink * 1.2}deg) translateY(${lerp(120, 0, s.enter)}px)`,
      borderRadius: lerp(28, 24, s.expand),
    }
  }

  return (
    <div className="page">
      <Grain />
      <header className={`header ${header.mode} ${header.hidden ? 'hidden' : ''} ${expanded ? 'over-expanded' : ''}`}>
        <nav className="header-left"><a href="#manifesto">Manifesto</a><a href="#team">Team</a></nav>
        <a className="logo" href="#top" aria-label="8x home">8x</a>
        <nav className="header-right"><a href="#jobs">Jobs</a><button onClick={() => setMenu(true)}>Menu</button></nav>
      </header>

      {menu && (
        <div className="menu-dim" onClick={() => setMenu(false)}>
          <div className="menu-panel" onClick={e => e.stopPropagation()} role="dialog" aria-label="Menu">
            <nav className="menu-links">
              {VERTICALS.map(x => (
                <a key={x.id} className="menu-big" href={x.href} target="_blank" rel="noreferrer">
                  <span className="roll"><span>{x.label.toUpperCase()}</span><span>{x.label.toUpperCase()}</span></span>
                </a>
              ))}
              <div className="menu-small">
                <a href="#manifesto" onClick={() => setMenu(false)}>MANIFESTO</a>
                <a href="#team" onClick={() => setMenu(false)}>TEAM</a>
                <a href="#jobs" onClick={() => setMenu(false)}>JOBS</a>
              </div>
            </nav>
            <div className="menu-thumbs" aria-hidden="true">
              {VERTICALS.map((x, i) => (
                <span key={x.id} style={{ background: x.solid, animationDelay: `${0.12 + i * 0.14}s` }}><Photo v={x} /></span>
              ))}
            </div>
            <button className="menu-close" onClick={() => setMenu(false)}>Close</button>
          </div>
        </div>
      )}

      {/* HERO 225vh: pinned, dome covers over 1.25vh scrub */}
      <section id="top" className="hero-wrap" data-prog="hero" data-dome-apex={Math.round(domeApex)} data-hero-idx={idx}>
        <div className="sticky hero">
          <canvas ref={heroGL} className="hero-gl" aria-hidden="true" data-scale="0.8" />
          <div className="hero-content" style={{ opacity: 1 - phase(heroP, 0.72, 0.98), transform: `translateY(${heroShift}px)`,
            WebkitMaskImage: heroMask, maskImage: heroMask }}>
            <p className="hero-side">Human orchestration for business outcomes</p>
            <div className="hero-copy">
              <p className="eyebrow">250k+ humans. 50+ countries.</p>
              <h1>THE HUMAN<br />COMPANY</h1>
              <div className="lockup-window">
                <div className="lockup-stack" style={{ transform: `translateY(${-idx * 168}px)` }}>
                  {VERTICALS.map(x => (
                    <div key={x.id} className="lockup-item">
                      <p className="lockup"><span className="serif">8x</span> {x.label.toUpperCase()}</p>
                      <p className="descriptor">{x.desc}</p>
                      <a className="pill" href={x.href} target="_blank" rel="noreferrer" tabIndex={x.id === v.id ? 0 : -1}>{x.pill}</a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="hero-tabs" role="tablist" aria-label="Verticals">
              {VERTICALS.map((x, i) => (
                <button key={x.id} role="tab" aria-selected={i === idx} className={i === idx ? 'active' : ''} onClick={() => goVertical(i)}>
                  {i === idx && <span className="tab-dot" />}{x.label}
                </button>
              ))}
            </div>
          </div>
          <Dome apex={domeApex} fill="#050505" rim={v.glow} rimWidth={75} />
        </div>
      </section>

      {/* MANIFESTO 760vh pinned scrub */}
      <section id="manifesto" className="manifesto-wrap" data-prog="manifesto">
        <div className="sticky manifesto">
          <div className="stmt-stage" style={{ opacity: 1 - phase(manP, 0.285, 0.315) }}>
            {STATEMENTS.map((text, si) => {
              const local = phase(manP, si * 0.06, si * 0.06 + 0.055)
              const dim = si < stmtIdx ? 0.5 : 1
              const words = text.split(' ')
              return (
                <p key={text} className="statement" style={{ opacity: (si === stmtIdx || si === stmtIdx - 1 ? 1 : 0) * dim, transform: `translateY(${stmtOffset(si)}px)` }}>
                  {words.map((w, wi) => {
                    const t = phase(local, wi / words.length, (wi + 1.4) / words.length)
                    const isDist = w === 'Distribution'
                    return (
                      <React.Fragment key={wi}>
                        <span className="stmt-word" style={{ color: t > 0.5 ? '#fff' : 'rgba(255,255,255,.45)' }}>
                          {isDist ? (
                            <span className="dist-word">{w}
                              <svg viewBox="0 0 420 130" preserveAspectRatio="none"><ellipse cx="210" cy="65" rx="200" ry="56" pathLength="100"
                                style={{ strokeDashoffset: 100 - phase(manP, 0.125, 0.175) * 100 }} /></svg>
                            </span>
                          ) : w}{' '}
                        </span>
                        {si === 0 && w === 'changing' && <Globe p={local} />}
                      </React.Fragment>
                    )
                  })}
                </p>
              )
            })}
          </div>

          <div className="rolodex" style={{ opacity: phase(manP, 0.315, 0.35) * (1 - phase(manP, 0.47, 0.505)) }}>
            <div className="rolodex-window">
              <div className="rolodex-stack" style={{ transform: `translateY(${-roloSnap * 96}px)` }}>
                {PROFESSIONS.map((j, i) => <p key={j} className={i === activeProf ? 'job active' : 'job'}>{j}</p>)}
              </div>
            </div>
            <p className="rolodex-fixed">will change but<br />never disappear</p>
          </div>

          <div className="ring-stage" style={{ opacity: phase(manP, 0.495, 0.54) }}>
            <h2 className="bracket-headline" style={{ opacity: phase(manP, 0.50, 0.58) }}>
              8x <span className={bracketStep === 0 ? 'bracketed' : ''}>supplies</span> and <span className={bracketStep === 1 ? 'bracketed' : ''}>orchestrates</span> <span className={bracketStep === 2 ? 'bracketed' : ''}>those humans</span>
            </h2>
            <div className="ring-wrap">
              <p className="ring-text left" style={{ opacity: 1 - capsuleP }}>
                Humans are becoming<br />more valuable and<br />more bottlenecked
              </p>
              <div className="neon-ring" style={{
                width: lerp(410, Math.min(1200, innerWidth * 0.92), capsuleP),
                height: lerp(410, 410, capsuleP),
                borderColor: capsuleP > 0.5 ? '#A855F7' : '#22D3EE',
              }}>
                {VERTICALS.map((x, i) => (
                  <div key={x.id} className="capsule-person" style={{ opacity: i === 0 ? 1 : phase(capsuleP, 0.25 + i * 0.2, 0.6 + i * 0.2),
                    left: `${i === 0 ? 0 : lerp(33.3, i * 33.3, capsuleP)}%`, width: `${i === 0 ? lerp(100, 33.3, capsuleP) : 33.3}%` }}>
                    <Photo v={x} className="capsule-photo" />
                  </div>
                ))}
              </div>
              <p className="ring-text right" style={{ opacity: 1 - capsuleP }}>
                8x supplies and<br />orchestrates<br />those humans
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* IMPLICATIONS orange rim cream dome */}
      <section id="jobs" className="implications-wrap" data-prog="implications">
        <div className="sticky implications">
          <Dome apex={creamApex} fill="#F2F0EA" rim="#F97316" rimWidth={180} />
          <div className="implications-copy" style={{ opacity: phase(impP, 0.40, 0.56), color: impP < 0.40 ? '#fff' : '#111', transform: `translateY(${lerp(50, 0, phase(impP, 0.40, 0.56))}px)` }}>
            <h2>Implications are global<br /><span>and generational</span></h2>
            <p>Every open role, at 8x and at partner companies. <strong>We&rsquo;re hiring.</strong></p>
            <a className="pill dark rainbow" href="https://www.8x.careers" target="_blank" rel="noreferrer">See open roles</a>
          </div>
          <div className="torn-portrait" style={{ opacity: phase(impP, 0.48, 0.64), transform: `translateY(${lerp(80, 0, phase(impP, 0.48, 0.64))}px) rotate(2deg)` }}>
            <Photo v={VERTICALS[2]} className="torn-photo" />
          </div>
        </div>
      </section>

      {/* TEAM warp slides to cards */}
      <section id="team" className="team-wrap" data-prog="team">
        <div className="sticky team">
          <h2 className="team-heading" style={{ opacity: 1 - phase(teamP, 0.04, 0.10) }}>Team</h2>
          {[
            { name: 'Jaka Bavdek', role: 'CEO', v: { ...VERTICALS[1], solid: '#0E7C86', mid: '#14919B', dark: '#03303A', light: '#D2F5F2' }, s: jaka, z: 2 },
            { name: 'Theo Bui', role: 'CTO', v: { ...VERTICALS[2], solid: '#0B5FA5', mid: '#1273C4', dark: '#04263F', light: '#D6F0FF' }, s: theo, z: 3 },
          ].map(person => (
            <div key={person.name} className="team-slide" style={{ ...slideStyle(person.s), background: person.v.solid, zIndex: person.z }}>
              <p className="team-marquee" style={{ transform: `translateX(${lerp(4, -38, person.s.expand)}%)`, opacity: person.s.expand }}>
                {person.name} {person.role} {person.name} {person.role}
              </p>
              <p className="team-name" style={{ fontSize: Math.min(170, slideStyle(person.s).width * (person.name.length > 8 ? 0.155 : 0.24)) }}>{person.name}</p>
              <div className="team-plane-wrap">
                <TeamPlane v={person.v} warp={0.22 + person.s.shrink * 0.85} vel={velRef.current + person.s.shrink * 0.6}
                  blob={person.name === 'Theo Bui' ? phase(person.s.enter, 0, 0.8) : 1} hover={0} crop={person.name === 'Jaka Bavdek' ? [0.34, 0.02] : [0.30, 0.02]} aspect={slideStyle(person.s).width / slideStyle(person.s).height} />
              </div>
            </div>
          ))}
          <div className="team-cards" style={{ opacity: Math.min(1, cardsP * 1.8), transform: `translateY(${lerp(46, 0, cardsP)}px)`, pointerEvents: cardsP > 0.7 ? 'auto' : 'none' }}>
            <h2>Team</h2>
            <div className="cards-row">
              {[
                { name: 'Jaka Bavdek', role: 'Co-founder, CEO', v: { ...VERTICALS[1], solid: '#0E7C86', mid: '#14919B', dark: '#03303A', light: '#D2F5F2' }, href: 'https://jakabavdek.com' },
                { name: 'Theo Bui', role: 'Co-founder, CTO', v: { ...VERTICALS[2], solid: '#0B5FA5', mid: '#1273C4', dark: '#04263F', light: '#D6F0FF' }, href: 'https://www.theobui.com' },
              ].map(p => (
                <a key={p.name} className="team-card" href={p.href} target="_blank" rel="noreferrer"
                  onMouseEnter={() => setHoverCard(p.name)} onMouseLeave={() => setHoverCard(null)}>
                  <div className="team-card-art" style={{ background: p.v.solid }}>
                    <TeamPlane v={p.v} warp={hoverCard === p.name ? 0.55 : 0.15} vel={0} blob={1} hover={hoverCard === p.name ? 1 : 0} crop={[0.20, 0.02]} />
                  </div>
                  <p className="team-card-name">{p.name}</p><p className="team-card-role">{p.role}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VERTICALS metaball hover, dwell expand, lens */}
      <section className="verticals" data-prog="verticals">
        <h2 className="verticals-heading" style={{ opacity: expanded ? 1 - phase(expP, 0, 0.3) : 1 }}>Three verticals. One network.</h2>
        {VERTICALS.map((x, i) => (
          <article key={x.id} className="vertical-col" onMouseEnter={() => onColEnter(i)} onMouseLeave={onColLeave} onClick={() => openVertical(i)}>
            <p className="vertical-label"><span className="serif">8x</span>{x.label}</p>
            <p className="vertical-desc">{x.desc}</p>
          </article>
        ))}
      </section>
      <canvas ref={vertGL} className="verticals-gl" aria-hidden="true" data-scale="0.8" data-hover-col={hoverCol ?? ''}
        style={{ pointerEvents: expanded ? 'auto' : 'none' }} />
      {expanded && (() => {
        const x = VERTICALS[expanded.i]
        return (
          <div className="expanded-ui" style={{ opacity: phase(expP, 0.12, 0.45) }}>
            <button className="back-btn top" onClick={closeVertical}>← Back to all</button>
            <h2 className="expanded-heading">{x.name}</h2>
            <div className="expanded-copy">
              <p className="lockup"><span className="serif">8x</span> {x.label.toUpperCase()}</p>
              <p className="descriptor">{x.desc}</p>
              <a className="pill" href={x.href} target="_blank" rel="noreferrer">Visit {x.pill}</a>
            </div>
          </div>
        )
      })()}

      {/* COMPANY + FOOTER */}
      <section className="company-wrap" data-prog="company">
        <svg className="torn-edge" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true"
          style={{ transform: `translateY(${lerp(-46, 0, phase(compP, 0, 0.25))}px)` }}>
          <path d="M0 56 L18 27.3 L45 25.9 L86 25.8 L104 27.6 L137 27.4 L178 25.9 L205 28.9 L232 29.5 L259 25.3 L277 30.2 L318 25.6 L345 26.8 L372 28.4 L413 24.5 L427 25.5 L454 23.4 L468 25.3 L509 23.8 L550 27.7 L568 28.6 L586 29.1 L619 32.3 L646 30.8 L664 32.8 L697 29.3 L730 32.6 L752 29.9 L779 26.4 L812 25.7 L853 26.6 L875 31.1 L902 27.2 L920 25.5 L942 26.9 L975 27.6 L1008 29.5 L1041 24.4 L1059 29.8 L1081 25.8 L1103 23.7 L1125 26.7 L1166 31.4 L1184 29.9 L1198 26.4 L1239 32.2 L1253 27.3 L1271 28.1 L1285 31.9 L1312 28.4 L1330 30.0 L1348 26.5 L1381 28.4 L1408 25.1 L1422 26.5 L1436 24.3 L1440 24.1 L1440 56 Z" fill="#F2F0EA" />
        </svg>
        <div className="company">
          <p className="company-statement">We find, vet and pay the people behind marketing and sales.</p>
          <div className="footer-scene">
            <Birds />
            <p className="giant-logo serif">8x</p>
          </div>
        </div>
        <footer className="footer">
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
