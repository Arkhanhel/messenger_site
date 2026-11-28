/*
 * Secretly — Liquid Glass engine
 * Refraction + chromatic dispersion + top highlight + rim light + cursor reflection
 * for every element with a CSS backdrop-filter (plus [data-glass], [data-spot], [data-tilt] cards).
 *
 *   import { LiquidGlass } from './liquid-glass.js';
 *   const glass = new LiquidGlass(document.getElementById('app')).start();
 *   glass.setOptions({ glassBevel: 40 });   // live re-tune
 *   glass.destroy();                        // on unmount
 *
 * Opt an element out with data-glass="off".
 * Refraction (backdrop-filter: url(#svg-filter)) works in Chromium only; Safari / Firefox
 * fall back to blur + highlight + rim light automatically.
 */
export const GLASS_DEFAULTS = { glassRefract: true, glassRefraction: 3, glassBevel: 70, glassDispersion: 2.3, glassBlur: 1, glassSaturation: 1.55, glassBrightness: 0.8, glassHighlight: 0, glassRim: 0.12, glassSheen: 0.07, glassFrost: 0.01 };

export class LiquidGlass {
  constructor(root, options = {}) {
    this.rootRef = { current: root };
    this.props = { ...GLASS_DEFAULTS, ...options };
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.fine = matchMedia('(pointer: fine)').matches;
    this.lpx = null; this.lpy = null; this.lightDirty = true; this.lf = 0;
  }
  start() {
    this.initGlass();
    this._move = e => { if (e.pointerType === 'mouse') { this.lpx = e.clientX; this.lpy = e.clientY; this.lightDirty = true; } };
    this._scroll = () => { this.lightDirty = true; };
    addEventListener('pointermove', this._move, { passive: true });
    addEventListener('scroll', this._scroll, { passive: true });
    const loop = now => {
      this._raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      this.lf++;
      if ((this.lightDirty && this.lf % 3 === 0) || (this.lpx == null && this.lf % 6 === 0) || this.lf % 30 === 0) { this.lightDirty = false; this.updateLight(now); }
    };
    this._raf = requestAnimationFrame(loop);
    return this;
  }
  setOptions(o) { this.props = { ...this.props, ...o }; const sg = this.glassSig(); if (sg !== this._gsig) { this._gsig = sg; this.rebuildGlass(); } }
  destroy() {
    cancelAnimationFrame(this._raf);
    removeEventListener('pointermove', this._move); removeEventListener('scroll', this._scroll);
    this.gio && this.gio.disconnect(); this.gro && this.gro.disconnect(); this.mo && this.mo.disconnect();
    if (this.glassSvg) this.glassSvg.remove();
  }

