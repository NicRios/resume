// Gostly AI — Under the Sheet. The original canvas renderer and path, local to this project.
/* The Gostly mark as something that can move.
 *
 * The shipped vector is never redrawn. Its Bezier segments are split (which does
 * not change the curve) and every control point is passed through a warp, so a pose
 * is the same outline bent, and the rest pose (no warp) is the shipped mark. The one
 * exception is the sheet in the air, which has no legs or folds: sheetPath draws it.
 */

// Path from @gostly/ui GostlyMark (viewBox 0 0 106.4 114.3).
const MARK_D = "M67.80 114.24C66.42 114.07 64.72 113.45 64.02 112.85C63.41 112.34 63.25 111.89 63.25 110.70C63.25 109.39 63.48 108.66 64.24 107.53C64.96 106.46 65.05 106.27 65.25 105.36C65.46 104.41 65.41 102.97 65.15 102.35C64.92 101.80 64.34 100.86 63.84 100.20C62.67 98.68 59.40 89.01 57.61 81.79C56.67 78.01 55.65 72.91 55.27 70.05C55.25 69.88 55.22 70.39 55.21 71.18C55.16 76.77 57.64 87.37 61.22 96.85C61.89 98.61 62 99 61.93 99.25L61.84 99.55L59.95 99.61C57.88 99.69 56.59 99.85 55.05 100.25C53.32 100.70 52.97 100.92 51.05 102.79C48.62 105.16 46.77 106.59 44.26 108.04C40.22 110.37 36.43 111.65 33.20 111.77C31.58 111.83 30.70 111.70 29.75 111.26C28.64 110.75 27.69 109.55 27.66 108.61C27.64 107.93 27.86 107.67 28.88 107.16C31.75 105.71 35.10 102.79 35.71 101.20C35.98 100.48 35.95 99.77 35.61 98.79C34.88 96.70 34.41 94.29 33.96 90.30C32.91 81.09 32.62 70.16 33.05 56.62C33.12 54.40 33.12 54.20 32.97 54.20C32.83 54.20 32.80 54.32 32.80 54.98C32.80 55.40 32.74 56.70 32.66 57.85C32.33 62.51 32.25 65.34 32.25 72.70C32.25 80.16 32.30 81.66 32.65 84.75C32.73 85.47 32.87 86.68 32.95 87.45C33.04 88.22 33.22 89.75 33.35 90.85C33.67 93.44 33.67 94.16 33.37 94.61C33.25 94.79 33.03 95.01 32.90 95.08C32.54 95.27 31.78 95.17 30.90 94.82C30.49 94.66 29.41 94.35 28.50 94.15C27.03 93.81 26.63 93.77 24.80 93.69C23.67 93.64 20.39 93.61 17.50 93.60C12.26 93.60 7.78 93.43 6.73 93.20C6.47 93.14 5.78 93 5.20 92.90C3.30 92.55 1.90 91.95 0.93 91.06C-0.50 89.75-0.30 88.60 1.51 87.71C4.46 86.26 8.31 81.63 11.65 75.56C16.74 66.26 21.34 54.04 24.34 41.80C26.16 34.40 27.67 26.35 28 22.25C28.25 19.21 28.92 16.76 30.24 14.05C32.34 9.76 35.52 6.37 39.97 3.67C44.02 1.21 49.76-0.19 54.75 0.05C59.26 0.26 62.75 1.20 66.69 3.26C69.22 4.58 71.01 5.89 73.05 7.94C75.55 10.45 77.05 12.75 78.47 16.29C78.86 17.27 79.21 18.47 79.81 20.89C80.26 22.68 80.91 25.14 81.25 26.35C81.87 28.51 83.40 33.27 83.86 34.45C83.99 34.78 84.36 35.79 84.69 36.70C85.78 39.74 87.81 44.65 89.35 48C90.23 49.92 92.68 54.78 93.60 56.45C95.50 59.88 98.08 63.99 99.59 66C101.38 68.37 103.50 70.67 104.71 71.54C105.32 71.98 105.90 72.67 106.15 73.25C106.24 73.47 106.34 73.97 106.37 74.35C106.48 75.81 106.05 76.95 104.85 78.38C102.97 80.64 100.81 82.27 98.77 82.96C97.93 83.24 97.39 83.21 96.90 82.85C96.26 82.38 94.04 80.22 93.24 79.29C89.36 74.79 87.58 72.19 84.32 66.29C82.25 62.54 80.30 58.02 79.50 55.15C79.32 54.49 79.15 53.88 79.12 53.80C79.01 53.47 78.80 54.77 78.86 55.45C78.97 56.76 79.63 58.81 80.92 61.85C81.92 64.19 82.60 65.58 83.83 67.70C86.14 71.72 87.98 74.44 90.65 77.80C93.60 81.51 98.58 86.52 101.15 88.35C103 89.67 104.29 91.60 104.62 93.52C104.85 94.84 104.40 96.22 103.44 97.16C102.81 97.78 101.41 98.52 100.46 98.74C99.55 98.95 96.45 99.27 93.90 99.40C85.21 99.87 83.82 100.13 81.33 101.74C80.31 102.40 78.60 104.22 77.77 105.52C77.39 106.11 75.53 109.83 75.10 110.86C74.72 111.76 74.05 112.71 73.48 113.13C72.98 113.50 71.90 113.89 70.85 114.09C70.25 114.20 68.30 114.30 67.80 114.24ZM59.10 110.59C58.01 110.04 55.79 107.67 54.22 105.37C53.26 103.96 53.20 103.46 53.90 102.79C54.39 102.33 54.77 102.23 56.82 102.08C58.67 101.94 60.33 102.06 61.22 102.40C61.89 102.65 62.44 103.20 62.60 103.79C62.74 104.33 62.58 104.77 61.83 105.81C60.95 107.04 60.86 107.46 61.20 108.91C61.45 109.97 61.02 110.75 60.12 110.87C59.84 110.90 59.60 110.84 59.10 110.59ZM25.88 104.62C24.43 102.32 24.13 101.69 23.45 99.60C22.35 96.23 22.42 95.70 23.95 95.49C26.22 95.18 30.14 96.15 31.97 97.49C32.42 97.81 32.84 98.45 32.95 98.97C33.14 99.89 31.15 102.45 29 104.05C27.93 104.85 26.87 105.50 26.63 105.50C26.48 105.50 26.28 105.26 25.88 104.62ZM51.88 36.05C53.36 35.70 54.82 34.73 55.80 33.43C57.98 30.55 58.68 26.27 57.61 22.36C56.82 19.50 54.66 17.05 52.31 16.36C48.92 15.36 45.03 18.70 44.05 23.45C43.40 26.62 43.88 30.09 45.30 32.51C46.14 33.92 47.28 35.03 48.49 35.61C49.73 36.20 50.70 36.33 51.88 36.05ZM68.95 33.05C71.16 32.47 72.97 30.36 73.56 27.68C73.76 26.78 73.78 24.92 73.60 23.90C73.24 21.79 72.16 19.94 70.68 18.90C69.69 18.20 68.88 17.95 67.72 17.96C66.84 17.97 66.75 17.99 65.94 18.39C63.62 19.54 62.07 22.40 62.08 25.55C62.09 30.31 65.43 33.96 68.95 33.05Z";
const MW = 106.4, MH = 114.3, CX = 53.2;

