/* The water behind every cash-flow chart. One small WebGL2 surface that moves from page to page.
   Deep colour = certain (the past) or cautious (ahead), light colour = expected. */
const N = 512;
class Water {
  constructor() {
    this.cv = document.createElement('canvas'); this.cv.setAttribute('aria-hidden', 'true'); this.scale = Math.min(2, devicePixelRatio || 1); this.loc = {}; this.cur = new Float32Array(N * 2); this.goal = new Float32Array(N * 2);
    const g = this.gl = this.cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) return;
    const mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = this.p = g.createProgram(); g.attachShader(p, mk(g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}')); g.attachShader(p, mk(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    this.ok = true;
  }
  u(n, v) { const g = this.gl, l = this.loc[n] ??= g.getUniformLocation(this.p, n); if (l) typeof v === 'number' ? g.uniform1f(l, v) : g['uniform' + v.length + 'fv'](l, v); }
  size(w, h) { this.w = w; this.h = h; const W = Math.round(w * this.scale), H = Math.round(h * this.scale); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; this.gl && this.gl.viewport(0, 0, W, H); } }
  levels(a) { const g = this.gl; g.texImage2D(g.TEXTURE_2D, 0, g.RG32F, N, 1, 0, g.RG, g.FLOAT, a); }
  draw() { this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }
}
const FRAG = `#version 300 es
precision highp float; out vec4 outc;
uniform vec2 uRes; uniform float uDpr,uTime,uDark,uFill,uSettle,uSlosh; uniform vec3 uG,uT,uT2,uA; uniform vec4 uP; uniform vec3 uB; uniform highp sampler2D uL;
float sat(float x){ return clamp(x,0.,1.); }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 vivid(vec3 c,float k){ float l=dot(c,vec3(.3,.59,.11)); return clamp(mix(vec3(l),c,k),0.,1.); }
float caustic(vec2 p,float t){ vec2 q=p; float a=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+t*.7+float(i)),cos(q.x*1.5-t*.6+float(i)*2.)); a+=1./(1.+11.*abs(sin(q.x)*cos(q.y*.8))); } return a/3.; }
vec2 lv(float x){ float s=clamp((x-uP.x)/(uP.y-uP.x),0.,1.)*${N - 1}.; int i=int(s); return mix(texelFetch(uL,ivec2(i,0),0).rg,texelFetch(uL,ivec2(min(i+1,${N - 1}),0),0).rg,fract(s)); }
vec2 surf(float x){ vec2 v=mix(vec2(.55),lv(x),uSettle), y=mix(vec2(uRes.y/uDpr+20.),mix(vec2(uP.w),vec2(uP.z),v),uFill);
  float w=1.3*(sin(x*.012+uTime*.7)+.5*sin(x*.029-uTime)); return y+w+uSlosh*(sin(x*.0062-uTime*4.6)+.45*sin(x*.013+uTime*6.1)); }
vec3 water(vec2 p){ float H=uRes.y/uDpr; vec2 s=surf(p.x), t=(surf(p.x+1.)-surf(p.x-1.))*.5; float yc=max(s.y,s.x+.01); vec3 c=uG;
  float e=.75, de=(p.y-s.x)/sqrt(1.+t.x*t.x), dc=(p.y-yc)/sqrt(1.+t.y*t.y); float gap=smoothstep(1.,6.,yc-s.x);
  float deep=sat((p.y-s.x)/(H*.55)); vec3 w=mix(mix(uT2,uT,mix(.42,.5,uDark)),uT,deep);
  float ca=smoothstep(.35,1.,caustic(p*.006,uTime*.4)); w+=(mix(vec3(1),uA,uDark)-w)*ca*mix(.42,.1,uDark)*exp(-max(de,0.)/160.);
  float k=sat((p.y-yc)/(H*.5)); vec3 w2=mix(vivid(mix(uT2,uA,mix(.66,.5,uDark)),1.2),mix(uT2,uT,.35),1.-pow(1.-k,2.6));
  w2+=(mix(vec3(1),uA,uDark)-w2)*ca*mix(.2,.1,uDark)*exp(-max(dc,0.)/140.);
  w=mix(w,w2,smoothstep(-e,e,dc)); w=mix(w,uG,smoothstep(.62,.985,p.y/H));
  c=mix(c,w,smoothstep(-e,e,de)); c=mix(c,uA,(1.-smoothstep(.55,1.7,abs(de)))*uFill); c=mix(c,uA,(1.-smoothstep(.3,1.3,abs(dc)))*.75*gap*uSettle); return c; }
void main(){ vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr; vec2 q=p-uB.xy; float r=length(q)/max(uB.z,.01); vec3 c=water(p);
  if(uB.z>1.&&r<1.05){ float z=sqrt(max(0.,1.-r*r)); vec3 b=water(uB.xy+q*mix(.4,1.5,r*r)); b=mix(b,uA,pow(min(r,1.),7.)*.6); vec3 n=vec3(q/uB.z,z);
    b=mix(b,vec3(1),pow(sat(dot(n,normalize(vec3(-.5,-.65,.6)))),26.)*.95); b+=(vec3(1)-b)*pow(sat(dot(n.xy,normalize(vec2(.5,.7)))),3.)*r*r*.4; c=mix(c,b,sat((1.-r)*uB.z)); }
  outc=vec4(c+(hash(gl_FragCoord.xy)-.5)/220.,1.); }`;

