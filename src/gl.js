// Hand-written WebGL1 helpers + shaders for the the8x rebuild.
// Every signature effect is a real fragment shader: portrait noise-threshold
// particle dissolve with halftone duotone, dome SDF rim glow with dashed
// stitch, team barrel/jelly warp with blob mask, verticals SDF metaballs
// with barrel warp and refraction lens, animated film grain.
import { useEffect, useRef } from 'react'

const VERT = `attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.,1.); }`

export const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.55; for(int i=0;i<4;i++){ v+=a*vnoise(p); p*=2.03; a*=.5; } return v; }
vec3 duotone(vec3 c, vec3 dark, vec3 mid, vec3 light){
  float l = dot(c, vec3(.299,.587,.114));
  vec3 col = mix(dark, mid, smoothstep(0.,.55,l));
  return mix(col, light, smoothstep(.5,1.,l));
}
float halftone(vec2 px, float lum, float cell){
  // fine rotated dot screen, subtle in midtones, no coarse axis-aligned grid
  mat2 rot = mat2(.966,-.259,.259,.966);
  vec2 g = mod(rot*px, cell)/cell - .5;
  float r = sqrt(clamp(1.-lum,0.,1.))*.50;
  return smoothstep(r, r-.24, length(g));
}`

function compile(gl, type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s), src)
  return s
}
const texCache = new WeakMap() // textures are per-context, never share across canvases
function loadTexture(gl, src) {
  if (!texCache.has(gl)) texCache.set(gl, {})
  const cache = texCache.get(gl)
  if (cache[src]) return cache[src]
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 20, 30, 255]))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  const img = new Image()
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    tex.ready = true
  }
  img.src = src
  cache[src] = tex
  return tex
}

// useGLCanvas(fragSrc, getUniforms, textures)
// getUniforms(tSeconds) returns {name: value}; value types: number,
// [x,y] [x,y,z] [x,y,z,w] arrays, or {tex: src} handled via textures list.
// textures: array of image srcs bound to uTex0..uTexN in order.
export function useGLCanvas(fragSrc, getUniforms, textures = [], deps = []) {
  const ref = useRef(null)
  const uniformsRef = useRef(getUniforms)
  uniformsRef.current = getUniforms
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false })
    if (!gl) { canvas.dataset.gl = 'unavailable'; return }
    canvas.dataset.gl = 'webgl'
    const prog = gl.createProgram()
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fragSrc))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(prog))
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const texObjs = textures.map(src => loadTexture(gl, src))
    const uLoc = {}
    const getLoc = n => (n in uLoc ? uLoc[n] : (uLoc[n] = gl.getUniformLocation(prog, n)))
    let raf = 0, visible = true, dead = false, lastDraw = 0
    const minInterval = 1000 / parseFloat(canvas.dataset.fps || 60)
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting }, { rootMargin: '120px' })
    io.observe(canvas)
    const start = performance.now()
    const frame = () => {
      if (dead) return
      raf = requestAnimationFrame(frame)
      if (!visible && !canvas.dataset.always) return
      const nowMs = performance.now()
      if (nowMs - lastDraw < minInterval) return
      lastDraw = nowMs
      const dpr = Math.min(devicePixelRatio || 1, 1) * parseFloat(canvas.dataset.scale || 1)
      const w = Math.max(2, Math.round(canvas.clientWidth * dpr))
      const h = Math.max(2, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      texObjs.forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t)
        const l = getLoc('uTex' + i); if (l) gl.uniform1i(l, i)
      })
      const u = uniformsRef.current((performance.now() - start) / 1000) || {}
      u.uRes = [w, h]; u.uTime = (performance.now() - start) / 1000
      for (const [name, val] of Object.entries(u)) {
        const l = getLoc(name); if (!l) continue
        if (typeof val === 'number') gl.uniform1f(l, val)
        else if (Array.isArray(val) && val.length === 2) gl.uniform2f(l, val[0], val[1])
        else if (Array.isArray(val) && val.length === 3) gl.uniform3f(l, val[0], val[1], val[2])
        else if (Array.isArray(val) && val.length === 4) gl.uniform4f(l, val[0], val[1], val[2], val[3])
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    raf = requestAnimationFrame(frame)
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

export const hex = (h) => {
  const n = parseInt(h.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
export const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