  gp() {
    const p = this.props || {}, v = (k, d) => (p[k] ?? d);
    return { refr: v('glassRefraction', 3), bevel: v('glassBevel', 24), disp: v('glassDispersion', 1.55), blur: v('glassBlur', 1.5), sat: v('glassSaturation', 1.8), bri: v('glassBrightness', 1.06), hl: v('glassHighlight', 0.5), rim: v('glassRim', 0.25), sheen: v('glassSheen', 0.12), frost: v('glassFrost', 0.04), on: v('glassRefract', true) };
  }
  glassSig() { return JSON.stringify(this.gp()); }
  initGlass() {
    const root = this.rootRef.current; if (!root) return;
    const NS = 'http://www.w3.org/2000/svg';
    this.refract = !!window.chrome && !this.reduce;
    this.glassSet = new WeakMap(); this.allGlass = []; this.glassCache = new Map(); this.gid = 0; this._gsig = this.glassSig();
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
    this.glassDefs = document.createElementNS(NS, 'defs'); svg.appendChild(this.glassDefs); document.body.appendChild(svg); this.glassSvg = svg;
    this.gio = new IntersectionObserver(es => es.forEach(e => this.applyGlass(e.target, e.isIntersecting)), { rootMargin: '160px' });
    this.gro = new ResizeObserver(es => es.forEach(e => { const g = this.glassSet.get(e.target); if (g && g.vis) { clearTimeout(g.rt); g.rt = setTimeout(() => this.applyGlass(e.target, true), 90); } }));
    this.mo = new MutationObserver(() => { clearTimeout(this.mot); this.mot = setTimeout(() => this.scanGlass(), 140); });
    this.mo.observe(root, { childList: true, subtree: true });
    this.scanGlass();
  }
  splitShadow(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
  glassShadow(g) {
    const H = this.gp().hl;
    const top = [`inset 0 1px 0.5px rgba(255,255,255,${(0.6 * H).toFixed(3)})`, `inset 0 ${Math.round(8 + 10 * H)}px ${Math.round(16 + 18 * H)}px -${Math.round(12 + 8 * H)}px rgba(255,255,255,${(0.3 * H).toFixed(3)})`, `inset 0 -1px 1px rgba(255,255,255,${(0.07 * H).toFixed(3)})`];
    return top.concat(g.sh0).join(', ');
  }
  scanGlass() {
    const root = this.rootRef.current; if (!root || !this.glassSet) return;
    root.querySelectorAll('[style*="backdrop-filter"], [data-spot], [data-tilt], [data-glass]').forEach(el => {
      if (this.glassSet.has(el) || el.dataset.glass === 'off') return;
      const cs = getComputedStyle(el);
      // Site change: glass surfaces are styled from the stylesheet (classes + data-glass), not only
      // from inline styles, so the original blur and drop shadow are read from the computed style.
      const cssBf = cs.backdropFilter && cs.backdropFilter !== 'none' ? cs.backdropFilter : (cs.webkitBackdropFilter && cs.webkitBackdropFilter !== 'none' ? cs.webkitBackdropFilter : '');
      if (!el.style.backdropFilter && !cssBf) {
        if (cs.backgroundImage === 'none' && /rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) return;
        el.style.backdropFilter = 'blur(6px)';
      }
      const shSrc = el.style.boxShadow || (cs.boxShadow && cs.boxShadow !== 'none' ? cs.boxShadow : '');
      const sh0 = this.splitShadow(shSrc).filter(x => x && !/\binset\b/.test(x));
      if (cs.position === 'static') el.style.position = 'relative';
      const mkL = css => { const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;' + css; el.appendChild(s); return s; };
      const sheen = mkL('z-index:0;');
      const rim = mkL('z-index:0;padding:1px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);');
      const g = { base: el.style.backdropFilter || cssBf || 'blur(12px)', key: null, vis: false, sheen, rim, el, sh0 };
      el.style.boxShadow = this.glassShadow(g);
      this.glassSet.set(el, g); this.allGlass.push(g);
      this.gio.observe(el); if (this.refract) this.gro.observe(el);
    });
    this.lightDirty = true;
  }
  rebuildGlass() {
    if (!this.glassSet) return;
    this.glassCache.clear(); while (this.glassDefs.firstChild) this.glassDefs.firstChild.remove();
    this.allGlass = this.allGlass.filter(g => g.el.isConnected);
    this.allGlass.forEach(g => { g.key = null; g.el.style.boxShadow = this.glassShadow(g); if (g.vis) this.applyGlass(g.el, true); });
    this.lightDirty = true;
  }
  updateLight(now) {
    if (!this.glassSet) return;
    const P = this.gp();
    const auto = !this.fine || this.lpx == null;
    const lx = auto ? innerWidth * (0.3 + Math.sin(now / 2600) * 0.25) : this.lpx;
    const ly = auto ? innerHeight * (0.12 + Math.cos(now / 3100) * 0.1) : this.lpy;
    (this.visGlass || []).forEach(g => {
      if (!g.el.isConnected) return;
      const r = g.el.getBoundingClientRect(); if (!r.width) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const off = Math.round(Math.max(-35, Math.min(35, -(lx - cx) / (r.width + 300) * 50)) / 2) * 2;
      const near = Math.round(Math.max(0, 1 - Math.hypot(lx - cx, ly - cy) / (Math.max(r.width, r.height) + 500)) * 20) / 20;
      const a = P.rim * (0.75 + near * 0.5);
      const rimV = `linear-gradient(${(180 + off).toFixed(1)}deg, rgba(255,255,255,${Math.min(1, a).toFixed(3)}) 0%, rgba(255,255,255,${(a * 0.25).toFixed(3)}) 22%, rgba(255,255,255,0) 45%, rgba(255,255,255,0) 78%, rgba(255,255,255,${(a * 0.22).toFixed(3)}) 100%)`;
      if (g.lr !== rimV) { g.lr = rimV; g.rim.style.background = rimV; }
      const hx = Math.round(Math.max(-0.2, Math.min(1.2, (lx - r.left) / r.width)) * 50) * 2, hy = Math.round(Math.max(-0.2, Math.min(1.2, (ly - r.top) / r.height)) * 50) * 2;
      const shV = `radial-gradient(${Math.round(Math.max(r.width, r.height) * 0.9)}px circle at ${hx.toFixed(1)}% ${hy.toFixed(1)}%, rgba(255,255,255,${(P.sheen * (0.4 + near)).toFixed(3)}), rgba(255,255,255,0) 62%), linear-gradient(180deg, rgba(255,255,255,${(P.hl * 0.16).toFixed(3)}) 0%, rgba(255,255,255,0) 30%), rgba(255,255,255,${P.frost.toFixed(3)})`;
      if (g.ls !== shV) { g.ls = shV; g.sheen.style.background = shV; }
    });
  }
  applyGlass(el, vis) {
    const g = this.glassSet.get(el); if (!g) return; g.vis = vis;
    this.visGlass = this.visGlass || [];
    const vi = this.visGlass.indexOf(g); if (vis && vi < 0) this.visGlass.push(g); if (!vis && vi >= 0) this.visGlass.splice(vi, 1);
    this.lightDirty = true;
    const P = this.gp(), plain = `blur(${P.blur}px) saturate(${P.sat}) brightness(${P.bri})`;
    // Site change: without refraction (Safari, Firefox, reduced motion) the near-zero blur tuned for
    // refracted glass would leave text over the 3D scene unreadable, so keep the surface's own blur.
    if (!this.refract || !P.on || P.refr <= 0) return;
    if (!vis) { if (el.style.backdropFilter !== plain) el.style.backdropFilter = plain; return; }
    const w = el.offsetWidth, h = el.offsetHeight; if (w < 10 || h < 10) return;
    let r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; r = Math.min(r, h / 2, w / 2);
    const key = `${w}x${h}r${Math.round(r)}`;
    if (g.key !== key || !this.glassCache.has(key)) { g.key = key; g.fid = this.glassFilter(w, h, r, key); }
    const v = `url(#${g.fid}) ${plain}`;
    if (el.style.backdropFilter !== v) el.style.backdropFilter = v;
  }
  glassFilter(w, h, r, key) {
    if (this.glassCache.has(key)) return this.glassCache.get(key);
    const P = this.gp();
    const NS = 'http://www.w3.org/2000/svg', id = 'lg' + (++this.gid);
    const B = Math.max(3, Math.min(P.bevel, Math.min(w, h) * 0.48));
    const ds = Math.min(1, 320 / Math.max(w, h)), cw = Math.max(4, Math.round(w * ds)), ch = Math.max(4, Math.round(h * ds));
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(cw, ch), D = img.data, hx = w / 2, hy = h / 2;
    for (let y = 0; y < ch; y++) {
      const py = (y + 0.5) / ds, dy = py - hy, ay = Math.abs(dy), qy = ay - (hy - r), sy = dy < 0 ? -1 : 1;
      for (let x = 0; x < cw; x++) {
        const px = (x + 0.5) / ds, dx = px - hx, ax = Math.abs(dx), qx = ax - (hx - r), sx = dx < 0 ? -1 : 1;
        let dist, nx, ny;
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = l - r; nx = qx / l * sx; ny = qy / l * sy; }
        else { dist = Math.max(qx, qy) - r; if (qx > qy) { nx = sx; ny = 0; } else { nx = 0; ny = sy; } }
        const ins = -dist; let m = 0;
        if (ins >= 0 && ins < B) { const t = 1 - ins / B; m = 1 - Math.sqrt(1 - t * t); }
        const i = (y * cw + x) * 4; D[i] = 128 + nx * m * 127; D[i + 1] = 128 + ny * m * 127; D[i + 2] = 128; D[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const f = document.createElementNS(NS, 'filter');
    [['id', id], ['x', '0'], ['y', '0'], ['width', w], ['height', h], ['filterUnits', 'userSpaceOnUse'], ['color-interpolation-filters', 'sRGB']].forEach(([k, v]) => f.setAttribute(k, v));
    const fi = document.createElementNS(NS, 'feImage');
    fi.setAttribute('href', cv.toDataURL()); fi.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', fi.getAttribute('href'));
    [['x', '0'], ['y', '0'], ['width', w], ['height', h], ['preserveAspectRatio', 'none'], ['result', 'm']].forEach(([k, v]) => fi.setAttribute(k, v));
    f.appendChild(fi);
    const S = Math.min(140, B * 1.8 * P.refr), mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); attrs.forEach(([k, v]) => n.setAttribute(k, v)); f.appendChild(n); return n; };
    if (P.disp <= 0.01) mk('feDisplacementMap', [['in', 'SourceGraphic'], ['in2', 'm'], ['scale', S.toFixed(1)], ['xChannelSelector', 'R'], ['yChannelSelector', 'G']]);
    else {
      const ks = { r: 1 + 0.06 * P.disp, g: 1 - 0.06 * P.disp, b: 1 - 0.18 * P.disp };
      const mats = { r: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', g: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', b: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' };
      ['r', 'g', 'b'].forEach(c => {
        mk('feDisplacementMap', [['in', 'SourceGraphic'], ['in2', 'm'], ['scale', (S * ks[c]).toFixed(1)], ['xChannelSelector', 'R'], ['yChannelSelector', 'G'], ['result', 'd' + c]]);
        mk('feColorMatrix', [['in', 'd' + c], ['type', 'matrix'], ['values', mats[c]], ['result', 'c' + c]]);
      });
      mk('feBlend', [['in', 'cr'], ['in2', 'cg'], ['mode', 'screen'], ['result', 'rg']]);
      mk('feBlend', [['in', 'rg'], ['in2', 'cb'], ['mode', 'screen']]);
    }
    this.glassDefs.appendChild(f);
    this.glassCache.set(key, id);
    return id;
  }
}