/* ---------- easing: the house curves ---------- */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t;
  const Y = t => ((ay * t + by) * t + cy) * t;
  const dX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = X(t) - x;
      if (Math.abs(e) < 1e-6) break;
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    if (t < 0 || t > 1 || Math.abs(X(t) - x) > 1e-4) {
      let lo = 0, hi = 1; t = x;
      for (let i = 0; i < 40; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    }
    return Y(t);
  };
}
const E = {
  house: bezier(0.16, 1, 0.3, 1),        // things that arrive
  fade: bezier(0.25, 1, 0.5, 1),         // opacity in
  move: bezier(0.45, 0.05, 0.55, 0.95),  // travel between two visible places
  in: bezier(0.5, 0, 0.75, 0),           // things that leave or drop
  linear: x => Math.min(1, Math.max(0, x)),
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
/** Progress of t through [a, b], eased. */
const seg = (t, a, b, ease = E.linear) => ease(clamp((t - a) / (b - a)));
/** 0 → 1 → 0 window: in over `i`, out over `o`. */
const win = (t, a, b, i = 0.25, o = 0.18) =>
  Math.min(seg(t, a, a + i, E.fade), 1 - seg(t, b - o, b, E.linear));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

/* ---------- path ---------- */
function parsePath(d) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+/g);
  const subs = [];
  let cur = null, i = 0, p = [0, 0];
  while (i < tok.length) {
    const c = tok[i++];
    const n = k => { const r = tok.slice(i, i + k).map(Number); i += k; return r; };
    if (c === "M") { p = n(2); cur = [["M", ...p]]; subs.push(cur); }
    else if (c === "L") { const q = n(2); cur.push(["L", ...q]); p = q; }
    else if (c === "C") { const q = n(6); cur.push(["C", ...q]); p = q.slice(4); }
    else if (c === "Z") cur.push(["Z"]);
  }
  return subs;
}
function splitCubic(p0, c, t) {
  const [x1, y1, x2, y2, x3, y3] = c, [x0, y0] = p0;
  const l = (a, b) => a + (b - a) * t;
  const ax = l(x0, x1), ay = l(y0, y1), bx = l(x1, x2), by = l(y1, y2), cx = l(x2, x3), cy = l(y2, y3);
  const dx = l(ax, bx), dy = l(ay, by), ex = l(bx, cx), ey = l(by, cy);
  const fx = l(dx, ex), fy = l(dy, ey);
  return [[ax, ay, dx, dy, fx, fy], [ex, ey, cx, cy, x3, y3]];
}
/** Split long segments so a warp bends them smoothly. The curve is unchanged. */
function refine(sub, max) {
  const out = [];
  let p = [0, 0];
  for (const s of sub) {
    if (s[0] === "M") { p = [s[1], s[2]]; out.push(s); continue; }
    if (s[0] === "Z") { out.push(s); continue; }
    if (s[0] === "L") {
      const q = [s[1], s[2]], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / max));
      for (let k = 1; k <= n; k++) out.push(["L", lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]);
      p = q; continue;
    }
    let c = s.slice(1);
    const len = Math.hypot(c[0] - p[0], c[1] - p[1]) + Math.hypot(c[2] - c[0], c[3] - c[1]) + Math.hypot(c[4] - c[2], c[5] - c[3]);
    const n = Math.max(1, Math.ceil(len / max));
    for (let k = 0; k < n - 1; k++) {
      const [a, b] = splitCubic(p, c, 1 / (n - k));
      out.push(["C", ...a]); p = [a[4], a[5]]; c = b;
    }
    out.push(["C", ...c]); p = [c[4], c[5]];
  }
  return out;
}

const RAW = parsePath(MARK_D);
const FOOT_A = refine(RAW[1], 3.5), FOOT_B = refine(RAW[2], 3.5);

/* The three folds are narrow channels in the body outline. Each channel knows its own centre
 * line, so a fold can close (0) while the sheet is in the air and open (1) once it hangs. */
const CHANNELS = [
  { up: [7, 8], down: [9, 11], tip: 70.05 },
  { up: [23, 24], down: [26, 32], tip: 54.2 },
  { up: [64, 67], down: [68, 72], tip: 53.8 },
].map(c => {
  const s = RAW[0];
  const side = ([a, b]) => {
    const pts = [s[a - 1].slice(-2)];
    for (const q of refine([["M", ...s[a - 1].slice(-2)], ...s.slice(a, b + 1)], 0.4)) if (q[0] !== "M") pts.push(q.slice(-2));
    return pts;
  };
  const at = (pts, y) => { let best = pts[0]; for (const q of pts) if (Math.abs(q[1] - y) < Math.abs(best[1] - y)) best = q; return best[0]; };
  const A = side(c.up), B = side(c.down);
  return { from: c.up[0], to: c.down[1], mid: y => (at(A, y) + at(B, y)) / 2, tip: c.tip };
});
/* A hanging sheet has a level hem and no sleeve. The outline's own hem wanders (legs, gaps), so
 * the points that belong to it are marked once, by where they are on the path. */
const HINT = new Map();
const key = (x, y) => x.toFixed(3) + "," + y.toFixed(3);
const isHem = i => (i >= 1 && i <= 6) || (i >= 12 && i <= 22) || (i >= 32 && i <= 40) || i >= 74 || i === 0;
const isCuff = i => (i >= 60 && i <= 63) || i === 72 || i === 73;
function mark(pieces, i) {
  const h = isHem(i) ? { v: 1 } : isCuff(i) ? { u: 1 } : null;
  if (h) for (const q of pieces) for (let k = 1; k < q.length; k += 2) if (!HINT.has(key(q[k], q[k + 1]))) HINT.set(key(q[k], q[k + 1]), h);
  return pieces;
}
/* The body, segment by segment, remembering which fold (if any) each piece belongs to. */
const BODY = (() => {
  const out = []; let p = [0, 0];
  RAW[0].forEach((seg0, i) => {
    const ch = CHANNELS.find(c => i >= c.from && i <= c.to) || null;
    if (seg0[0] === "M") { mark([seg0], i); out.push({ s: seg0, ch: null }); p = seg0.slice(1); return; }
    if (seg0[0] === "Z") { out.push({ s: seg0, ch: null }); return; }
    for (const q of mark(refine([["M", ...p], seg0], 3.5).slice(1), ch && !isHem(i) && !isCuff(i) ? -1 : i)) out.push({ s: q, ch });
    p = seg0.slice(-2);
  });
  // where a point of a fold goes when that fold is shut
  for (const o of out) if (o.ch) o.shut = o.s.map((v, k, a) => k === 0 ? v : k % 2 ? o.ch.mid(a[k + 1]) : v);
  return out;
})();
const EYE_L = RAW[3], EYE_R = RAW[4];
const EYE_LC = [50.75, 26.2], EYE_RC = [67.85, 25.5];

/* The outer silhouette: the body without the three fold channels (for a one-line outline). */
const SILHOUETTE = (() => {
  const s = RAW[0], out = []; let p = [0, 0];
  const push = (q, i) => {
    if (q[0] === "M" || q[0] === "Z") { out.push(q); if (q[0] === "M") p = q.slice(1); return; }
    out.push(...mark(refine([["M", ...p], q], 3.5).slice(1), i)); p = q.slice(-2);
  };
  s.forEach((q, i) => {
    if (i >= 7 && i <= 12) { if (i === 12) push(["L", 61.84, 99.55], 12); return; }
    if (i >= 23 && i <= 32) { if (i === 32) push(["L", 33.37, 94.61], 32); return; }
    if (i >= 64 && i <= 71) return;
    if (i === 72) { const [a, b] = splitCubic([90.65, 77.8], q.slice(1), 0.66); push(["L", a[4], a[5]], 72); push(["C", ...b], 72); return; }
    push(q, i);
  });
  return out;
})();
/* Left and right edge of the silhouette at each height, to know how far across the sheet a point sits. */
const EDGE = (() => {
  const N = 230, L = new Float64Array(N + 1).fill(1e9), R = new Float64Array(N + 1).fill(-1e9);
  const put = (x, y) => { const k = Math.round(clamp(y / MH) * N); if (x < L[k]) L[k] = x; if (x > R[k]) R[k] = x; };
  for (const s of refine(SILHOUETTE, 0.35)) {
    if (s[0] === "Z") continue;
    const q = s.slice(-2); put(q[0], q[1]);
  }
  for (let k = 1; k <= N; k++) { if (L[k] > 1e8) L[k] = L[k - 1]; if (R[k] < -1e8) R[k] = R[k - 1]; }
  for (let k = N - 1; k >= 0; k--) { if (L[k] > 1e8) L[k] = L[k + 1]; if (R[k] < -1e8) R[k] = R[k + 1]; }
  return { L, R, N };
})();
/* The hem from its left corner to its right one. */
const HEM_X = (() => { let l = 1e9, r = -1e9; for (const [k, h] of HINT) if (h.v) { const x = +k.split(",")[0]; l = Math.min(l, x); r = Math.max(r, x); } return [l, r]; })();
/** 0 at the left edge of the sheet, 1 at the right edge, for a point of the mark. A point of the hem is
 *  measured along the whole hem, so a foot stays where it is instead of being stretched to both corners. */
function across(x, y) {
  const h = HINT.get(key(x, y)); if (h && h.u) return h.u;
  if (h && h.v) return clamp((x - HEM_X[0]) / (HEM_X[1] - HEM_X[0]));
  const f = clamp(y / MH) * EDGE.N, k = Math.floor(f), j = Math.min(EDGE.N, k + 1), r = f - k;
  const l = lerp(EDGE.L[k], EDGE.L[j], r), R = lerp(EDGE.R[k], EDGE.R[j], r);
  return R - l < 1 ? 0.5 : clamp((x - l) / (R - l));
}

