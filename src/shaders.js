import { NOISE } from './gl.js'

const HEAD = `precision highp float; varying vec2 vUv; uniform vec2 uRes; uniform float uTime; ${NOISE}`

// Hero: colour field + glow + vignette, portrait in right rect,
// noise-threshold particle dissolve between two portraits, halftone duotone.
export const HERO_FRAG = HEAD + `
uniform sampler2D uTex0; uniform sampler2D uTex1; uniform sampler2D uTex2;
uniform float uFrom; uniform float uTo; uniform float uMix; // dissolve 0..1
uniform vec3 uBgA; uniform vec3 uBgB; uniform vec3 uGlow;
uniform vec3 uDark; uniform vec3 uMid; uniform vec3 uLight;
uniform vec3 uDark2; uniform vec3 uMid2; uniform vec3 uLight2;
uniform vec4 uRect; // portrait rect in uv: x0,y0,x1,y1 (y up)
vec3 sampleTex(float idx, vec2 uv){
  if(idx<0.5) return texture2D(uTex0,uv).rgb;
  if(idx<1.5) return texture2D(uTex1,uv).rgb;
  return texture2D(uTex2,uv).rgb;
}
void main(){
  vec2 uv=vUv; vec2 px=uv*uRes;
  vec3 col=mix(uBgB,uBgA,uv.y);
  float glow=exp(-pow(distance(uv,vec2(.70,.55))*2.1,2.));
  col+=uGlow*glow*.34;
  col*=1.-.34*pow(distance(uv,vec2(.5,.5)),2.2); // vignette
  col+= (fbm(uv*7.+uTime*.015)-.5)*.035;
  // portrait rect, cover-crop square-ish source
  vec2 ruv=(uv-uRect.xy)/(uRect.zw-uRect.xy);
  float inRect=step(0.,ruv.x)*step(ruv.x,1.)*step(0.,ruv.y)*step(ruv.y,1.);
  if(inRect>0.){
    vec2 cuv=vec2(ruv.x*.72+.20, ruv.y*.92+.04); // crop toward face/body
    vec3 a=duotone(sampleTex(uFrom,cuv),uDark,uMid,uLight);
    vec3 b=duotone(sampleTex(uTo,cuv),uDark2,uMid2,uLight2);
    // edge-weighted noise threshold: erosion eats silhouette edges first
    float edge=min(min(ruv.x,1.-ruv.x)*1.7, min(ruv.y,1.-ruv.y)*1.15);
    float n=fbm(ruv*vec2(26.,34.))*0.72+fbm(ruv*90.)*0.28;
    float thresh=uMix*1.55-0.28+(0.5-edge)*0.55;
    float m=smoothstep(thresh-0.09, thresh+0.09, n); // 1 = old portrait remains
    vec3 pc=mix(b,a,m);
    // particle sparks in the dissolve band
    float band=1.-abs(m-.5)*2.;
    float spark=step(.93,hash(floor(px/3.)))*band*step(.01,uMix)*step(uMix,.99);
    pc+=uGlow*spark*1.4;
    // halftone dot screen in midtones
    float lum=dot(pc,vec3(.333));
    float ht=halftone(px,lum,4.5);
    pc=mix(pc, pc*(0.72+0.42*ht), .20*smoothstep(.08,.4,lum)*smoothstep(.95,.6,lum));
    // feather mask so portrait melts into field, stronger at bottom
    float mask=smoothstep(0.,.34,ruv.x)*smoothstep(1.,.80,ruv.x)
              *smoothstep(0.,.30,ruv.y)*smoothstep(1.,.86,ruv.y);
    col=mix(col,pc,mask);
    col+=uGlow*band*mask*.10;
  }
  gl_FragColor=vec4(col,1.);
}`

