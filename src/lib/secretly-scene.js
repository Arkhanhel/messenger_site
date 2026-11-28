/*
 * Secretly — 3D background (three.js r160)
 * Fibonacci-sphere network with hubs, arcs and travelling message packets (with trails),
 * banner-style neon ribbons with light pulses, drifting dust. Reacts to cursor, scroll and clicks.
 *
 *   import { SecretlyScene } from './secretly-scene.js';
 *   const scene = await new SecretlyScene(canvasEl).start();   // canvas: position fixed, inset 0, 100vw x 100vh
 *   scene.setTint('green');   // 'violet' | 'pink' | 'green' | 'blue' | 'peach'
 *   scene.setHero(true);      // home hero: globe sits on the right, centres as you scroll
 *   scene.warp();             // call on route change for the camera "jump"
 *   scene.destroy();
 *
 * three.js is bundled (npm three@0.160.0) and loaded with a dynamic import, so it lands in its
 * own chunk and never blocks first paint or the pre-rendered HTML.
 */
const TINT = {
  violet: ['#8c5aff', '#e98bdd', '#ffb07a'],
  pink: ['#d94fc0', '#ffb07a', '#8c5aff'],
  green: ['#2fd187', '#3b82f6', '#c3a4ff'],
  blue: ['#3b82f6', '#8c5aff', '#22d3ee'],
  peach: ['#ff8a5c', '#e98bdd', '#8c5aff']
};
export { TINT };