const HEM = (() => {
  const N = 220, B = new Float64Array(N + 1).fill(-1);
  for (const s of refine(SILHOUETTE, 0.3)) {
    if (s[0] === "Z") continue;
    const q = s.slice(-2), k = Math.round(clamp(q[0] / MW) * N); if (q[1] > B[k]) B[k] = q[1];
  }
  for (let k = 1; k <= N; k++) if (B[k] < 0) B[k] = B[k - 1];
  for (let k = N - 1; k >= 0; k--) if (B[k] < 0) B[k] = B[k + 1];
  // the sleeve hangs past the body on the right: measure it against the body's hem, not its own cuff
  for (let k = 0; k <= N; k++) if (k / N * MW > 98) B[k] = Math.max(B[k], 98);
  return { B, N };
})();
function down(x, y) {
  const h = HINT.get(key(x, y)); if (h && h.v) return h.v;
  const f = clamp(x / MW) * HEM.N, k = Math.floor(f), j = Math.min(HEM.N, k + 1);
  return clamp(y / Math.max(1, lerp(HEM.B[k], HEM.B[j], f - k)));
}

/** Trace a sub-path through a warp onto a Path2D. */
function trace(path, sub, warp) {
  for (const s of sub) {
    if (s[0] === "Z") { path.closePath(); continue; }
    const q = [];
    for (let i = 1; i < s.length; i += 2) { const w = warp(s[i], s[i + 1]); q.push(w[0], w[1]); }
    if (s[0] === "M") path.moveTo(q[0], q[1]);
    else if (s[0] === "L") path.lineTo(q[0], q[1]);
    else path.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]);
  }
}
const rest = (x, y) => [x, y];

/** The body outline with its folds open by `fold` (0 shut, 1 as in the mark). */
function traceBody(path, warp, fold) {
  if (fold <= 0.004) { trace(path, SILHOUETTE, warp); return; }   // shut folds leave no seam
  if (fold >= 1) { trace(path, BODY.map(o => o.s), warp); return; }
  const open = (c, y) => smooth(fold * 1.9 - 0.9 * (1 - clamp((y - c.tip) / (104 - c.tip))));
  trace(path, BODY.map(o => o.ch ? o.s.map((v, k, a) => k % 2 ? lerp(o.shut[k], v, open(o.ch, a[k + 1])) : v) : o.s), warp);
}
/** The two toes on their own, for when the sheet hides them: bent along with it they would turn inside out. */
function toesPath(warp = rest) { const p = new Path2D(); trace(p, FOOT_A, warp); trace(p, FOOT_B, warp); return p; }
/** The whole mark in one pose. eyes: 0 closed … 1 open. look: gaze shift in mark units. */
function ghostPath(warp = rest, { eyeL = 1, eyeR = 1, look = [0, 0], feet = 1, fold = 1 } = {}) {
  const p = new Path2D();
  traceBody(p, warp, fold);
  if (feet >= 1) { trace(p, FOOT_A, warp); trace(p, FOOT_B, warp); }
  const eye = (sub, c, o) => {
    if (o < 0.06) return;
    trace(p, sub, (x, y) => warp(x + look[0], c[1] + (y - c[1]) * o + look[1]));
  };
  eye(EYE_L, EYE_LC, eyeL); eye(EYE_R, EYE_RC, eyeR);
  return p;
}
/** Closed lids: two short curves, drawn in the stage colour. */
function lidPath(warp = rest, { eyeL = 0, eyeR = 0, look = [0, 0] } = {}) {
  const p = new Path2D();
  const lid = (c, w, o) => {
    if (o >= 0.06) return;
    const q = [[-w, 0], [-w * 0.5, 2.6], [w * 0.5, 2.6], [w, 0]].map(d => warp(c[0] + d[0] + look[0], c[1] + 2 + d[1] + look[1]));
    p.moveTo(...q[0]); p.bezierCurveTo(...q[1], ...q[2], ...q[3]);
  };
  lid(EYE_LC, 6.2, eyeL); lid(EYE_RC, 5.0, eyeR);
  return p;
}
function silhouettePath(warp = rest) {
  const p = new Path2D(); trace(p, SILHOUETTE, warp); return p;
}

/* ---------- poses ---------- */
const D2R = Math.PI / 180;

/** A standing ghost that is alive: the hem moves, the head does not. amp 0 is exactly the mark. */
const idle = (t, amp = 1) => (x, y) => {
  if (amp === 0) return [x, y];
  const v = clamp(y / MH), k = v * v * amp;
  return [x + 1.15 * k * Math.sin(t * 2.1 - y * 0.045), y + 0.75 * k * Math.sin(t * 2.1 * 1.3 + x * 0.11)];
};

/**
 * A sheet hanging from a flat top: half-width `half`, top at `top`, skirts at angle phi
 * from vertical (0 hangs straight, 90 is flat in the air, over 90 trails upward).
 * phi may depend on how far down the sheet a point is, which is what makes it read as cloth.
 */
const drape = ({ half = 30, top = 18, len = MH - 18, phi = () => 0, ripple = 0, t = 0, round = 7 }) => {
  const at = (u, v) => {
    const s = v * len;
    // integrate the angle down the skirt so it curves instead of hinging
    let px = 0, py = 0; const n = 6;
    for (let i = 0; i < n; i++) { const a = phi(v * (i + 0.5) / n) * D2R; px += Math.sin(a) * s / n; py += Math.cos(a) * s / n; }
    const corner = s < round ? round - Math.sqrt(Math.max(0, round * round - (round - s) * (round - s))) : 0;
    const rp = ripple * v * v;
    return [CX + u * (half - corner + px) + rp * 0.6 * Math.sin(t * 9 + v * 6), top + py + rp * Math.sin(u * 7 + t * 10)];
  };
  const warp = (x, y) => at(across(x, y) * 2 - 1, down(x, y));
  warp.at = at; return warp;
};
/** A draped sheet with one plain hem. The logo's own hem has legs and gaps in it: flattened in the air
 *  it would cross itself, so while the sheet is only a sheet its edge is drawn from the drape alone. */
function sheetPath({ at }) {
  const p = new Path2D(), side = 48, hem = 72, pts = [];
  for (let i = side; i >= 0; i--) pts.push(at(-1, (i / side) ** 1.5));
  for (let i = 0; i <= side; i++) pts.push(at(1, (i / side) ** 1.5));
  for (let i = 1; i < hem; i++) pts.push(at(1 - 2 * i / hem, 1));
  pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p;
}

const mix = (a, b, k) => (x, y) => {
  const kk = typeof k === "function" ? k(clamp(y / MH), x) : k;
  if (kk <= 0) return a(x, y);
  if (kk >= 1) return b(x, y);
  const p = a(x, y), q = b(x, y);
  return [lerp(p[0], q[0], kk), lerp(p[1], q[1], kk)];
};