// Dome: SDF ellipse fill + fresnel rim glow band + dashed stitch line.
export const DOME_FRAG = HEAD + `
uniform vec3 uFill; uniform vec3 uRim; uniform float uApex; // apex y in px from top
uniform float uRadius; uniform float uRimWidth; uniform float uAlpha;
void main(){
  vec2 px=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);
  vec2 c=vec2(uRes.x*.5, uApex+uRadius*.94); // ellipse apex lands exactly on uApex
  vec2 d=(px-c)/vec2(uRadius,uRadius*.94);
  float dist=(length(d)-1.)*uRadius; // approx signed px, negative inside
  float fill=smoothstep(1.5,-1.5,dist);
  float rim=exp(-pow(max(dist,0.)/max(uRimWidth,1.),1.6)) * step(-2.,dist);
  float ang=atan(px.y-c.y, px.x-c.x);
  float dash=step(.45,fract(ang*90.))*exp(-pow((dist+10.)/3.,2.));
  vec3 col=uFill;
  float a=fill;
  col=mix(col,uRim,clamp(rim,0.,1.)*.85);
  a=max(a, clamp(rim,0.,1.)*.9);
  col=mix(col,vec3(1.),dash*.14); a=max(a,dash*.16);
  gl_FragColor=vec4(col,a*uAlpha);
}`

// Team slide/card: photo plane with barrel/jelly warp, velocity bow,
// blob mask edge, duotone + halftone.
export const TEAM_FRAG = HEAD + `
uniform sampler2D uTex0;
uniform float uWarp;      // barrel amount
uniform float uVel;       // scroll velocity bow
uniform float uBlob;      // blob mask reveal 0..1
uniform float uHover;     // hover jelly 0..1
uniform vec3 uDark; uniform vec3 uMid; uniform vec3 uLight;
uniform vec2 uCrop;       // crop centre
uniform float uCropW; uniform float uCropH; // cover-crop vs 2:3 source
void main(){
  vec2 uv=vUv; vec2 c=uv-.5;
  float r2=dot(c,c);
  vec2 wuv=uv + c*r2*uWarp;                       // barrel
  wuv.x += sin(uv.y*9.0+uTime*2.2)*0.006*uHover;  // jelly wobble
  wuv.y += sin(uv.x*7.0-uTime*1.8)*0.005*uHover;
  wuv.x += (uv.y-.5)*uVel*0.05;                   // velocity shear/bow
  vec2 cuv=vec2((wuv.x-.5)*uCropW+.5+(uCrop.x-.17), (wuv.y-.5)*uCropH+.76);
  vec3 pc=duotone(texture2D(uTex0,clamp(cuv,0.,1.)).rgb,uDark,uMid,uLight);
  float lum=dot(pc,vec3(.333));
  pc=mix(pc,pc*(0.74+0.40*halftone(uv*uRes,lum,4.5)),.16);
  // organic blob mask: wobbly ellipse growing from centre-bottom
  float ang=atan(c.y,c.x);
  float wob=1.+.10*sin(ang*3.+uTime*.7)+.06*sin(ang*5.-uTime*.5);
  float d=length(c*vec2(1.,1.25))*wob;
  float mask=smoothstep(uBlob*1.05, uBlob*1.05-.22, d);
  // feather edges into colour field
  mask*=smoothstep(0.,.16,uv.x)*smoothstep(1.,.84,uv.x)*smoothstep(0.,.20,uv.y)*smoothstep(1.,.92,uv.y);
  gl_FragColor=vec4(pc,mask);
}`