export class SecretlyScene {
  constructor(canvas) {
    this.glRef = { current: canvas };
    this.state = { wide: innerWidth >= 980 };
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.tint = TINT.violet; this.warpV = 0; this.hero = true;
    this.ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  }
  async start() {
    this._move = e => { if (e.pointerType === 'touch') return; this.ptr.tx = e.clientX / innerWidth - 0.5; this.ptr.ty = e.clientY / innerHeight - 0.5; };
    this._down = e => { if (this.gl && e.pointerType === 'mouse') this.gl.burst(); };
    this._resize = () => { this.state.wide = innerWidth >= 980; this.gl && this.gl.resize(); };
    addEventListener('pointermove', this._move, { passive: true });
    addEventListener('pointerdown', this._down, { passive: true });
    addEventListener('resize', this._resize, { passive: true });
    await this.initGL();
    let last = performance.now();
    const loop = now => {
      this._raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden || !this.gl) return;
      const p = this.ptr; const pk = 1 - Math.exp(-dt * 2.2); p.x += (p.tx - p.x) * pk; p.y += (p.ty - p.y) * pk;
      this.warpV *= Math.pow(0.18, dt);
      const k = this.hero ? Math.min(1, scrollY / innerHeight) : 1;
      this.gl.frame(dt, { nx: p.x, ny: p.y, k, home: this.hero, wide: this.state.wide, warp: this.warpV, tint: this.tint, sy: scrollY });
    };
    if (!this.reduce) this._raf = requestAnimationFrame(loop);
    return this;
  }
  setTint(name) { if (TINT[name]) this.tint = TINT[name]; }
  setHero(on) { this.hero = !!on; }
  warp() { this.warpV = 1; }
  destroy() {
    this.dead = true; cancelAnimationFrame(this._raf);
    removeEventListener('pointermove', this._move); removeEventListener('pointerdown', this._down); removeEventListener('resize', this._resize);
    this.gl && this.gl.dispose();
  }

  async initGL() {
    const cv = this.glRef.current; if (!cv) return;
    let THREE;
    try { THREE = await import('three'); } catch (e) { return; }
    if (this.dead) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
    const small = innerWidth < 760;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 200);
    cam.position.set(0, 0, 17);
    const world = new THREE.Group(); scene.add(world);
    const globe = new THREE.Group(); world.add(globe);
    const R = 5, px = renderer.getPixelRatio();
    const U = { uTime: { value: 0 }, uPx: { value: px }, uC1: { value: new THREE.Color(TINT.violet[0]) }, uC2: { value: new THREE.Color(TINT.violet[1]) }, uC3: { value: new THREE.Color(TINT.violet[2]) }, uR: { value: R } };
    const add = THREE.AdditiveBlending;

    const N = small ? 1100 : 2200;
    const pos = new Float32Array(N * 3), ph = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963;
      pos[i * 3] = Math.cos(th) * rr * R; pos[i * 3 + 1] = y * R; pos[i * 3 + 2] = Math.sin(th) * rr * R; ph[i] = Math.random();
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
    const VS_PT = `attribute float aPh; uniform float uTime; uniform float uPx; uniform float uR; varying float vA; varying float vY;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vec4 mv = viewMatrix * wp; gl_Position = projectionMatrix * mv;
      vec3 c = (modelMatrix * vec4(0.0,0.0,0.0,1.0)).xyz; vec3 n = normalize(wp.xyz - c); vec3 v = normalize(cameraPosition - wp.xyz);
      float f = dot(n, v); float tw = 0.55 + 0.45 * sin(uTime * 1.6 + aPh * 6.2831);
      vA = (0.1 + 1.1 * smoothstep(-0.15, 0.75, f)) * tw; vY = position.y / (2.0 * uR) + 0.5;
      gl_PointSize = uPx * 3.6 * (15.0 / -mv.z); }`;
    const FS_PT = `uniform vec3 uC1; uniform vec3 uC2; varying float vA; varying float vY;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA; gl_FragColor = vec4(mix(uC1, uC2, vY) * a, a); }`;
    const sphere = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS_PT, fragmentShader: FS_PT, transparent: true, depthWrite: false, blending: add }));
    globe.add(sphere);

    const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(TINT.violet[0]), transparent: true, opacity: 0.12, blending: add, depthWrite: false });
    for (let i = 1; i < 8; i++) {
      const lat = -Math.PI / 2 + i * Math.PI / 8, r = Math.cos(lat) * R * 1.002, y = Math.sin(lat) * R; const pts = [];
      for (let j = 0; j <= 96; j++) { const a = j / 96 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
      globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    }
    for (let i = 0; i < 10; i++) {
      const lo = i / 10 * Math.PI; const pts = [];
      for (let j = 0; j <= 96; j++) { const a = j / 96 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(lo) * R * 1.002, Math.sin(a) * R * 1.002, Math.cos(a) * Math.sin(lo) * R * 1.002)); }
      globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    }

    const HN = small ? 40 : 72;
    const hubs = []; const hp = new Float32Array(HN * 3), hf = new Float32Array(HN), hph = new Float32Array(HN);
    for (let i = 0; i < HN; i++) { const idx = Math.floor(Math.random() * N); const v = new THREE.Vector3(pos[idx * 3], pos[idx * 3 + 1], pos[idx * 3 + 2]).multiplyScalar(1.01); hubs.push(v); hp.set([v.x, v.y, v.z], i * 3); hph[i] = Math.random(); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('aF', new THREE.BufferAttribute(hf, 1)); hg.setAttribute('aPh', new THREE.BufferAttribute(hph, 1));
    const hubMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: add,
      vertexShader: `attribute float aF; attribute float aPh; uniform float uPx; uniform float uTime; varying float vA; varying float vF;
        void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vec4 mv = viewMatrix * wp; gl_Position = projectionMatrix * mv;
        vec3 c = (modelMatrix * vec4(0.0,0.0,0.0,1.0)).xyz; float f = dot(normalize(wp.xyz - c), normalize(cameraPosition - wp.xyz));
        vA = smoothstep(-0.2, 0.6, f) * (0.55 + 0.25 * sin(uTime * 2.0 + aPh * 6.28)) + aF; vF = aF;
        gl_PointSize = uPx * (7.0 + aF * 20.0) * (15.0 / -mv.z); }`,
      fragmentShader: `uniform vec3 uC3; uniform vec3 uC1; varying float vA; varying float vF;
        void main(){ float d = length(gl_PointCoord - 0.5); float core = smoothstep(0.18, 0.0, d); float halo = smoothstep(0.5, 0.0, d) * 0.45; float ring = smoothstep(0.06, 0.0, abs(d - 0.36)) * vF;
        float a = (core + halo + ring) * vA; vec3 col = mix(uC3, vec3(1.0), core * 0.5 + vF * 0.4); gl_FragColor = vec4(col * a, a); }` });
    globe.add(new THREE.Points(hg, hubMat));

    const AN = small ? 22 : 44; const arcs = [];
    const arcMat = new THREE.LineBasicMaterial({ color: new THREE.Color(TINT.violet[1]), transparent: true, opacity: 0.28, blending: add, depthWrite: false });
    for (let i = 0; i < AN; i++) {
      let a, b, ang = 0, guard = 0;
      do { a = (Math.random() * HN) | 0; b = (Math.random() * HN) | 0; ang = hubs[a].angleTo(hubs[b]); guard++; } while ((a === b || ang < 0.5 || ang > 2.3) && guard < 40);
      const mid = hubs[a].clone().add(hubs[b]).normalize().multiplyScalar(R * (1.12 + ang * 0.28));
      const curve = new THREE.QuadraticBezierCurve3(hubs[a], mid, hubs[b]);
      globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), arcMat));
      arcs.push({ curve, a, b });
    }

    const PN = small ? 26 : 52, TR = 6, PT = PN * TR;
    const pp = new Float32Array(PT * 3), pa = new Float32Array(PT), ps = new Float32Array(PT), pc = new Float32Array(PT * 3);
    const pkts = [];
    const pcols = [new THREE.Color('#FFB07A'), new THREE.Color('#C3A4FF'), new THREE.Color('#86EFAC'), new THREE.Color('#ffffff')];
    for (let i = 0; i < PN; i++) {
      const col = pcols[i % pcols.length];
      pkts.push({ arc: (Math.random() * AN) | 0, t: Math.random(), sp: 0.18 + Math.random() * 0.25, rev: Math.random() < 0.5 });
      for (let j = 0; j < TR; j++) { pc.set([col.r, col.g, col.b], (i * TR + j) * 3); ps[i * TR + j] = (j === 0 ? 11 : 7 - j) ; }
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aA', new THREE.BufferAttribute(pa, 1)); pg.setAttribute('aS', new THREE.BufferAttribute(ps, 1)); pg.setAttribute('aC', new THREE.BufferAttribute(pc, 3));
    const pktMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: add,
      vertexShader: `attribute float aA; attribute float aS; attribute vec3 aC; uniform float uPx; varying float vA; varying vec3 vC;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; vA = aA; vC = aC; gl_PointSize = uPx * aS * (15.0 / -mv.z); }`,
      fragmentShader: `varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = (smoothstep(0.5, 0.0, d) * 0.6 + smoothstep(0.16, 0.0, d)) * vA; gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.12,0.0,d)) * a, a); }` });
    const pktPts = new THREE.Points(pg, pktMat); globe.add(pktPts);

    const ribbons = new THREE.Group(); scene.add(ribbons);
    const RVS = `varying vec2 vUv; varying float vF; void main(){ vUv = uv; vec3 n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vF = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`;
    const RFS = `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uSpd; uniform float uOff; uniform float uI; uniform float uG;
      varying vec2 vUv; varying float vF;
      void main(){ float x = vUv.x; float fade = smoothstep(0.0, 0.2, x) * smoothstep(1.0, 0.8, x);
      float ph = fract(x - uTime * uSpd + uOff); float pulse = exp(-pow((ph - 0.5) * 7.0, 2.0)) + 0.6 * exp(-pow((fract(ph + 0.37) - 0.5) * 14.0, 2.0));
      vec3 col = mix(uA, uB, x); float core = pow(vF, uG); float a = (0.18 + 1.4 * pulse) * fade * core * uI; gl_FragColor = vec4(col * a, a); }`;
    const ribMats = [];
    const mkRibbon = (amp, f, phs, y0, z0, spd, off) => {
      const pts = []; for (let x = -26; x <= 26; x += 1.3) pts.push(new THREE.Vector3(x, y0 + amp * Math.sin(x * f + phs) + 0.6 * Math.sin(x * f * 2.3 + phs * 2), z0 + 2.6 * Math.cos(x * f * 0.7 + phs)));
      const curve = new THREE.CatmullRomCurve3(pts);
      [[0.024, 0.5, 1.0], [0.2, 2.6, 0.22]].forEach(([rad, g, inten]) => {
        const m = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uA: { value: new THREE.Color(TINT.violet[2]) }, uB: { value: new THREE.Color(TINT.violet[1]) }, uSpd: { value: spd }, uOff: { value: off }, uI: { value: inten }, uG: { value: g } }, vertexShader: RVS, fragmentShader: RFS, transparent: true, depthWrite: false, blending: add, side: THREE.DoubleSide });
        ribMats.push(m);
        ribbons.add(new THREE.Mesh(new THREE.TubeGeometry(curve, small ? 220 : 420, rad, 8, false), m));
      });
    };
    mkRibbon(3.2, 0.11, 0.4, -1.2, -4, 0.09, 0.0);
    mkRibbon(2.4, 0.14, 2.2, 1.8, -7, 0.06, 0.45);
    if (!small) mkRibbon(2.0, 0.09, 4.1, -3.6, -2, 0.075, 0.8);

    const DN = small ? 700 : 1500; const dp = new Float32Array(DN * 3), dph = new Float32Array(DN);
    for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - 0.5) * 70; dp[i * 3 + 1] = (Math.random() - 0.5) * 40; dp[i * 3 + 2] = -Math.random() * 40 + 6; dph[i] = Math.random(); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('aPh', new THREE.BufferAttribute(dph, 1));
    const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: add,
      vertexShader: `attribute float aPh; uniform float uTime; uniform float uPx; varying float vA;
        void main(){ vec3 p = position; p.y = mod(p.y + uTime * (0.25 + aPh * 0.5) + 20.0, 40.0) - 20.0; p.x += sin(uTime * 0.2 + aPh * 20.0) * 0.6;
        vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv; vA = (0.25 + 0.75 * aPh) * (0.5 + 0.5 * sin(uTime * 2.0 + aPh * 30.0)); gl_PointSize = uPx * (1.2 + aPh * 2.2) * (15.0 / -mv.z); }`,
      fragmentShader: `uniform vec3 uC2; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA * 0.55; gl_FragColor = vec4(mix(uC2, vec3(1.0), 0.4) * a, a); }` }));
    scene.add(dust);

    const tmp = new THREE.Vector3(); const cT = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
    let rotY = 0, wx = 0, wy = 0, ws = 1;
    const self = this;
    this.gl = {
      resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); },
      burst() { for (let i = 0; i < 10; i++) { const p = pkts[(Math.random() * PN) | 0]; p.t = 0; p.arc = (Math.random() * AN) | 0; p.sp = 0.6 + Math.random() * 0.4; } self.warpV = Math.max(self.warpV, 0.35); },
      dispose() { renderer.dispose(); },
      frame(dt, o) {
        U.uTime.value += dt * (1 + o.warp * 2);
        const lf = Math.min(1, dt * 1.5);
        cT[0].set(o.tint[0]); cT[1].set(o.tint[1]); cT[2].set(o.tint[2]);
        U.uC1.value.lerp(cT[0], lf); U.uC2.value.lerp(cT[1], lf); U.uC3.value.lerp(cT[2], lf);
        lineMat.color.copy(U.uC1.value); arcMat.color.copy(U.uC2.value);
        ribMats.forEach((m, i) => { m.uniforms.uA.value.copy(i % 4 < 2 ? U.uC3.value : U.uC1.value); m.uniforms.uB.value.copy(U.uC2.value); });
        const tx = o.home && o.wide ? 5.4 * (1 - o.k) : 0, ty = o.home ? 0.2 * (1 - o.k) + o.k * 0.6 : 0.3, ts = o.home ? 1.12 + o.k * 0.2 : 1.25;
        wx += (tx - wx) * Math.min(1, dt * 2.5); wy += (ty - wy) * Math.min(1, dt * 2.5); ws += (ts - ws) * Math.min(1, dt * 2.5);
        world.position.set(wx, wy, 0); world.scale.setScalar(ws);
        rotY += dt * (0.055 + o.warp * 0.9);
        globe.rotation.y = rotY + o.nx * 0.35; globe.rotation.x = 0.32 + o.ny * 0.18 + o.sy * 0.00012; globe.rotation.z = -0.12;
        ribbons.rotation.z = Math.sin(U.uTime.value * 0.05) * 0.06 + o.nx * 0.05; ribbons.position.y = Math.sin(U.uTime.value * 0.08) * 0.4 - o.sy * 0.0006;
        dust.position.y = -o.sy * 0.002;
        const ck = 1 - Math.exp(-dt * 1.6); cam.position.x += (o.nx * 2.4 - cam.position.x) * ck;
        cam.position.y += (-o.ny * 1.6 - cam.position.y) * ck;
        cam.position.z = 17 + o.warp * 7; cam.lookAt(0, 0, 0);
        const sp = 1 + o.warp * 3;
        for (let i = 0; i < PN; i++) {
          const p = pkts[i]; p.t += dt * p.sp * sp;
          if (p.t >= 1) { const arc = arcs[p.arc]; const h = p.rev ? arc.a : arc.b; hf[h] = 1; p.t = 0; p.arc = (Math.random() * AN) | 0; p.rev = Math.random() < 0.5; p.sp = 0.18 + Math.random() * 0.25; }
          const c = arcs[p.arc].curve;
          for (let j = 0; j < TR; j++) {
            const tt = Math.max(0, p.t - j * 0.018); c.getPoint(p.rev ? 1 - tt : tt, tmp);
            const k = i * TR + j; pp[k * 3] = tmp.x; pp[k * 3 + 1] = tmp.y; pp[k * 3 + 2] = tmp.z;
            pa[k] = (j === 0 ? 1 : 0.55 * (1 - j / TR)) * Math.min(1, p.t * 8) * Math.min(1, (1 - p.t) * 10 + 0.2);
          }
        }
        pg.attributes.position.needsUpdate = true; pg.attributes.aA.needsUpdate = true;
        for (let i = 0; i < HN; i++) hf[i] *= Math.pow(0.08, dt);
        hg.attributes.aF.needsUpdate = true;
        renderer.render(scene, cam);
      }
    };
    if (this.reduce) this.gl.frame(0.016, { nx: 0, ny: 0, k: 0, home: true, wide: this.state.wide, warp: 0, tint: this.tint, sy: 0 });
    cv.animate && cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-out' });
  }
}