/* Colours, type and the small drawing helpers every view of the piece shares. */
const C = {
  stage: "oklch(13% 0.013 258)", panel: "oklch(17% 0.016 260)",
  hair: "oklch(27% 0.020 264)", hairStrong: "oklch(38% 0.026 268)", line: "oklch(48% 0.032 268)",
  text: "oklch(96% 0.008 260)", text2: "oklch(77% 0.018 262)", text3: "oklch(64% 0.020 264)",
  white: "#ffffff", indigo: "oklch(67.3% 0.182 276.9)", indigoDeep: "oklch(45% 0.16 277)",
  green: "#86efac", rose: "#fda4af", amber: "#fcd34d",
};
const MONO = 'ui-monospace, monospace';
const SANS = '"Inter Tight", ui-sans-serif, sans-serif';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, { size = 30, font = MONO, weight = 500, color = C.text2, alpha = 1, align = "center", base = "alphabetic", spacing = 0 } = {}) {
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.font = `${weight} ${size}px ${font}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing * size}px`;
  ctx.fillText(s, x, y);
  ctx.restore();
}
/* It fades and does not move: browsers snap a line of text to whole pixels, so a slow rise would stutter. */
function wordmark(ctx, k, x, y, size = 104) {
  text(ctx, "Gostly AI", x, y, { size, font: SANS, weight: 700, color: C.text, alpha: k, spacing: -0.025 });
}
/** Put mark space on the stage: feet centre at (x, y), s stage px per mark unit. */
function inMark(ctx, { x, y, s, turn = 0 }, fn) {
  ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); ctx.scale(s, s); ctx.translate(-CX, -MH); fn(); ctx.restore();
}
function ghost(ctx, at, { warp = rest, eyes = 1, look = [0, 0], alpha = 1, color = C.white, glass = 0, fold = 1, feet = 1, lids = true, ink = C.stage, sheet = null, edge = 0, backed = false, toes = warp } = {}) {
  if (alpha <= 0.003) return;
  inMark(ctx, at, () => {
    ctx.globalAlpha *= alpha;
    const eo = { eyeL: eyes, eyeR: eyes, look, feet, fold };
    const p = sheet ? sheetPath(sheet) : ghostPath(warp, eo), rule = eyes >= 0.06 ? "evenodd" : "nonzero";
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineJoin = "round";
    if (backed) { ctx.fillStyle = ink; ctx.fill(silhouettePath(warp)); ctx.fillStyle = color; }   // the eyes are ink, not windows
    ctx.save(); ctx.globalAlpha *= 1 - 0.88 * glass; ctx.fill(p, rule); ctx.restore();
    if (feet > 0.01 && feet < 1) { ctx.save(); ctx.globalAlpha *= feet; ctx.fill(toesPath(toes)); ctx.restore(); }
    if (edge > 0.02) { ctx.lineWidth = edge; ctx.stroke(p); }   // cloth has a thickness
    if (lids && eyes < 0.06) { ctx.strokeStyle = glass > 0.5 ? color : ink; ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.stroke(lidPath(warp, eo)); }
  });
}
function contact(ctx, x, y, w, k) {
  if (k <= 0.003) return;
  ctx.save(); ctx.translate(x, y + 6); ctx.scale(1, 0.06);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(129,140,248,${0.30 * k})`); g.addColorStop(0.55, `rgba(129,140,248,${0.10 * k})`); g.addColorStop(1, "rgba(129,140,248,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function floorLine(ctx, k, x, y, half) {
  if (k <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= k;
  const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
  g.addColorStop(0, "rgba(120,128,170,0)"); g.addColorStop(0.2, "rgba(120,128,170,.42)"); g.addColorStop(0.8, "rgba(120,128,170,.42)"); g.addColorStop(1, "rgba(120,128,170,0)");
  ctx.fillStyle = g; ctx.fillRect(x - half, y, half * 2, 2); ctx.restore();
}
const blink = (t, at) => { const d = Math.abs(t - at); return d > 0.09 ? 1 : clamp((d - 0.02) / 0.07); };

/* The five parts of the environment, drawn in three dimensions on a 2D canvas.
 *
 * Each part is a plate 200 x 200 units with things standing on it. The camera is orthographic:
 * it can turn around the vertical axis (yaw) and nothing else, so lines stay crisp and text lies
 * on its surface. x and y run across a plate, z is up.
 */
const PITCH = 0.335, RISE = 0.94;

function view(cx, cy, S, yaw) {
  const a = yaw * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
  return {
    cx, cy, S, co, si,
    at: (x, y, z = 0) => [cx + S * (x * co - y * si), cy + S * (x * si + y * co) * PITCH - S * z * RISE],
    near: (x, y) => x * si + y * co,                       // larger is closer to the viewer
    /** A point given in front-of-camera terms: u across the screen, w toward the viewer. */
    front: (u, w) => [u * co + w * si, -u * si + w * co],
  };
}
/** Draw in the plane z = const: one unit is one plate unit, text lies on the surface. */
function onTop(ctx, V, z, fn) {
  ctx.save(); const o = V.at(0, 0, z);
  ctx.transform(V.S * V.co, V.S * V.si * PITCH, -V.S * V.si, V.S * V.co * PITCH, o[0], o[1]); fn(); ctx.restore();
}
/** Words lying on a plate. Turned past side-on they swing round, so they never read upside down. */
function flat(ctx, V, s, x, y, o) {
  ctx.save(); ctx.globalAlpha *= clamp(Math.abs(V.co) / 0.3);
  if (V.co < 0) { const mx = x + (o.align === "left" ? 0.3 : o.align === "right" ? -0.3 : 0) * s.length * o.size, my = y - o.size * 0.35; ctx.translate(mx, my); ctx.rotate(Math.PI); ctx.translate(-mx, -my); }
  text(ctx, s, x, y, o); ctx.restore();
}
/** Draw on a vertical face that starts at (x, y, z) and runs along (dx, dy). Up is up. */
function onFace(ctx, V, x, y, z, dx, dy, fn) {
  const p = V.at(x, y, z), q = V.at(x + dx, y + dy, z);
  ctx.save(); ctx.transform(q[0] - p[0], q[1] - p[1], 0, V.S * RISE, p[0], p[1]); fn(); ctx.restore();
}
const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };

/** A box standing with its corner at (x, y). Draw the far ones first: see centreDepth. */
function box(ctx, V, x, y, w, d, h, { z = 0, top = "oklch(22% 0.022 264)", side = "oklch(16.5% 0.018 262)", line = C.line, lw = 1.8, dash = null, alpha = 1 } = {}) {
  const sides = [
    { n: [0, -1], p: [[x, y], [x + w, y]] }, { n: [1, 0], p: [[x + w, y], [x + w, y + d]] },
    { n: [0, 1], p: [[x + w, y + d], [x, y + d]] }, { n: [-1, 0], p: [[x, y + d], [x, y]] },
  ];
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineJoin = "round"; ctx.lineWidth = lw; ctx.strokeStyle = line; ctx.setLineDash(dash || []);
  for (const s of sides) {
    if (V.near(...s.n) <= 0.001) continue;
    poly(ctx, [V.at(...s.p[0], z), V.at(...s.p[1], z), V.at(...s.p[1], z + h), V.at(...s.p[0], z + h)]);
    ctx.fillStyle = side; ctx.fill(); ctx.stroke();
  }
  poly(ctx, [V.at(x, y, z + h), V.at(x + w, y, z + h), V.at(x + w, y + d, z + h), V.at(x, y + d, z + h)]);
  ctx.fillStyle = top; ctx.fill(); ctx.stroke(); ctx.restore();
}
const centreDepth = (V, x, y, w, d) => V.near(x + w / 2, y + d / 2);
/** How far a point shows below the edge of the plate above it, in plate units; negative is hidden. */
function clearance(V, x, y, z) {
  const u = x * V.co - y * V.si, w = V.near(x, y), reach = [];
  if (Math.abs(V.si) > 1e-6) reach.push((Math.sign(V.si) * 100 - u * V.co) / V.si);
  if (Math.abs(V.co) > 1e-6) reach.push((Math.sign(V.co) * 100 + u * V.si) / V.co);
  return (w - Math.min(...reach)) * PITCH - (z + 8) * RISE + V.room;
}

function slab(ctx, V, heat) {
  const th = 8, P = 100;
  const line = heat > 0.05 ? `oklch(${lerp(48, 67.3, heat)}% ${lerp(0.032, 0.182, heat)} 275)` : V.mini ? C.text3 : C.line, lw = V.mini ? 6 : 2.2;
  for (const [n, a, b] of [[[0, -1], [-P, -P], [P, -P]], [[1, 0], [P, -P], [P, P]], [[0, 1], [P, P], [-P, P]], [[-1, 0], [-P, P], [-P, -P]]]) {
    const f = V.near(...n); if (f <= 0.001) continue;
    poly(ctx, [V.at(...a, 0), V.at(...b, 0), V.at(...b, -th), V.at(...a, -th)]);
    ctx.fillStyle = `oklch(${12.5 + 4 * f}% ${0.016 + 0.03 * heat} 268)`; ctx.fill(); ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.strokeStyle = line; ctx.stroke();
  }
  const back = V.cy - V.S * 100 * PITCH * 1.3, fore = V.cy + V.S * 100 * PITCH * 1.3;
  const g = ctx.createLinearGradient(0, back, 0, fore);
  g.addColorStop(0, `oklch(${17 + 4 * heat}% ${0.018 + 0.045 * heat} 270)`); g.addColorStop(1, `oklch(${21 + 6 * heat}% ${0.02 + 0.06 * heat} 272)`);
  poly(ctx, [V.at(-P, -P), V.at(P, -P), V.at(P, P), V.at(-P, P)]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke();
}

/* ---------- what stands on each plate. A is the activity: see idleActivity below ---------- */
const tone = { ok: C.green, bad: C.rose, warn: C.amber, go: C.indigo };

function infra(ctx, V, heat, A) {
  onTop(ctx, V, 0.2, () => {
    ctx.strokeStyle = heat > 0.4 ? C.indigoDeep : C.hairStrong; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(0, 78); ctx.moveTo(-78, 0); ctx.lineTo(78, 0); ctx.stroke();
  });
  const nodes = [[-84, -84], [14, -84], [14, 14], [-84, 14]].map(([x, y], i) => ({ x, y, i, d: centreDepth(V, x, y, 70, 70) })).sort((a, b) => a.d - b.d);
  for (const n of nodes) {
    const on = clamp(A.nodes - n.i);
    box(ctx, V, n.x, n.y, 70, 70, 9, { line: on > 0.5 && heat > 0.2 ? C.indigo : C.line, top: on > 0.5 ? "oklch(24% 0.03 270)" : "oklch(19% 0.018 264)" });
    onTop(ctx, V, 9.2, () => { flat(ctx, V, "host", n.x + 8, n.y + 62, { size: 13, align: "left", color: on > 0.5 ? C.text2 : C.text3 }); });
    const pods = [[10, 10], [30, 10], [50, 10], [10, 30], [30, 30]].slice(0, n.i === 0 ? 2 : n.i === 2 ? 5 : 3)
      .map(([px, py]) => ({ x: n.x + px, y: n.y + py })).sort((a, b) => centreDepth(V, a.x, a.y, 12, 12) - centreDepth(V, b.x, b.y, 12, 12));
    if (on > 0.02) for (const p of pods) box(ctx, V, p.x, p.y, 12, 12, 9 * on, { z: 9, lw: 1.3, line: heat > 0.2 ? C.indigo : C.line, top: "oklch(34% 0.06 274)", side: "oklch(24% 0.05 274)", alpha: on });
  }
}
function build(ctx, V, heat, A) {
  box(ctx, V, -78, -66, 156, 126, 9, { line: heat > 0.3 ? C.indigo : C.line, top: "oklch(20% 0.02 264)" });
  onTop(ctx, V, 9.2, () => {
    const ink = heat > 0.3 ? C.text2 : C.text3;
    ctx.strokeStyle = C.hairStrong; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-78, -42); ctx.lineTo(78, -42); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-66 + i * 11, -54, 3, 0, 7); ctx.fillStyle = ink; ctx.fill(); }
    flat(ctx, V, "storefront", 71, -49.5, { size: 13.5, align: "right", color: heat > 0.3 ? C.text : C.text2 });
    // a product grid and the order button
    for (let i = 0; i < 3; i++) { rr(ctx, -66 + i * 46, -32, 40, 34, 4); ctx.strokeStyle = C.hairStrong; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60 + i * 46, -8); ctx.lineTo(-38 + i * 46, -8); ctx.stroke(); }
    const s = A.status;
    rr(ctx, -66, 18, 132, 26, 5); ctx.strokeStyle = s ? tone[s.tone] : C.hairStrong; ctx.lineWidth = 1.8; ctx.stroke();
    if (s) { ctx.save(); ctx.globalAlpha *= 0.14; ctx.fillStyle = tone[s.tone]; ctx.fill(); ctx.restore(); }
    flat(ctx, V, s ? s.text : "waiting", 0, 36, { size: 15, color: s ? tone[s.tone] : C.text3 });
  });
}
/** How far a point shows above the boxes standing in front of it, in plate units; negative is hidden. */
function overBoxes(V, x, y, z, boxes, W, H) {
  const u = x * V.co - y * V.si, at = V.near(x, y) * PITCH - z * RISE, half = W / 2 * (Math.abs(V.co) + Math.abs(V.si));
  return Math.min(1e3, ...boxes.map(b => {
    const bx = b.x + W / 2, by = b.y + W / 2, d = Math.abs(u - (bx * V.co - by * V.si)) / half;
    return d >= 1 ? 1e3 : V.near(bx, by) * PITCH - H * RISE - half * PITCH * (1 - d) - at;
  }));
}
const STANDINS = [{ x: 27, y: -46, n: "catalog" }, { x: -82, y: -82, n: "pricing" }, { x: -46, y: 27, n: "orders" }];
function stands(ctx, V, heat, A) {
  const W = 61, H = 40;
  const list = STANDINS.map((s, i) => ({ ...s, i, d: centreDepth(V, s.x, s.y, W, W) })).sort((a, b) => a.d - b.d);
  for (const s of list) {
    const m = A.stand[s.i], line = m ? tone[m] : heat > 0.3 ? C.indigo : C.line;
    box(ctx, V, s.x, s.y, W, W, H, { line, dash: [5.5, 4], lw: 2, top: "oklch(25% 0.026 266 / .92)", side: "oklch(19% 0.022 266 / .92)" });
    // every stand-in has the ghost's eyes on the face that looks at you most, and its name on the next one,
    // as long as neither the plate above nor a box in front covers that face
    const faces = [[[0, 1], [s.x, s.y + W], [W, 0], 0.3], [[1, 0], [s.x + W, s.y + W], [0, -W], 0], [[0, -1], [s.x + W, s.y], [-W, 0], 0.3], [[-1, 0], [s.x, s.y], [0, W], 0]]
      .map(([n, o, dir, lean]) => ({ o, dir, f: V.near(...n) > 0.12 ? V.near(...n) + lean : -1 })).sort((p, q) => q.f - p.f);
    const face = faces[0], sure = clamp((face.f - faces[1].f) / 0.16), side = faces[1];
    const nearer = list.filter(b => b.d > s.d + 1);
    const seen = ({ o, dir }) => clamp(Math.min(...[0.1, 0.5, 0.9].map(k => { const x = o[0] + dir[0] * k, y = o[1] + dir[1] * k; return Math.min(clearance(V, x, y, H * 0.78), overBoxes(V, x, y, H * 0.3, nearer, W, H)); })) / 5);
    if (side.f > 0.12) onFace(ctx, V, ...side.o, 0, ...side.dir, () => {
      ctx.globalAlpha *= sure * clamp((side.f - 0.12) / 0.2) * seen(side); ctx.scale(1 / W, 1);
      text(ctx, s.n, W / 2, -H / 2 + 4.6, { size: 13, color: m ? tone[m] : heat > 0.3 ? C.text : C.text2 });
    });
    onFace(ctx, V, ...face.o, 0, ...face.dir, () => {
      ctx.globalAlpha *= sure * seen(face); ctx.fillStyle = m ? tone[m] : heat > 0.3 ? C.white : C.text2;
      const open = A.wink === s.i ? 0.12 : 1;
      ctx.beginPath(); ctx.ellipse(0.40, -H * 0.55, 0.095, 8.4 * open, 0, 0, 7); ctx.ellipse(0.65, -H * 0.56, 0.08, 7 * open, 0, 0, 7); ctx.fill();
    });
  }
}
const STOPS = ["pending", "paid", "shipped"];
function state(ctx, V, heat, A) {
  onTop(ctx, V, 0.2, () => {
    const ink = heat > 0.3 ? C.text2 : C.text3;
    // a ruler of time along the far edge
    ctx.strokeStyle = C.hairStrong; ctx.lineWidth = 1.6; for (let i = 0; i <= 18; i++) { const x = -81 + i * 9; ctx.beginPath(); ctx.moveTo(x, -84); ctx.lineTo(x, i % 3 ? -77 : -70); ctx.stroke(); }
    const px = -81 + 162 * clamp(A.clock); ctx.fillStyle = heat > 0.3 ? C.indigo : C.line; ctx.beginPath(); ctx.moveTo(px, -66); ctx.lineTo(px - 5, -56); ctx.lineTo(px + 5, -56); ctx.closePath(); ctx.fill();
    // the rail an order travels
    ctx.strokeStyle = heat > 0.3 ? C.indigo : C.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, 2); ctx.lineTo(60, 2); ctx.stroke();
    STOPS.forEach((s, i) => {
      const x = -60 + i * 60, on = Math.abs(A.bead - i) < 0.25;
      ctx.beginPath(); ctx.arc(x, 2, 8, 0, 7); ctx.fillStyle = "oklch(20% 0.02 264)"; ctx.fill(); ctx.stroke();
      flat(ctx, V, s, x, 31, { size: 13.5, color: on ? C.text : ink });
    });
    // the way back
    const k = A.back; ctx.globalAlpha *= 0.35 + 0.65 * k; ctx.strokeStyle = k > 0.3 ? C.amber : C.line; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(56, 46); ctx.bezierCurveTo(38, 76, -36, 76, -56, 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-59, 64); ctx.lineTo(-57, 48); ctx.lineTo(-42, 54); ctx.stroke();
  });
  const bx = -60 + 60 * A.bead;
  box(ctx, V, bx - 9, -7, 18, 18, 18, { line: A.back > 0.3 ? C.amber : heat > 0.2 ? C.white : C.text2, top: A.back > 0.3 ? "#8a6a12" : "oklch(58% 0.16 277)", side: A.back > 0.3 ? "#5c4710" : "oklch(40% 0.14 277)", lw: 1.8 });
}
function faults(ctx, V, heat, A) {
  // how long each answer takes: a row of bars, one of them held back
  const bars = []; for (let i = 0; i < 15; i++) bars.push({ i, x: -82 + i * 11.4, y: -44 });
  bars.sort((a, b) => centreDepth(V, a.x, a.y, 7, 26) - centreDepth(V, b.x, b.y, 7, 26));
  for (const b of bars) {
    const late = Math.exp(-((b.i - 9) ** 2) / 2.2) * A.late, h = 7 + 6 * Math.abs(Math.sin(b.i * 1.7 + A.hum)) + 44 * late, hot = late > 0.25;
    box(ctx, V, b.x, b.y, 7, 26, h, { lw: 1.4, line: hot ? C.amber : heat > 0.3 ? C.indigo : C.line, top: hot ? "#8a6a12" : "oklch(30% 0.04 272)", side: hot ? "#5c4710" : "oklch(21% 0.03 270)" });
  }
  onTop(ctx, V, 0.2, () => ["+600 ms", "503", "429"].forEach((s, i) => {
    const x = [-80, 4, 48][i], w = [74, 38, 38][i], on = A.fault === i ? A.faultK : 0;
    rr(ctx, x, 22, w, 26, 13); if (on > 0) { ctx.save(); ctx.globalAlpha *= 0.2 * on; ctx.fillStyle = C.amber; ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = on > 0.4 ? C.amber : C.hairStrong; ctx.lineWidth = 1.8; ctx.stroke();
    flat(ctx, V, s, x + w / 2, 40, { size: 14.5, color: on > 0.4 ? C.amber : heat > 0.3 ? C.text2 : C.text3 });
  }));
}

/* The same five at thumbnail size: one bold thing on each plate and no words. */
const bold = heat => ({ lw: 5, line: heat > 0.3 ? C.indigo : C.text3, top: "oklch(30% 0.035 270)", side: "oklch(20% 0.03 268)" });
const sorted = (V, list, w, d) => list.sort((a, b) => centreDepth(V, a[0], a[1], w, d) - centreDepth(V, b[0], b[1], w, d));
const MINI = {
  infra: (ctx, V, h) => { for (const [x, y] of sorted(V, [[-80, -80], [12, -80], [12, 12], [-80, 12]], 68, 68)) box(ctx, V, x, y, 68, 68, 20, bold(h)); },
  build: (ctx, V, h) => { box(ctx, V, -66, -66, 132, 132, 16, bold(h)); onTop(ctx, V, 16.2, () => { rr(ctx, -46, 4, 92, 36, 8); ctx.fillStyle = h > 0.3 ? C.indigo : C.text3; ctx.fill(); }); },
  stand: (ctx, V, h) => { for (const [x, y] of sorted(V, [[24, -76], [-76, 24]], 70, 70)) { box(ctx, V, x, y, 70, 70, 38, bold(h));
    onFace(ctx, V, x, y + 70, 0, 70, 0, () => { ctx.fillStyle = h > 0.3 ? C.white : C.text2; ctx.beginPath(); ctx.ellipse(0.36, -19, 0.12, 10.5, 0, 0, 7); ctx.ellipse(0.68, -19, 0.1, 9, 0, 0, 7); ctx.fill(); }); } },
  // an order on its rail, kept to the front where the plate above leaves it in view
  state: (ctx, V, h, A) => { const at = k => [lerp(-18, 62, k / 2), lerp(62, -18, k / 2)], [x, y] = at(A.bead);
    onTop(ctx, V, 0.2, () => { ctx.strokeStyle = ctx.fillStyle = h > 0.3 ? C.indigo : C.text3; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...at(0)); ctx.lineTo(...at(2)); ctx.stroke(); for (const k of [1, 2]) { ctx.beginPath(); ctx.arc(...at(k), 11, 0, 7); ctx.fill(); } });
    box(ctx, V, x - 16, y - 16, 32, 32, 32, { ...bold(h), top: "oklch(60% 0.17 277)", side: "oklch(42% 0.15 277)", line: C.white }); },
  fault: (ctx, V, h) => { for (const [x, y, up, hot] of sorted(V, [[-89, -22, 16], [-51, -22, 30], [-13, -22, 50, 1], [25, -22, 24], [63, -22, 14]], 24, 44)) box(ctx, V, x, y, 24, 44, up, hot ? { ...bold(h), line: C.amber, top: "#b98a14", side: "#7a5c10" } : bold(h)); },
};
const PARTS = [
  { id: "infra", label: "your infrastructure", draw: infra },
  { id: "build", label: "your build", draw: build },
  { id: "stand", label: "stand-in services", draw: stands },
  { id: "state", label: "state you can rewind", draw: state },
  { id: "fault", label: "delays and errors", draw: faults },
];
const idleActivity = (hum = 0) => ({ nodes: 4, status: null, stand: [null, null, null], wink: -1, bead: 0, back: 0, clock: 0.15, fault: -1, faultK: 0, late: 0, hum, wires: [] });

/* Where the wires run, as [across the screen, toward the viewer]: clear of what stands on the plates. */
const WIRES = { 1: { orders: [-86, 44], catalog: [92, 40] }, 2: { state: [0, 78] }, 3: { fault: [62, 56] } };
/** A dashed wire from a plate to the one above, with whatever is travelling on it. */
function wire(ctx, V, up, [u, w], alpha, jobs) {
  if (alpha <= 0.01) return;
  const p = V.front(u, w), a = V.at(p[0], p[1], 2), b = up.at(p[0], p[1], -8);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]);
  for (const j of jobs) {
    if (j.k <= 0 || j.k >= 1) continue;
    const k = j.down ? 1 - E.move(j.k) : E.move(j.k), y = lerp(a[1], b[1], k), len = Math.min(20, Math.abs(a[1] - b[1]) * 0.3);
    ctx.strokeStyle = tone[j.tone]; ctx.lineWidth = 6.5; ctx.lineCap = "round"; ctx.globalAlpha = alpha * Math.min(1, j.k / 0.12, (1 - j.k) / 0.12);
    ctx.beginPath(); ctx.moveTo(a[0], y - len / 2); ctx.lineTo(a[0], y + len / 2); ctx.stroke();
  }
  ctx.restore();
}

/**
 * The whole stack. cys: the height of each plate on the stage, bottom one first. hot and heat: the lit part.
 * apart: 0 packed, 1 open. off: 0 to 1, the parts switch off from the bottom up.
 * A.wires: what is travelling, as [{ from: plate, on: wire, k, down, tone }]
 */
function stack(ctx, { cx, cys, S, yaw, hot = -1, heat = 0, apart = 1, alpha = 1, A = idleActivity(), off = 0, mini = false }) {
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  PARTS.forEach((p, i) => {
    const h = hot === i ? heat : 0, lift = 7 * h * apart;
    const V = view(cx, cys[i] - lift, S, yaw); V.mini = mini; V.room = i < 4 ? (cys[i] - cys[i + 1]) / S : 1e3;
    const out = clamp(off * 5.6 - i * 0.9);                 // parts switch off from the bottom up
    ctx.save(); ctx.globalAlpha *= 1 - out;
    slab(ctx, V, h); (mini ? MINI[p.id] : p.draw)(ctx, V, h, A);
    ctx.restore();
    if (i < 4 && apart > 0.3 && !mini) {
      const up = view(cx, cys[i + 1], S, yaw), mine = A.wires.filter(w => w.from === i);
      const a = clamp((apart - 0.3) / 0.5) * (1 - out);
      for (const [name, at] of Object.entries(WIRES[i] || {})) wire(ctx, V, up, at, a, mine.filter(w => w.on === name));
    }
  });
  ctx.restore();
}

/* Under the sheet, finished. The ghost lifts off the environment it is, hovers over the parts and
 * watches them work, then drops back over them. Everything is a function of a few numbers, so the
 * same drawing serves the films (time drives it) and the page (scroll, pointer and keys drive it). */

const LAYOUTS = {
  square: { W: 1000, H: 1000, rest: { x: 500, y: 640, s: 3.5 }, word: { x: 500, y: 812, size: 104 }, packed: { y: 592, gap: 60, S: 0.6 },
    hover: { x: 372, y: 280, s: 1.86 }, open: { x: 372, y: 392, gap: 121, S: 1.3 }, label: { x: 616, size: 28, sub: 0 } },
  wide: { W: 1778, H: 1000, rest: { x: 889, y: 640, s: 3.5 }, word: { x: 889, y: 812, size: 104 }, packed: { y: 592, gap: 60, S: 0.6 },
    hover: { x: 650, y: 280, s: 1.86 }, open: { x: 650, y: 392, gap: 121, S: 1.42 }, label: { x: 918, size: 34, sub: 24 } },
  /* thumbnails: the ghost alone, large, over parts drawn for that size. tent: the sheet opens less, so it stays in the frame */
  icon: { W: 1000, H: 1000, mini: true, tent: 0.3, rest: { x: 500, y: 810, s: 5.4 }, packed: { y: 735, gap: 92, S: 0.95 },
    hover: { x: 500, y: 300, s: 2.4 }, open: { x: 500, y: 452, gap: 109, S: 1.74 }, label: { x: 0, size: 0, sub: 0 } },
};
const SUBS = ["runs where you run it", "the release you want to try", "learned from real traffic", "back to the start in one step", "refuse a call, watch the retry"];

/* ---------- what each part does while you look at it (c: seconds since you started looking) ---------- */
const job = (from, on, c, a, b, tone, down = false) => ({ from, on, k: clamp((c - a) / (b - a)), tone, down });
const ACTS = {
  infra: { dur: 0.75, loop: 2.8, run: c => ({ nodes: 4 * clamp(c / 0.6) }) },
  build: { dur: 0.75, loop: 2.4, run: c => ({ status: c > 0.12 ? { text: "place an order", tone: "go" } : null, wires: [job(1, "orders", c, 0.4, 0.8, "go")] }) },
  stand: { dur: 1.25, loop: 3.0, run: c => ({
    status: c > 0.95 ? { text: "order placed", tone: "ok" } : { text: "place an order", tone: "go" },
    stand: [null, null, c > 0.5 ? "ok" : "go"], wink: c > 0.14 && c < 0.26 ? 2 : -1, wires: [job(1, "orders", c, 0.55, 0.95, "ok", true)] }) },
  state: { dur: 1.7, loop: 3.6, run: c => {
    const bead = c < 1.2 ? E.move(clamp((c - 0.3) / 0.3)) + E.move(clamp((c - 0.75) / 0.3)) : 2 * (1 - E.move(clamp((c - 1.25) / 0.42)));
    return { status: { text: "order placed", tone: "ok" }, stand: [null, null, "ok"], bead, back: win(c, 1.12, 1.85, 0.1, 0.2), clock: 0.15 + 0.35 * bead, wires: [job(2, "state", c, 0, 0.32, "ok")] };
  } },
  fault: { dur: 2.1, loop: 4.4, run: c => ({
    fault: 1, faultK: win(c, 0.02, 2.35, 0.14, 0.25),
    stand: [c > 0.55 && c < 1.45 ? "warn" : c >= 1.45 && c < 2.4 ? "ok" : null, null, null],
    status: c < 0.62 ? null : c < 1.08 ? { text: "open catalog", tone: "go" } : c < 1.66 ? { text: "503, retrying", tone: "warn" } : { text: "200 on retry", tone: "ok" },
    late: 0.5 * win(c, 0.1, 1.5, 0.2, 0.4),
    wires: [job(3, "fault", c, 0.12, 0.34, "warn", true), job(2, "state", c, 0.34, 0.56, "warn", true), job(1, "catalog", c, 0.6, 0.83, "go"), job(1, "catalog", c, 0.85, 1.08, "bad", true), job(1, "catalog", c, 1.2, 1.42, "go"), job(1, "catalog", c, 1.44, 1.66, "ok", true)] }) },
};
/** The one line a log would show at that moment: [text, tone]. */
const TRACE = {
  infra: c => ["GET /readyz" + (c > 0.6 ? "  200" : ""), c > 0.6 ? "ok" : "go"],
  build: c => c < 0.4 ? null : ["POST /orders", "go"],
  stand: c => ["POST /orders" + (c > 0.95 ? "  201" : ""), c > 0.95 ? "ok" : "go"],
  state: c => c < 0.45 ? ["order: pending", "go"] : c < 0.9 ? ["order: paid", "go"] : c < 1.25 ? ["order: shipped", "go"] : c < 1.67 ? ["reset", "warn"] : ["order: pending", "ok"],
  fault: c => c < 0.62 ? null : c < 1.08 ? ["GET /catalog", "go"] : c < 1.66 ? ["GET /catalog  503", "warn"] : ["GET /catalog  200", "ok"],
};
const activity = (id, c, hum) => ({ ...idleActivity(hum), ...(id ? ACTS[id].run(c) : {}) });

/* ---------- the ghost, between standing and hovering ---------- */
function between(L, u, aside = u) {
  const k = clamp(u);
  return { x: lerp(L.rest.x, L.hover.x, aside), y: lerp(L.rest.y, L.hover.y, k), s: lerp(L.rest.s, L.hover.s, smooth(k)) };
}
/** Alive, with an optional crouch, and a hem that trails while it climbs. */
const body = (t, { amp = 1, crouch = 0, climb = 0 } = {}) => {
  const a = idle(t, amp);
  return (x, y) => {
    const v = clamp(y / MH), [X, Y] = a(x, y);
    const wide = 1 + crouch * 0.07 * v - climb * 0.10 * (1 - v) + climb * 0.05 * v;
    return [CX + (X - CX) * wide, MH - (MH - Y) * (1 - crouch * 0.085 + climb * 0.05) + climb * 7 * v * v];
  };
};
/** Where the eyes go when a given part is lit: further down for the lower ones. */
const watch = i => i < 0 ? [0, 4.2] : [[-2.4, 9.4], [-1.6, 8.6], [-0.6, 7.7], [0.2, 6.7], [0.4, 5.6]][i];

function drawParts(ctx, L, { apart, yaw = 45, hot = -1, heat = 0, A, labels = 0, off = 0, alpha = 1, labelOf = null }) {
  const k = apart, o = L.open, p = L.packed;
  const cx = lerp(L.rest.x, o.x, k), cys = PARTS.map((_, i) => lerp(p.y - i * p.gap, o.y + (4 - i) * o.gap, k));
  stack(ctx, { cx, cys, S: lerp(p.S, o.S, k), yaw, hot, heat, apart: k, alpha, A, off, mini: L.mini });
  if (labels <= 0.003) return;
  PARTS.forEach((q, i) => {
    const la = labelOf ? labelOf(i) : labels; if (la <= 0.003) return;
    const V = view(cx, cys[i], o.S, yaw), right = Math.max(...[[-100, -100], [100, -100], [100, 100], [-100, 100]].map(c => V.at(...c)[0]));
    const h = hot === i ? heat : 0, y = cys[i];
    const sub = L.label.sub ? h : 0;
    for (const [k, rule, ink] of [[1 - h, C.hairStrong, C.text2], [h, C.indigo, C.text]]) {
      ctx.save(); ctx.globalAlpha *= la * k; ctx.strokeStyle = rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(right + 12, y); ctx.lineTo(L.label.x - 14, y); ctx.stroke(); ctx.restore();
      text(ctx, q.label, L.label.x, y + L.label.size * 0.34 - sub * 15, { size: L.label.size, align: "left", color: ink, alpha: la * k });
    }
    if (sub > 0) text(ctx, SUBS[i], L.label.x, y + L.label.size * 0.34 + 22, { size: L.label.sub, align: "left", color: C.text3, alpha: la * sub });
  });
}

/* ---------- the drop: the sheet opens as it falls, lands on the packed parts and hangs ---------- */
const TOP = 13;
function dropPose(c, t, tent = 1) {
  // c: seconds since it let go. Lands at LAND, swings down for 0.46 s.
  const LAND = 0.56, k = clamp(c / LAND), swing = clamp((c - LAND) / 0.46), settle = Math.max(0, c - LAND - 0.4);
  const phi = q => {
    if (c < LAND) return lerp(0, (96 + 11 * q) * tent, smooth(clamp(k * 2.3 - q * 1.05)));
    const hang = 1 - smooth(clamp(swing * 1.35 - q * 0.35));
    const bounce = settle > 0 ? 8 * Math.sin(settle * 11) * Math.exp(-settle * 5.5) : 0;
    return (92 + 15 * q) * tent * hang + Math.max(-1, bounce) * q;
  };
  const ripple = (c < LAND ? k : 1 - clamp((c - LAND) / 1.0)) * 2.4;
  return { hung: drape({ phi, ripple, t, half: 28, top: TOP, len: MH - TOP }), k, LAND };
}

/* ============================================================ the films */
function film(ctx, L, t, T, hand = null) {
  if (!T.labels) L = { ...L, hover: { ...L.hover, x: L.rest.x }, open: { ...L.open, x: L.rest.x } };
  const { W, H } = L, on = (a, b, e) => seg(t, a, b, e);
  const lift = on(T.up, T.up + 0.85, x => 1 - (1 - x) ** 2.4), crouch = win(t, T.up - 0.17, T.up + 0.1, 0.12, 0.1);
  const apart = t < T.mid ? on(T.open, T.open + T.openFor, E.move) : 1 - on(T.close, T.close + T.closeFor, E.move);
  const c = t - T.fall, landed = c > 0.56;

  floorLine(ctx, t < T.mid ? 1 - on(T.up, T.up + 0.5) : on(T.fall, T.fall + 0.4), L.rest.x, L.rest.y + 6, 94 * L.rest.s);

  // which part is lit, and what it is doing
  let hot = -1, heat = 0, act = null, local = 0, at = T.run;
  for (const id of T.order) {
    const d = ACTS[id].dur * T.pace;
    if (t >= at && t < at + d) { hot = PARTS.findIndex(p => p.id === id); heat = win(t - at, 0, d, 0.12, 0.1); act = id; local = (t - at) / T.pace; }
    at += d;
  }
  if (hand) { hot = hand.hot; heat = hand.heat; act = hand.heat > 0.02 && hand.hot >= 0 ? PARTS[hand.hot].id : null; local = hand.local; }
  const A = activity(T.live ? act : null, local, (hand ? hand.clock : t) * 3);
  const off = on(T.fall + 0.92, T.fall + 1.3);
  if (t > T.up + 0.02 && off < 1) {
    drawParts(ctx, L, { apart, yaw: 45 + (hand ? hand.turn * smooth(apart) : T.turn * Math.sin(clamp((t - T.open) / (T.close + T.closeFor - T.open)) * Math.PI * 2) * apart), hot, heat, A, off,
      labels: T.labels && !hand ? 1 : 0, labelOf: i => Math.min(on(T.open + T.openFor * 0.8 + i * 0.05, T.open + T.openFor * 0.8 + 0.3 + i * 0.05, E.fade), 1 - on(T.close - 0.12, T.close + 0.04)) });
  }

  // the ghost
  const word = Math.max(1 - on(T.up - 0.35, T.up - 0.15), on(T.word, T.word + 0.35, E.fade));
  if (c < 0) {
    const g = between(L, lift, apart), climb = win(t, T.up, T.up + 0.85, 0.2, 0.45);
    const calm = on(T.up - 0.2, T.up) , from = watch(T.eyes(t, 0)), to = watch(T.eyes(t, 1)), mixK = T.eyes(t, 2), n = hand ? hand.clock : t;
    const look = hand ? hand.look.map(v => v * lift) : [lerp(from[0], to[0], mixK) * lift, lerp(from[1], to[1], mixK) * lift];
    const eyes = Math.min(hand ? hand.eyes : blink(t, T.open + T.openFor + 0.05), 1 - on(T.fall - 0.12, T.fall, E.in));
    contact(ctx, L.rest.x, L.rest.y, 66 * L.rest.s, 1 - clamp(lift * 3));
    ghost(ctx, { ...g, y: g.y + 5 * Math.sin(n * 2.3) * lift, turn: (0.045 + 0.02 * Math.sin(n * 1.5)) * lift }, { warp: body(n, { amp: hand ? lift : calm, crouch, climb }), eyes, look, backed: t > T.up });
  } else {
    const { hung, LAND } = dropPose(c, t, L.tent), k = clamp(c / LAND), fall = k * k;
    const g = { x: lerp(L.rest.x, L.hover.x, apart), s: lerp(L.hover.s, L.rest.s, smooth(clamp(k * 1.25))) };
    // measured from the crown: that is what falls and lands
    const crown0 = L.hover.y - MH * L.hover.s, crown1 = L.rest.y - (MH - TOP) * L.rest.s;
    g.y = lerp(crown0, crown1, fall) + (MH - lerp(0, TOP, clamp(k * 2))) * g.s;
    const relaxAt = T.fall + 1.2, alive = idle(t, on(relaxAt + 0.8, relaxAt + 1.2) * (1 - on(T.dur - 0.5, T.dur - 0.15)));
    const shut = 1 - smooth(c / 0.09), opening = smooth(clamp((c - 0.04) / 0.2)), hangs = on(relaxAt + 0.14, relaxAt + 0.66, E.move);
    const warp = c < 0.24 ? mix(body(t), hung, opening) : t < relaxAt ? hung : mix(hung, alive, v => seg(t - v * 0.16, relaxAt, relaxAt + 0.8, E.house));
    const glass = on(T.fall + 0.76, T.fall + 0.92, E.move) * (1 - on(relaxAt - 0.14, relaxAt + 0.06, E.move));
    // the toes fade as the sheet lets go; later they stand ready behind it, and the rising hem uncovers them
    const r = t - relaxAt, feet = c < 0.3 ? shut : r < 0.2 ? 0 : r < 0.97 ? 0.999 : 1, edge = c < 0.24 ? 0 : r < 0.06 ? lerp(1.5 * clamp((c - 0.24) / 0.1), 0.95, smooth((c - 0.68) / 0.16)) : 0.95 * (1 - smooth((r - 0.2) / 0.3));
    const eyes = Math.min(on(relaxAt + 0.5, relaxAt + 0.7, E.fade), blink(t, relaxAt + 1.5));
    contact(ctx, L.rest.x, L.rest.y, 66 * L.rest.s, landed ? on(T.fall + 0.7, T.fall + 1.2) : 0);
    ghost(ctx, g, { warp, eyes, glass: 0.94 * glass, fold: c < 0.3 ? shut : hangs, feet, toes: c < 0.3 ? body(t) : alive, lids: c < 0.1 || t > relaxAt + 0.28, sheet: c >= 0.24 && t < relaxAt ? hung : null, edge });
  }
  if (L.word) wordmark(ctx, word, L.word.x, L.word.y, L.word.size);
}
/* Gaze: follows whichever part is lit. Returns (previous part, this part, how far the eyes have travelled). */
function gazeOf(T) {
  const stops = [[T.open + T.openFor * 0.4, -1]]; let at = T.run;
  for (const id of T.order) { stops.push([at, PARTS.findIndex(p => p.id === id)]); at += ACTS[id].dur * T.pace; }
  stops.push([at, -1]);
  return (t, what) => {
    let i = stops.length - 1; while (i > 0 && stops[i][0] > t) i--;
    return what === 0 ? (i ? stops[i - 1][1] : -1) : what === 1 ? stops[i][1] : seg(t, stops[i][0], stops[i][0] + 0.26, E.house);
  };
}
function cut(o) {
  const T = { ...o }; const run = T.order.reduce((s, id) => s + ACTS[id].dur * T.pace, 0);
  T.close = T.run + run + T.after; T.fall = T.close + T.closeFor - 0.32; T.mid = T.close - 0.2; T.word = T.fall + 1.86; T.dur = +(T.word + T.hold).toFixed(2); T.eyes = gazeOf(T); return T;
}
const CUTS = {
  /* the explainer: every part does its job once */
  long: cut({ up: 0.95, open: 1.5, openFor: 0.85, run: 2.6, order: ["infra", "build", "stand", "state", "fault"], pace: 1, after: 0.12, closeFor: 0.75, hold: 1.5, turn: 9, labels: true, live: true }),
  /* the logo: up, a look, and down */
  short: cut({ up: 0.6, open: 1.0, openFor: 0.65, run: 1.62, order: ["infra", "build", "stand", "state", "fault"], pace: 0.13, after: 0.1, closeFor: 0.5, hold: 1.0, turn: 7, labels: false, live: false }),
};

/** Which part is under a stage point, front to back. */
function partAt(L, x, y, yaw, ctx) {
  for (let i = PARTS.length - 1; i >= 0; i--) {
    const V = view(L.open.x, L.open.y + (4 - i) * L.open.gap, L.open.S, yaw), path = new Path2D();
    [[-100, -100], [100, -100], [100, 100], [-100, 100]].forEach((c, n) => { const q = V.at(...c, 4); n ? path.lineTo(...q) : path.moveTo(...q); }); path.closePath();
    if (ctx.isPointInPath(path, x, y)) return i;
  }
  return -1;
}

export { C, PARTS, CUTS, LAYOUTS, ACTS, TRACE, film, partAt, blink, watch };