// Verticals: SDF metaballs sampling three portraits, barrel warp inside,
// dwell expand to fullscreen, refraction lens in expanded state.
export const VERT_FRAG = HEAD + `
uniform sampler2D uTex0; uniform sampler2D uTex1; uniform sampler2D uTex2;
uniform vec2 uBall;      // metaball centre px (from top-left)
uniform vec2 uRadii;     // ellipse radii px (rx450 ry650 css, canvas scaled)
uniform float uExpand;   // 0 hover blob .. 1 fullscreen
uniform float uActive;   // which vertical
uniform float uShow;     // blob visible 0..1
uniform vec3 uSolid; uniform vec3 uGlow;
vec3 sampleTex(float idx, vec2 uv){
  if(idx<0.5) return texture2D(uTex0,uv).rgb;
  if(idx<1.5) return texture2D(uTex1,uv).rgb;
  return texture2D(uTex2,uv).rgb;
}
void main(){
  vec2 px=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);
  // metaball field: main ellipse rx450 ry650 + weak satellite lobes, gooey merge
  vec2 radii=uRadii*(0.70+0.30*uShow);
  vec2 p=(px-uBall)/radii;
  float f=1./max(dot(p,p),.0001);
  vec2 p2=(px-(uBall+vec2(radii.x*.55,radii.y*.42)))/(radii*vec2(.62,.66));
  f+=0.26/max(dot(p2,p2),.0001);
  vec2 p3=(px-(uBall+vec2(-radii.x*.52,radii.y*.48)))/(radii*vec2(.58,.62));
  f+=0.22/max(dot(p3,p3),.0001);
  float blob=smoothstep(0.88,1.04,f);
  float cover=smoothstep(0.,1.,uExpand);
  float mask=max(blob*uShow, cover);
  if(mask<0.003) discard;
  // image uv from ellipse-local coords, mild barrel warp, upright portrait
  float r2=dot(p,p);
  vec2 q=p*(1.-.16*r2);
  vec2 buv=vec2(.56+q.x*.34, .54-q.y*.42);
  vec2 ruv=vec2((vUv.x-.30)/.62, vUv.y);
  vec2 fuv=vec2(ruv.x*.72+.20, ruv.y*.94+.03);
  vec2 iuv=mix(buv,fuv,cover);
  // refraction lens, expanded only: offset + magnify inside circle
  vec2 lensC=vec2(uRes.x*.845,uRes.y*.50);
  float lensD=distance(px,lensC);
  float lensR=uRes.y*.081;
  float inLens=smoothstep(lensR,lensR-3.,lensD)*cover;
  if(inLens>0.){
    vec2 luv=(px-lensC)/lensR;
    float refr=1.-.42*(1.-dot(luv,luv));
    vec2 lensed=vec2((lensC.x+luv.x*lensR*refr)/uRes.x, 1.-(lensC.y+luv.y*lensR*refr)/uRes.y);
    iuv=mix(iuv, vec2(((lensed.x-.30)/.62)*.72+.20, lensed.y*.94+.03), inLens);
  }
  vec3 pc=sampleTex(uActive,clamp(iuv,0.,1.));
  float lum=dot(pc,vec3(.333));
  pc=mix(pc,pc*(0.74+0.40*halftone(px,lum,4.5)),.16);
  float rectMask=smoothstep(.30,.44,vUv.x)*smoothstep(.97,.90,vUv.x)*smoothstep(0.,.16,vUv.y)*smoothstep(1.,.94,vUv.y);
  pc=mix(mix(uSolid,pc,.88), mix(uSolid,pc,rectMask), cover);
  float rim=smoothstep(1.35,1.0,f)*blob*(1.-cover);
  pc+=uGlow*rim*.35;
  float lensRim=exp(-pow((lensD-lensR)/4.,2.))*cover;
  pc+=vec3(1.)*lensRim*.5;
  gl_FragColor=vec4(pc,mask);
}`

// Animated film grain overlay.
export const GRAIN_FRAG = HEAD + `
void main(){
  vec2 px=vUv*uRes;
  float n=hash(px+vec2(fract(uTime)*371.,fract(uTime*1.7)*197.));
  float n2=hash(floor(px/2.)+vec2(fract(uTime*2.3)*91.,0.));
  float g=n*.7+n2*.3;
  gl_FragColor=vec4(vec3(g),.16);
}`

// Dot globe: rotating dot-matrix sphere with fresnel rim, inline in text.
export const GLOBE_FRAG = HEAD + `
uniform float uRot; uniform vec3 uColor;
void main(){
  vec2 c=vUv*2.-1.; float r2=dot(c,c);
  if(r2>1.) discard;
  float z=sqrt(1.-r2);
  float lon=atan(c.x,z)+uRot;
  float lat=asin(clamp(c.y,-1.,1.));
  // pseudo continents from fbm on sphere coords
  float land=fbm(vec2(lon*1.6,lat*2.6)+3.7);
  vec2 grid=vec2(lon*22.,lat*30.);
  vec2 cell=fract(grid)-.5;
  float dotm=smoothstep(.46,.26,length(cell));
  float a=dotm*smoothstep(.38,.52,land);
  float rim=pow(1.-z,2.2);
  vec3 col=uColor*(1.25+0.9*z)+vec3(.35,.9,1.)*rim*1.1;
  gl_FragColor=vec4(col, max(a*.95, rim*.55));
}`