/* ---------- a chart: points in time, one or two lines, a drop you can move ---------- */
const water = new Water();
function tangents(x, y) { // monotone: the line never swings past a real value
  const n = x.length, d = [], m = Array(n).fill(0); for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
  for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = x[i] - x[i - 1], b = x[i + 1] - x[i]; m[i] = 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); } return m;
}
function sample(x, y, X) { const m = tangents(x, y); let i = 0; return X.map(v => { while (i < x.length - 2 && v > x[i + 1]) i++; const h = x[i + 1] - x[i], t = clamp((v - x[i]) / h), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * y[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * y[i + 1] + (b - a) * h * m[i + 1]; }); }
class Chart {
  constructor(el, pts, sel, onPick) {
    this.el = el; this.box = $('.water', el); this.pts = pts; this.onPick = onPick; this.sel = sel; this.ticks = $('.ticks', el);
    const t0 = D(pts[0].date), T = (D(pts.at(-1).date) - t0); this.x = pts.map(p => (D(p.date) - t0) / T); this.max = Math.max(...pts.map(p => p.e)) * 1.02;
    const X = Array.from({ length: N }, (_, i) => i / (N - 1)), e = sample(this.x, pts.map(p => p.e / this.max), X), c = sample(this.x, pts.map(p => p.c / this.max), X); this.g = new Float32Array(N * 2); X.forEach((_, i) => { this.g[i * 2] = e[i]; this.g[i * 2 + 1] = Math.min(c[i], e[i]); });
    if (water.ok) { this.box.prepend(water.cv); this.from = water.live ? water.cur.slice() : null; } this.t = 0; this.first = !water.live; water.goal = this.g; water.live = 1;
    const at = e => { const r = this.box.getBoundingClientRect(), v = (e.clientX - r.left - this.x0) / (this.x1 - this.x0); let b = 0; this.x.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(this.x[b] - v)) b = i; }); return b; };
    this.box.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) this.pick(at(e)); }; this.box.onpointerdown = e => this.pick(at(e)); this.box.onclick = e => { this.pick(at(e)); if (e.detail && lastPointer === 'mouse') this.open(); };
    this.box.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); this.pick(clamp(this.sel + d, 0, pts.length - 1)); } if (e.key === 'Enter') this.open(); };
    this.pick(sel, true);
  }
  open() { const p = this.pts[this.sel]; p.past ? go('/money/items') : p.now ? openSheet('cash') : openSheet('week:' + p.w); }
  pick(i, force) { if (i === this.sel && !force) return; this.sel = i; const p = this.pts[i]; this.box.setAttribute('aria-valuenow', i); this.onPick(p); this.box.setAttribute('aria-valuetext', $('.read', this.el).innerText.replace(/\s+/g, ' ')); $$('span', this.ticks).forEach(s => s.classList.toggle('on', +s.dataset.i === i)); }
  size() {
    const r = this.box.getBoundingClientRect(), c = this.el.getBoundingClientRect(); this.w = r.width; this.h = r.height; const pad = mob() ? 14 : 22; this.x0 = c.left - r.left + pad; this.x1 = c.right - r.left - pad; this.y1 = 24; this.y0 = this.h * .8; if (water.ok) water.size(this.w, this.h); else this.svg();
    const every = Math.ceil(this.pts.length * (mob() ? 62 : 74) / (this.x1 - this.x0)), now = this.pts.findIndex(p => p.now); this.ticks.innerHTML = this.pts.map((p, i) => { const show = p.now || (i > now ? (i - now) % every === 0 : (now - i) % every === 0) && Math.abs(this.x[i] - this.x[now]) * (this.x1 - this.x0) > 46 || p.now; return show ? `<span data-i="${i}" class="${p.now ? 'now' : ''}" style="left:${clamp(this.x0 + this.x[i] * (this.x1 - this.x0) - (c.left - r.left), 22, c.width - (mob() ? 24 : 22))}px">${p.now ? tr('Ma', 'Today') : day(p.date)}</span>` : ''; }).join('');
    this.now = now; const l = $('.nowline', this.el); if (l) { l.hidden = now <= 0; l.style.left = this.x0 + this.x[now] * (this.x1 - this.x0) + 'px'; } this.pick(this.sel, true);
  }
  y(v) { return this.y0 + (this.y1 - this.y0) * v / this.max; }
  svg() { // no graphics acceleration: the same chart, standing still
    const X = this.x, W = this.x1 - this.x0, line = k => sample(X, this.pts.map(p => p[k]), Array.from({ length: 160 }, (_, i) => i / 159)).map((v, i) => `${(this.x0 + W * i / 159).toFixed(1)},${this.y(v).toFixed(1)}`); const e = line('e'), c = line('c'), end = a => `0,${a[0].split(',')[1]} ${a.join(' ')} ${this.w},${a.at(-1).split(',')[1]} ${this.w},${this.h} 0,${this.h}`;
    let s = $('svg.flat', this.box); if (!s) { this.box.insertAdjacentHTML('afterbegin', '<svg class="flat" aria-hidden="true"></svg>'); s = $('svg.flat', this.box); } s.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`); s.innerHTML = `<defs><linearGradient id="fg" x1="0" x2="0" y1="0" y2="1"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fm"><rect width="100%" height="100%" fill="url(#fg)"/></mask></defs><g mask="url(#fm)"><polygon points="${end(e)}" fill="var(--tint2)" opacity=".7"/><polygon points="${end(c)}" fill="var(--accent)" opacity=".55"/></g><polyline points="${e.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="1.5"/>`;
  }
  frame(dt, open, time, pal, dark) {
    if (!water.ok) return; this.t += dt; const k = eIO(this.t / .9); if (this.from && k < 1) for (let i = 0; i < N * 2; i++) water.cur[i] = lerp(this.from[i], this.g[i], k); else water.cur.set(this.g); water.levels(water.cur);
    const o = this.first ? open : 9, u = (a, b) => water.u(a, b); u('uRes', [water.cv.width, water.cv.height]); u('uDpr', water.scale); u('uTime', time); u('uDark', dark); ['uG', 'uT', 'uT2', 'uA'].forEach((n, i) => u(n, pal[i]));
    u('uP', [this.x0, this.x1, this.y1, this.y0]); u('uFill', eIO((o - .1) / 1.5)); u('uSettle', eIO((o - 1.1) / 1.3)); u('uSlosh', o < 6 ? 12 * Math.exp(-Math.max(o - .6, 0) * 1.8) * clamp(o / .5) : 0);
    const tx = this.x0 + this.x[this.sel] * (this.x1 - this.x0); this.bx = this.bx == null ? tx : lerp(this.bx, tx, 1 - Math.exp(-dt * 10)); const s = clamp((this.bx - this.x0) / (this.x1 - this.x0)) * (N - 1), i = Math.floor(s), v = lerp(water.cur[i * 2], water.cur[Math.min(i + 1, N - 1) * 2], s - i);
    u('uB', [this.bx, this.y0 + (this.y1 - this.y0) * v + 1.3 * Math.sin(this.bx * .012 + time * .7), 13 * eOut((o - 1.9) / .6)]); water.draw();
  }
}
