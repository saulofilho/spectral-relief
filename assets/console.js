/* Spectral Relief · the console
   The proof's controls drawn as an inked equipment panel, after printed cockpit and synth
   illustrations: plates in an inked chassis, knurled knobs lit from the left, hard contact shadows
   that fade into a halftone screen, 7-segment readouts in recessed windows, a VU meter and a print
   control strip. The whole drawing goes through one filter that wobbles the ink and wears it
   with paper specks, like a scanned print.
   It owns no state: every knob, key and switch drives the plain HTML control it stands for
   (under "Precise controls") and follows it back, so both stay in step. */
(() => {
"use strict";
const host = document.getElementById("console");
if (!host) return;
const INK = "#26282D", FACE = "#EEEDE9", PAPER = "#F6F5F1";
const $ = id => document.getElementById(id);

/* ---------- projection ----------
   A real orthographic camera, square to the panel and raised ELEV degrees above its plane. Widths
   keep their true size, depth is foreshortened by sin(ELEV) and height rises straight up by
   cos(ELEV), so plates stay rectangular and every circle becomes the same upright ellipse.
   Parts are drawn in panel coordinates; m is "up" in those coordinates, so lifting a point by z
   is p + m·z and an extruded part is the hull of its base and its top. */
const ELEV = 56 * Math.PI / 180;
const MX = { a: 1, b: 0, c: 0, d: Math.sin(ELEV) };
const NS = [0, -Math.cos(ELEV)];
const det = MX.a * MX.d - MX.b * MX.c;
const m = [(MX.d * NS[0] - MX.c * NS[1]) / det, (-MX.b * NS[0] + MX.a * NS[1]) / det];
const mh = (() => { const l = Math.hypot(m[0], m[1]); return [m[0] / l, m[1] / l]; })();
const S = [0.85, 0.32];                          // light from the left: shadows fall right
const L = (() => { const v = [-0.8, 0.6], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; })();
const AL = Math.atan2(L[1], L[0]);

const f = n => Math.round(n * 10) / 10;
const P = pts => "M" + pts.map(p => f(p[0]) + " " + f(p[1])).join("L") + "Z";
const path = (pts, fill, stroke, w) =>
  `<path d="${P(pts)}" fill="${fill || "none"}"${stroke ? ` stroke="${stroke}" stroke-width="${w || 1.5}" stroke-linejoin="round"` : ""}/>`;
const ln = (p, q, col, w) =>
  `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const circ = (c, r, n = 44) => { const o = []; for (let i = 0; i < n; i++) o.push(polar(c, r, i / n * Math.PI * 2)); return o; };
const arc = (c, r, a0, a1, n = 14) => { const o = []; for (let i = 0; i <= n; i++) o.push(polar(c, r, a0 + (a1 - a0) * i / n)); return o; };
const lp = (p, z) => [p[0] + m[0] * z, p[1] + m[1] * z];
const lift = (pts, z) => pts.map(p => lp(p, z));
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return lo.concat(up);
}
const prism = (sh, z0, z1) => hull(lift(sh, z0).concat(lift(sh, z1)));
const cast = (sh, z, k = 1) => hull(sh.concat(sh.map(p => [p[0] + S[0] * z * k, p[1] + S[1] * z * k])));
const visible = a => -(Math.cos(a) * mh[0] + Math.sin(a) * mh[1]);
const lightOn = a => Math.cos(a) * L[0] + Math.sin(a) * L[1];
// shadows: a short solid core at the foot, then a long fade in the halftone screen
const shadows = (sh, z) => ({ core: P(cast(sh, z, 0.1)), long: P(cast(sh, z, 1)) });

/* ---------- printed (static) parts ---------- */
let ST = "", NUM = "";      // NUM: scale numbers, printed above the shadows so they stay readable
const T = (x, y, s, size = 18, anchor = "middle", fill, cls) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${anchor}"${fill ? ` fill="${fill}"` : ""}${cls ? ` class="${cls}"` : ""}>${s}</text>`;
const mono = (x, y, s, size = 10, anchor = "start") => T(x, y, s, size, anchor, null, "mono");
const tw = (s, size) => s.length * size * 0.5;
function lineLabel(x0, x1, y, s, size = 21, sub) {
  const mid = (x0 + x1) / 2, w = tw(s, size) / 2 + 12;
  ST += ln([x0, y], [mid - w, y], INK, 2.4) + ln([mid + w, y], [x1, y], INK, 2.4) + T(mid, y + size * 0.36, s, size);
  ST += ln([x0, y - 4], [x0, y + 4], INK, 2.4) + ln([x1, y - 4], [x1, y + 4], INK, 2.4);
  if (sub) ST += mono(x1, y + 20, sub, 10, "end");
}
function panel(x0, y0, x1, y1, tag) {
  ST += path(rect(x0, y0, x1 - x0, y1 - y0), FACE, INK, 2.2);
  ST += `<path d="${P(rect(x0, y0, x1 - x0, y1 - y0))}" fill="url(#ht-face)" mask="url(#m-face)"/>`;    // tone darkens down the plate
  ST += path(rect(x0 + 7, y0 + 7, x1 - x0 - 14, y1 - y0 - 14), "none", INK, 0.7);
  if (tag) ST += mono(x0 + 32, y1 - 14, tag, 9);
  return { x0, y0, x1, y1 };
}
function scale(c, r, a0, a1, labels, n = 20) {
  const every = n / (labels.length - 1);
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, major = i % every === 0;
    ST += ln(polar(c, r, a), polar(c, r + (major ? 9 : 4), a), INK, major ? 1.9 : 1);
  }
  ST += path(arc(c, r - 2.5, a0, a1, 30).concat(arc(c, r - 2.5, a1, a0, 30)), "none", INK, 0.8);
  labels.forEach((s, i) => {
    if (!s) return;
    const a = a0 + (a1 - a0) * i / (labels.length - 1), p = polar(c, r + 20 + 6 * Math.max(0, -Math.sin(a)), a);
    NUM += T(p[0], p[1] + 4.5, s, 12.5);
  });
}
function detentLabels(c, angles, labels, size = 15) {
  const r = 94;                    // clears the pointer at every detent
  angles.forEach((a, i) => {
    ST += ln(polar(c, 52, a), polar(c, 64, a), INK, 2);
    const p = polar(c, r, a);
    NUM += T(p[0], p[1] + size * 0.36, labels[i], size);
  });
}
function regMark(x, y) {
  ST += path(circ([x, y], 9, 24), "none", INK, 1.2) + ln([x - 14, y], [x + 14, y], INK, 1) + ln([x, y - 14], [x, y + 14], INK, 1);
  ST += path(arc([x, y], 4.5, -Math.PI / 2, 0, 6).concat([[x, y]]), INK) + path(arc([x, y], 4.5, Math.PI / 2, Math.PI, 6).concat([[x, y]]), INK);
}

/* ---------- parts ---------- */
const comps = [];
const add = c => { c.i = comps.length; comps.push(c); return c; };
function update(c) {
  if (!c.g) return;
  c.g.innerHTML = c.render();
  if (c.shCore) { const s = c.shadow(); c.shCore.setAttribute("d", s.core); c.shLong.setAttribute("d", s.long); }
}

// a lit, knurled cylinder from z0 to z1: dark body, a paper band where the light falls, ridges across it
function cylinder(c, r, z0, z1, rot, ridges) {
  let s = path(prism(circ(c, r), z0, z1), INK);
  const b0 = AL - 0.5, b1 = AL + 0.12;
  const band = arc(c, r * 0.985, b0, b1, 10).map(p => lp(p, z0 + 1.5)).concat(arc(c, r * 0.985, b1, b0, 10).map(p => lp(p, z1 - 1.5)));
  s += path(band, PAPER);
  for (let i = 0; i < ridges; i++) {
    const a = rot + i * 2 * Math.PI / ridges, d = ((a - b0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const p = polar(c, r * 0.99, a);
    if (d < b1 - b0) s += ln(lp(p, z0 + 1.5), lp(p, z1 - 1.5), INK, 1.3);
    else if (visible(a) > 0.1 && lightOn(a) > -0.1) s += ln(lp(p, z0 + (z1 - z0) * 0.5), lp(p, z1 - 2), PAPER, 0.8);
  }
  if (ridges && visible(rot) > 0.15) { const p = polar(c, r * 0.99, rot); s += ln(lp(p, z0 + 2), lp(p, z1 - 1), PAPER, 2.4); }  // index stripe down the side
  return s;
}

function Knob(o) {
  const k = add(Object.assign({ solid: true, r: 24, h: 34, z0: 0, ridges: 24,
    mode: "range", v: 0.5, a0: 0.75 * Math.PI, a1: 2.25 * Math.PI, rot: -Math.PI / 2, acc: 0, skirt: null }, o));
  const setRot = () => { k.rot = k.mode === "range" ? k.a0 + k.v * (k.a1 - k.a0) : k.angles[k.idx]; };
  setRot();
  k.render = () => {
    const c = [k.x, k.y]; let s = "", z = k.z0;
    if (k.skirt) {
      const sk = circ(c, k.skirt.r);
      s += cylinder(c, k.skirt.r, z, z + k.skirt.h, 0, 0) + path(lift(sk, z + k.skirt.h), FACE, INK, 1.8);
      s += path(lift(circ(c, k.skirt.r - 5), z + k.skirt.h), "none", INK, 0.8);
      s += ln(lp(polar(c, k.r + 3, k.rot), z + k.skirt.h), lp(polar(c, k.skirt.r * 0.97, k.rot), z + k.skirt.h), INK, 3.6);
      z += k.skirt.h;
    }
    s += cylinder(c, k.r, z, z + k.h, k.rot, k.ridges);
    const top = z + k.h;
    s += path(lift(circ(c, k.r), top), FACE, INK, 2);
    s += path(lift(circ(c, k.r * 0.7), top), "none", INK, 0.9);
    for (let i = 0; i < k.ridges; i += 2) {
      const a = k.rot + i * 2 * Math.PI / k.ridges;
      s += ln(lp(polar(c, k.r * 0.84, a), top), lp(polar(c, k.r * 0.99, a), top), INK, 1);
    }
    s += ln(lp(polar(c, k.r * 0.1, k.rot), top), lp(polar(c, k.r * 0.92, k.rot), top), INK, 3.6);
    return s;
  };
  k.shadow = () => shadows(circ([k.x, k.y], k.skirt ? k.skirt.r : k.r, 28), k.z0 + k.h + (k.skirt ? k.skirt.h : 0));
  k.turn = d => {
    if (k.mode === "range") { k.v = Math.min(1, Math.max(0, k.v + d * 0.004)); k.onChange && k.onChange(k.v); }
    else {
      k.acc += d;
      while (Math.abs(k.acc) > 26) {
        const s = Math.sign(k.acc); k.acc -= s * 26;
        const ni = Math.min(k.angles.length - 1, Math.max(0, k.idx + s));
        if (ni !== k.idx) { k.idx = ni; k.onChange && k.onChange(k.idx); }
      }
    }
    setRot(); update(k);
  };
  k.set = v => { if (k.mode === "range") k.v = v; else k.idx = v; setRot(); update(k); };
  return k;
}

function PointerKnob(o) {      // chicken-head selector on a round skirt
  const k = Knob(Object.assign({ ridges: 0, mode: "detent", r: 20, len: 46, h: 30 }, o));
  k.shape = () => hull(circ([k.x, k.y], k.r, 36).concat(circ(polar([k.x, k.y], k.len, k.rot), k.r * 0.42, 18)));
  k.render = () => {
    const c = [k.x, k.y], sh = k.shape(), top = 8 + k.h;
    let s = cylinder(c, k.r * 1.5, 0, 8, 0, 0) + path(lift(circ(c, k.r * 1.5), 8), FACE, INK, 1.6);
    s += path(lift(circ(c, k.r * 1.5 - 5), 8), "none", INK, 0.8);
    s += path(prism(sh, 8, top), INK);
    const p0 = polar(c, k.r * 0.95, AL - 0.1), p1 = polar(c, k.r * 0.95, AL + 0.4);   // light catches the left flank
    s += path([lp(p0, 10), lp(p1, 10), lp(p1, top - 2), lp(p0, top - 2)], PAPER);
    s += path(lift(sh, top), FACE, INK, 2);
    s += ln(lp(polar(c, k.r * 0.2, k.rot), top), lp(polar(c, k.len * 0.9, k.rot), top), INK, 3.6);
    return s;
  };
  k.shadow = () => shadows(hull(k.shape().concat(circ([k.x, k.y], k.r * 1.5, 24))), 8 + k.h);
  return k;
}

function Key(o) {      // square legend key with chamfered cap; lit keys are inked and sit lower
  const k = add(Object.assign({ solid: true, z: 14, w: 120, h: 52, lit: false, down: false }, o));
  const zh = () => k.down ? 4 : k.lit ? k.z * 0.45 : k.z;
  k.render = () => {
    const h = zh(), sh = rect(k.x, k.y, k.w, k.h), inner = rect(k.x + 7, k.y + 7, k.w - 14, k.h - 14);
    let s = path(prism(sh, 0, h), INK);
    s += path([lp(sh[3], 1.5), lp(sh[0], 1.5), lp(sh[0], h - 1), lp(sh[3], h - 1)], PAPER);     // lit left side
    s += path(lift(sh, h), k.lit ? INK : FACE, INK, 2);
    s += path(lift(inner, h), k.lit ? INK : PAPER, k.lit ? PAPER : INK, 1);
    sh.forEach((p, i) => s += ln(lp(p, h), lp(inner[i], h), k.lit ? PAPER : INK, 0.9));
    const c = lp([k.x + k.w / 2, k.y + k.h / 2 + 6.5], h);
    s += T(c[0], c[1], k.label, 18, "middle", k.lit ? PAPER : INK);
    return s;
  };
  k.shadow = () => shadows(rect(k.x, k.y, k.w, k.h), zh());
  k.press = () => { k.down = true; update(k); };
  k.release = () => { k.down = false; update(k); };
  return k;
}

function Toggle(o) {
  const t = add(Object.assign({ solid: true, state: 0, len: 36, tilt: 0.55 }, o));
  t.geo = () => {
    const c = [t.x, t.y], sp = t.len * Math.sin(t.tilt) * (t.state ? 1 : -1);
    return { c, tp: [c[0], c[1] + sp], tz: 7 + t.len * Math.cos(t.tilt) };
  };
  t.render = () => {
    const { c, tp, tz } = t.geo();
    let s = path(circ(c, 19), PAPER, INK, 1.6) + path(circ(c, 15), "none", INK, 0.8);
    const nut = [0, 1, 2, 3, 4, 5].map(i => polar(c, 12, i * Math.PI / 3 + 0.3));
    s += path(prism(nut, 0, 7), INK);
    s += path([lp(nut[2], 1), lp(nut[3], 1), lp(nut[3], 6), lp(nut[2], 6)], PAPER);
    s += path(lift(nut, 7), FACE, INK, 1.5) + path(lift(circ(c, 6.5), 7), INK);
    const b0 = lp(c, 7), b1 = lp(tp, tz);
    s += path(hull(circ(b0, 4.8, 16).concat(circ(b1, 7.5, 20))), INK);
    s += ln([b0[0] - 2.6, b0[1] + 1], [b1[0] - 5, b1[1] + 2], PAPER, 2);
    s += path(circ(b1, 7.5, 20), FACE, INK, 1.8) + path(circ([b1[0] - 2, b1[1] - 2], 2.6, 10), "none", INK, 0.8);
    return s;
  };
  t.shadow = () => {
    const { c, tp, tz } = t.geo(), end = [tp[0] + S[0] * tz, tp[1] + S[1] * tz];
    return { core: P(cast(circ(c, 12, 14), 7, 0.5)), long: P(hull(circ(c, 6, 12).concat(circ(end, 7, 14)))) };
  };
  return t;
}

function Screw(o) {
  const s = add(Object.assign({ solid: true, r: 8.5, rot: Math.random() * 0.6 }, o));
  s.render = () => {
    const c = [s.x, s.y], z = 2.5;
    let o2 = path(prism(circ(c, s.r, 30), 0, z), INK) + path(lift(circ(c, s.r, 30), z), FACE, INK, 1.9);
    o2 += path(lift(circ(c, s.r * 0.68, 24), z), "none", INK, 0.9);
    for (const a of [s.rot, s.rot + Math.PI / 2]) o2 += ln(lp(polar(c, s.r * 0.6, a), z), lp(polar(c, s.r * 0.6, a + Math.PI), z), INK, s.r * 0.36);
    return o2;
  };
  s.shadow = () => shadows(circ([s.x, s.y], s.r, 16), 4);
  s.click = () => { s.rot += Math.PI / 6; update(s); };
  return s;
}
function plate(x, y) {
  ST += path(hull(circ([x - 20, y], 15, 24).concat(circ([x + 20, y], 15, 24))), FACE, INK, 2);
  Screw({ x: x - 20, y, r: 9.5 }); Screw({ x: x + 20, y, r: 9.5 });
}

function Jack(o) {     // patch socket: knurled nut, collar, black hole
  const j = add(Object.assign({ solid: true, r: 13 }, o));
  j.render = () => {
    const c = [j.x, j.y];
    let s = path(circ(c, j.r + 5), PAPER, INK, 1.2);
    s += cylinder(c, j.r, 0, 5, 0.2, 16) + path(lift(circ(c, j.r), 5), FACE, INK, 1.6);
    s += path(lift(circ(c, j.r * 0.62), 5), INK) + path(lift(circ(c, j.r * 0.3), 5), "#000");
    return s;
  };
  j.shadow = () => shadows(circ([j.x, j.y], j.r, 20), 5);
  return j;
}

function Led(o) {
  const l = add(Object.assign({ solid: true, r: 6, lit: false }, o));
  l.render = () => {
    const c = [l.x, l.y];
    let s = path(circ(c, l.r + 4), FACE, INK, 1.2) + path(prism(circ(c, l.r), 0, 5), INK);
    s += path(lift(circ(c, l.r), 5), l.lit ? INK : PAPER, INK, 1.4);
    s += path(lift(circ([l.x - 2, l.y - 2], 1.8, 8), 5), l.lit ? PAPER : INK);
    return s;
  };
  l.shadow = () => shadows(circ([l.x, l.y], l.r, 12), 5);
  return l;
}

function Meter(o) {    // VU meter: raised bezel, paper window, arc scale; the needle moves in its own layer
  const v = add(Object.assign({ solid: true, z: 7, a0: -0.75 * Math.PI, a1: -0.25 * Math.PI }, o));
  v.pivot = [v.x + v.w / 2, v.y + v.h - 18];
  v.R = v.h * 0.5;
  v.render = () => {
    const sh = rect(v.x, v.y, v.w, v.h), z = v.z, win = rect(v.x + 12, v.y + 12, v.w - 24, v.h - 24);
    let s = path(prism(sh, 0, z), INK) + path([lp(sh[3], 1), lp(sh[0], 1), lp(sh[0], z - 1), lp(sh[3], z - 1)], PAPER);
    s += path(lift(sh, z), FACE, INK, 2) + path(lift(win, z), PAPER, INK, 1.4);
    s += `<path d="${P(lift([win[0], win[1], [win[1][0] - 6, win[1][1] + 6], [win[0][0] + 6, win[0][1] + 6], [win[3][0] + 6, win[3][1] - 6], win[3]], z))}" fill="url(#ht-dense)"/>`;
    const c = v.pivot, n = 24;
    for (let i = 0; i <= n; i++) {
      const a = v.a0 + (v.a1 - v.a0) * i / n, major = i % 4 === 0;
      s += ln(lp(polar(c, v.R, a), z), lp(polar(c, v.R + (major ? 10 : 5), a), z), INK, major ? 1.8 : 1);
    }
    const hot = v.a0 + (v.a1 - v.a0) * 0.72;
    s += path(lift(arc(c, v.R - 2, hot, v.a1, 10).concat(arc(c, v.R - 7, v.a1, hot, 10)), z), INK);
    s += path(lift(arc(c, v.R - 2, v.a0, hot, 20).concat(arc(c, v.R - 3, hot, v.a0, 20)), z), INK);
    ["-20", "-10", "-5", "0", "+3"].forEach((t, i) => { const a = v.a0 + (v.a1 - v.a0) * [0, 0.28, 0.5, 0.72, 1][i], p = lp(polar(c, v.R + 20, a), z); s += T(p[0], p[1] + 4, t, 12); });
    const q = lp([c[0], c[1] - v.R * 0.45], z); s += T(q[0], q[1], "VU", 17);
    const q2 = lp([c[0], c[1] - v.R * 0.45 + 13], z); s += mono(q2[0], q2[1], "SR LEVEL", 8, "middle");
    return s;
  };
  v.shadow = () => shadows(rect(v.x, v.y, v.w, v.h), v.z);
  v.needle = t => {
    const a = v.a0 + (v.a1 - v.a0) * t, c = v.pivot, z = v.z;
    return ln(lp(polar(c, 6, a + Math.PI), z), lp(polar(c, v.R + 4, a), z), INK, 2) + path(lift(circ(c, 7, 16), z), INK);
  };
  return v;
}

function Slot(o) {      // recessed legend window: dark when off, paper with legend when lit
  const s = add(Object.assign({ flat: true, on: false }, o));
  s.render = () => {
    const r = rect(s.x, s.y, s.w, s.h);
    if (!s.on) return path(r, INK, INK, 2) + ln([s.x + 4, s.y + s.h - 4], [s.x + s.w - 4, s.y + s.h - 4], PAPER, 1)
      + ln([s.x + s.w - 4, s.y + 5], [s.x + s.w - 4, s.y + s.h - 4], PAPER, 0.7);
    return path(r, PAPER, INK, 2.2) + `<path d="${P([[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w - 4, s.y + 4], [s.x + 4, s.y + 4], [s.x + 4, s.y + s.h - 4], [s.x, s.y + s.h]])}" fill="${INK}"/>`
      + T(s.x + s.w / 2 + 2, s.y + s.h / 2 + 6.5, s.legend, Math.min(19, s.h * 0.52));
  };
  return s;
}

const SEG = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc",
  "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "" };
function seg7(x, y, w, h, ch, dp) {
  const t = w * 0.2, g = t * 0.2, L0 = x + t / 2, R0 = x + w - t / 2, T0 = y + t / 2, M0 = y + h / 2, B0 = y + h - t / 2;
  const sk = p => [p[0] + (y + h - p[1]) * 0.11, p[1]];
  const H = (xa, xb, yc) => [[xa + g, yc], [xa + g + t / 2, yc - t / 2], [xb - g - t / 2, yc - t / 2], [xb - g, yc], [xb - g - t / 2, yc + t / 2], [xa + g + t / 2, yc + t / 2]].map(sk);
  const V = (ya, yb, xc) => [[xc, ya + g], [xc + t / 2, ya + g + t / 2], [xc + t / 2, yb - g - t / 2], [xc, yb - g], [xc - t / 2, yb - g - t / 2], [xc - t / 2, ya + g + t / 2]].map(sk);
  const segs = { a: H(L0, R0, T0), g: H(L0, R0, M0), d: H(L0, R0, B0), f: V(T0, M0, L0), b: V(T0, M0, R0), e: V(M0, B0, L0), c: V(M0, B0, R0) };
  const on = SEG[ch] || "";
  let s = "";
  for (const k in segs) s += on.includes(k) ? path(segs[k], INK, INK, 0.6) : path(segs[k], "none", INK, 0.6);
  if (dp) s += path(circ(sk([x + w + t * 0.9, B0]), t * 0.55, 10), INK);
  return s;
}
function Display(o) {   // recessed window: bevelled frame, shaded inner walls, outlined segments
  const d = add(Object.assign({ flat: true, n: 5, dw: 24, dh: 42, val: "" }, o));
  d.gap = d.dw * 0.32; d.H = d.dh + 30;
  d.pad = (d.W - d.n * d.dw - (d.n - 1) * d.gap) / 2 - 2;     // digits centred in the window (they lean right)
  d.render = () => {
    const { x, y, W, H } = d, i = 9;
    let s = path(rect(x, y, W, H), FACE, INK, 2.6) + path(rect(x + i, y + i, W - 2 * i, H - 2 * i), PAPER, INK, 1.2);
    [[x, y, i, i], [x + W, y, -i, i], [x, y + H, i, -i], [x + W, y + H, -i, -i]].forEach(q => s += ln([q[0], q[1]], [q[0] + q[2], q[1] + q[3]], INK, 1));
    s += `<path d="${P([[x + i, y + i], [x + W - i, y + i], [x + W - i - 5, y + i + 5], [x + i + 5, y + i + 5], [x + i + 5, y + H - i - 5], [x + i, y + H - i]])}" fill="url(#ht-dense)"/>`;
    const chars = [];
    for (const ch of d.val) ch === "." && chars.length ? chars[chars.length - 1].dp = true : chars.push({ ch, dp: false });
    while (chars.length < d.n) chars.unshift({ ch: " ", dp: false });
    chars.slice(-d.n).forEach((c, k) => { s += seg7(x + d.pad + k * (d.dw + d.gap), y + 15, d.dw, d.dh, c.ch, c.dp); });
    return s;
  };
  d.show = v => { if (v !== d.val) { d.val = v; update(d); } };
  return d;
}

/* ---------- binding to the HTML controls ---------- */
const fire = el => el.dispatchEvent(new Event("input", { bubbles: true }));
function rangeKnob(id, o) {
  const el = $(id), lo = +el.min, hi = +el.max, norm = () => (+el.value - lo) / (hi - lo);
  const k = Knob(Object.assign({ v: norm() }, o));
  k.onChange = v => { el.value = lo + v * (hi - lo); fire(el); };
  el.addEventListener("input", () => { const v = norm(); if (Math.abs(v - k.v) > 0.002) k.set(v); });
  scale([o.x, o.y], (o.skirt ? o.skirt.r : k.r) + 9, k.a0, k.a1, o.marks || ["", "", "", "", ""]);
  const dy = LABEL;
  ST += T(o.x, o.y + dy, o.label, 17);
  if (o.unit) ST += mono(o.x, o.y + dy + 13, o.unit, 9, "middle");
  return k;
}
function segKnob(id, x, y, title, labels) {
  const btns = [...$(id).querySelectorAll("button")];
  const idx = () => Math.max(0, btns.findIndex(b => b.getAttribute("aria-pressed") === "true"));
  const angles = [-145, -90, -35].map(d => d * Math.PI / 180);
  detentLabels([x, y], angles, labels);
  ST += T(x, y + LABEL, title, 17);
  const k = PointerKnob({ x, y, angles, idx: idx() });
  k.onChange = i => btns[i].click();
  new MutationObserver(() => { const i = idx(); if (i !== k.idx) k.set(i); }).observe($(id), { attributes: true, subtree: true, attributeFilter: ["aria-pressed"] });
  return k;
}
function key(x, y, label, act, litFn) {
  const k = Key({ x, y, label });
  k.click = () => act();
  k.litFn = litFn;
  return k;
}

/* ---------- layout (panel units) ----------
   One grid for everything. Plates have a 40-unit margin. The left plates divide 396 units into three
   keys or four windows. The right plates share the same columns, COL, so SYNTH and PRINT line up;
   each row of parts shares one centre line and one label line. */
const W = 1600, H = 740, LW = 476, RX = 484, R1 = 0, R2 = 338, MID = 190, LABEL = 98;
const COL = [628, 844, 1000, 1102, 1204, 1306, 1408, 1510];
const CH = rect(-16, -16, W + 32, H + 32);
const chassis = `<path d="${P(cast(CH, 18, 1))}" fill="url(#ht-shadow)"/>` + path(prism(CH, -18, 0), INK) + path(CH, INK, INK, 2);
const PANELS = [
  panel(0, R1, LW, 330, "SR-01"), panel(RX, R1, W, 330, "SR-02"),
  panel(0, R2, LW, H, "SR-03"), panel(RX, R2, W, H, "SR-04"),
];
PANELS.forEach(p => [[p.x0 + 18, p.y0 + 18], [p.x1 - 18, p.y0 + 18], [p.x0 + 18, p.y1 - 18], [p.x1 - 18, p.y1 - 18]]
  .forEach(([x, y]) => Screw({ x, y })));

const press = id => () => $(id).click();
const pressed = id => () => $(id).getAttribute("aria-pressed") === "true";
let st = { source: "sim", frozen: false, level: 0 };

/* transport: 3 × 3, keys 120 × 52 */
lineLabel(40, 436, 40, "TRANSPORT", 21, "MODULE 1001");
const kx = [40, 178, 316], ky = [82, 158, 234];
key(kx[0], ky[0], "PLAY", press("play"), () => st.source === "synth");
key(kx[1], ky[0], "FREEZE", press("freeze"), pressed("freeze"));
key(kx[2], ky[0], "INPUT", press("input"), pressed("input"));
key(kx[0], ky[1], "FILE", press("file"), () => st.source === "file");
key(kx[1], ky[1], "SAVE", press("save"), () => false);
key(kx[2], ky[1], "REC", press("rec"), pressed("rec"));
key(kx[0], ky[2], "FULL", press("fullscreen"), () => false);
const notes = Toggle({ x: 268, y: 272, state: $("notes").checked ? 0 : 1 });
notes.click = () => $("notes").click();
$("notes").addEventListener("change", () => { notes.state = $("notes").checked ? 0 : 1; update(notes); });
ST += T(238, 262, "NOTES", 15, "end") + T(238, 288, "OFF", 15, "end");
const sig = Led({ x: 376, y: 256 });
ST += T(376, 288, "SIG", 15);

/* synth */
lineLabel(524, 1560, 40, "SYNTH", 21, "MODULE 1005 · VOLTAGE CONTROLLED FILTER");
const KN = { r: 22, h: 34 }, pct = ["0", "", "5", "", "10"];
segKnob("pattern", COL[0], MID, "PATTERN", ["ARP", "PAD", "ACID"]);
rangeKnob("cutoff", { x: COL[1], y: MID, r: 31, h: 38, skirt: { r: 48, h: 8 }, label: "CUTOFF", unit: "80 HZ – 9 KHZ", marks: ["0", "2", "4", "6", "8", "10"] });
rangeKnob("res", { x: COL[2], y: MID, ...KN, label: "RES", unit: "Q", marks: pct });
rangeKnob("spread", { x: COL[3], y: MID, ...KN, label: "DETUNE", unit: "CENTS", marks: pct });
rangeKnob("release", { x: COL[4], y: MID, ...KN, label: "RELEASE", unit: "SEC", marks: pct });
rangeKnob("ingain", { x: COL[5], y: MID, ...KN, label: "IN GAIN", unit: "DB", marks: ["-12", "", "", "", "+18"] });
const MC = (COL[6] + COL[7]) / 2;
const meter = Meter({ x: MC - 95, y: 84, w: 190, h: 130 });
[["IN", COL[6] - 14], ["L", MC], ["R", COL[7] + 14]].forEach(([s, x]) => { Jack({ x, y: 252 }); ST += T(x, MID + LABEL, s, 15); });

/* readout: four windows of 90 with 12 between them */
lineLabel(40, 436, R2 + 40, "READOUT", 21, "MODULE 1016");
const wx = i => 40 + i * 102;
const dCut = Display({ x: wx(0), y: 428, W: 192 }), dQ = Display({ x: wx(2), y: 428, W: 192 });
const dPeak = Display({ x: wx(0), y: 532, W: 192 }), dFps = Display({ x: wx(3), y: 532, W: 90, n: 2 });
ST += T(wx(0), 420, "CUTOFF HZ", 13, "start") + T(wx(2), 420, "Q", 13, "start") + T(wx(0), 524, "PEAK HZ", 13, "start")
  + T(wx(2), 524, "NOTE", 13, "start") + T(wx(3), 524, "FPS", 13, "start") + T(wx(0), 628, "SOURCE", 13, "start");
const note = Slot({ x: wx(2), y: 532, w: 90, h: 72, legend: "" });
const srcs = ["SIM", "SYNTH", "INPUT", "FILE"].map((s, i) => Slot({ x: wx(i), y: 636, w: 90, h: 34, legend: s }));
const srcKey = { sim: 0, synth: 1, input: 2, file: 3 };

/* print */
lineLabel(524, 1560, R2 + 40, "PRINT", 21, "MODULE 1036 · SCREEN AND INK");
segKnob("colour", COL[0], R2 + MID, "COLOUR", ["PRINT", "ALPEN", "NORMAL"]);
segKnob("mode", COL[1], R2 + MID, "INK", ["DOT", "STIPPLE", "LINE"]);
[["cell", "SCREEN", "PX", ["3", "", "", "", "10"]], ["planes", "DEPTH", "LAYERS", ["10", "", "", "", "64"]], ["height", "HEIGHT", "%", pct],
 ["jag", "ROUGH", "%", pct], ["shift", "DRIFT", "PX", ["0", "", "", "", "8"]], ["trails", "TRAILS", "NORMAL", pct]].forEach(([id, label, unit, marks], i) =>
  rangeKnob(id, { x: COL[i + 2], y: R2 + MID, ...KN, label, unit, marks }));
// print control strip: tint patches 10–90% in the same halftone screen, registration marks at the ends
regMark(538, 680);
for (let i = 0; i < 9; i++) {
  ST += `<path d="${P(rect(566 + i * 82, 668, 82, 24))}" fill="url(#ht-p${i + 1})" stroke="${INK}" stroke-width="0.8"/>`;
  ST += mono(566 + i * 82 + 41, 706, (i + 1) * 10, 9, "middle");
}
regMark(1332, 680);
ST += mono(1560, 678, "SPECTRAL RELIEF · PROOF 03", 10, "end") + mono(1560, 692, "CONTROL STRIP · AM 45°", 10, "end");

plate((LW + RX) / 2, 165); plate((LW + RX) / 2, (R2 + H) / 2);

/* ---------- mount ---------- */
const NSV = "http://www.w3.org/2000/svg";
const dots = (id, size, r, ang = 45) =>
  `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}" patternTransform="rotate(${ang})"><circle cx="${size / 2}" cy="${size / 2}" r="${f(r)}" fill="${INK}"/></pattern>`;
let pats = dots("ht-shadow", 5.5, 1.9) + dots("ht-dense", 4, 1.5) + dots("ht-face", 6, 1.15);
for (let i = 1; i <= 9; i++) pats += dots(`ht-p${i}`, 6, Math.sqrt(i / 10 / Math.PI) * 6);
const svg = document.createElementNS(NSV, "svg");
svg.setAttribute("viewBox", "-26 -22 1666 670");
svg.setAttribute("role", "img");
svg.setAttribute("aria-label", "The proof's controls drawn as an equipment panel. Drag a knob up or down to turn it; click keys and switches. The same controls are listed under Precise controls.");
svg.innerHTML = `<defs>${pats}
  <linearGradient id="g-face" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0.35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.55"/></linearGradient>
  <mask id="m-face" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#g-face)"/></mask>
  <filter id="ink-print" x="-3%" y="-3%" width="106%" height="106%">
    <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="1" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -9.4" result="speck"/>
    <feComposite in="d" in2="speck" operator="out"/>
  </filter></defs>
  <g filter="url(#ink-print)"><g transform="matrix(${MX.a} ${MX.b} ${MX.c} ${MX.d} 0 0)">
  <g>${chassis}</g><g class="c-static">${ST}</g><g class="c-flat"></g>
  <g class="c-sh-long" fill="url(#ht-shadow)"></g><g class="c-sh-core" fill="${INK}"></g><g class="c-num">${NUM}</g><g class="c-solids"></g></g></g>
  <g transform="matrix(${MX.a} ${MX.b} ${MX.c} ${MX.d} 0 0)"><g class="c-needle"></g></g>`;
host.appendChild(svg);
const q = s => svg.querySelector(s);
const flatG = q(".c-flat"), longG = q(".c-sh-long"), coreG = q(".c-sh-core"), solG = q(".c-solids"), needleG = q(".c-needle");
const depth = c => { const x = c.x + (c.w || 0) / 2, y = c.y + (c.w ? c.h / 2 : 0); return -(mh[0] * x + mh[1] * y) + (c.z0 ? 0.01 : 0); };
comps.filter(c => c.flat).forEach(c => { c.g = document.createElementNS(NSV, "g"); flatG.appendChild(c.g); });
comps.filter(c => c.solid).map(c => [depth(c), c]).sort((a, b) => a[0] - b[0]).forEach(([, c]) => {
  c.shLong = document.createElementNS(NSV, "path"); longG.appendChild(c.shLong);
  c.shCore = document.createElementNS(NSV, "path"); coreG.appendChild(c.shCore);
  c.g = document.createElementNS(NSV, "g");
  if (c.turn || c.click) { c.g.dataset.i = c.i; c.g.classList.add(c.turn ? "c-turn" : "c-hit"); }
  solG.appendChild(c.g);
});
comps.forEach(update);

/* ---------- input ---------- */
let drag = null;
svg.addEventListener("pointerdown", e => {
  const el = e.target.closest("[data-i]"); if (!el) return;
  e.preventDefault(); svg.setPointerCapture(e.pointerId);
  const c = comps[+el.dataset.i];
  drag = { c, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
  c.press && c.press();
});
svg.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
  // the drawing is scaled down on the page; turn by screen pixels so a knob feels the same at any width
  if (drag.c.turn) drag.c.turn((dx - dy) * 1.4);
});
const end = e => {
  if (!drag) return;
  const c = drag.c; c.release && c.release();
  if (e.type === "pointerup" && !drag.moved && c.click) c.click();
  drag = null; refresh();
};
svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
svg.addEventListener("wheel", e => {
  const el = e.target.closest("[data-i]"), c = el && comps[+el.dataset.i];
  if (!c || !c.turn) return;
  e.preventDefault(); c.turn(-e.deltaY * 0.6);
}, { passive: false });

/* ---------- lamps and readouts follow the engine ---------- */
const hz = v => String(Math.round(v));
function refresh() {
  if (window.SR) st = window.SR.state();
  for (const c of comps) if (c.litFn) { const l = !!c.litFn(); if (l !== c.lit) { c.lit = l; update(c); } }
  if (!window.SR) return;
  dCut.show(hz(st.cutoff)); dQ.show(st.res.toFixed(1));
  dPeak.show(st.peak ? hz(st.peak) : "-----"); dFps.show(st.frozen ? "--" : String(Math.min(99, st.fps)));
  const n = st.peak ? st.note : "";
  if (n !== note.legend || note.on !== !!n) { note.legend = n; note.on = !!n; update(note); }
  srcs.forEach((s, i) => { const on = srcKey[st.source] === i; if (on !== s.on) { s.on = on; update(s); } });
  const sl = !st.frozen && st.level > 0.04; if (sl !== sig.lit) { sig.lit = sl; update(sig); }
}
setInterval(refresh, 150); refresh();

// the needle runs on its own, outside the print filter, and only while the console is on screen
let onScreen = false, needle = 0;
needleG.innerHTML = meter.needle(0);
new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(host);
(function swing() {
  requestAnimationFrame(swing);
  if (!onScreen) return;
  const lv = window.SR ? window.SR.state().level : 0, target = Math.min(1, Math.max(0, (lv - 0.08) / 0.22));   // playing sits around 0.15–0.27
  needle += (target - needle) * (target > needle ? 0.25 : 0.08);
  needleG.innerHTML = meter.needle(needle);
})();

// on a phone the drawing is too small to turn by finger: open the plain controls there
if (matchMedia("(max-width: 700px)").matches && $("precise")) $("precise").open = true;
})();
