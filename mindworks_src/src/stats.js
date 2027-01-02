// MINDWORKS stats engine: every number shown in the game is computed from the generated data.

// ---------- random ----------
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.norm = (m = 0, s = 1) => {
    let u = 0, v = 0;
    while (u === 0) u = r();
    while (v === 0) v = r();
    return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.shuffle = arr => {
    const a2 = arr.slice();
    for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
    return a2;
  };
  return r;
}

// ---------- descriptives ----------
export const sum = a => a.reduce((s, x) => s + x, 0);
export const mean = a => sum(a) / a.length;
export const variance = a => { const m = mean(a); return sum(a.map(x => (x - m) ** 2)) / (a.length - 1); };
export const sd = a => Math.sqrt(variance(a));
export const skew = a => {
  const n = a.length, m = mean(a), s = sd(a);
  if (s === 0 || n < 3) return 0;
  return (n / ((n - 1) * (n - 2))) * sum(a.map(x => ((x - m) / s) ** 3));
};
export const clampRound = (x, lo, hi, dp = 0) => {
  const f = 10 ** dp;
  return Math.min(hi, Math.max(lo, Math.round(x * f) / f));
};

// ---------- special functions ----------
function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) ser += c[j] / ++y;
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}
function betacf(a, b, x) {
  const MAXIT = 300, EPS = 3e-14, FPMIN = 1e-300;
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}
function ibeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
  return 1 - bt * betacf(b, a, 1 - x) / b;
}
function gammp(a, x) {
  if (x <= 0) return 0;
  const gln = lgamma(a);
  if (x < a + 1) {
    let ap = a, s = 1 / a, del = s;
    for (let n = 0; n < 500; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 3e-15) break; }
    return s * Math.exp(-x + a * Math.log(x) - gln);
  }
  const FPMIN = 1e-300;
  let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 3e-15) break;
  }
  return 1 - Math.exp(-x + a * Math.log(x) - gln) * h;
}
// two-tailed p-values / upper tails
export const pZ = z => 1 - gammp(0.5, (z * z) / 2); // = erfc(|z|/√2)
export const pT = (t, df) => ibeta(df / (df + t * t), df / 2, 0.5);
export const pF = (F, d1, d2) => (F <= 0 ? 1 : ibeta(d2 / (d2 + d1 * F), d2 / 2, d1 / 2));
export const pChi = (x, df) => 1 - gammp(df / 2, x / 2);
export const normPdf = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

// ---------- tests ----------
function anovaCore(groups) {
  const all = groups.flat(), G = mean(all), k = groups.length, N = all.length;
  const ssb = sum(groups.map(g => g.length * (mean(g) - G) ** 2));
  const ssw = sum(groups.map(g => { const m = mean(g); return sum(g.map(x => (x - m) ** 2)); }));
  const dfb = k - 1, dfw = N - k;
  const F = (ssb / dfb) / (ssw / dfw);
  return { F, dfb, dfw, p: pF(F, dfb, dfw), ssb, ssw, msw: ssw / dfw, eta2: ssb / (ssb + ssw) };
}
export function levene(groups) {
  const dev = groups.map(g => { const m = mean(g); return g.map(x => Math.abs(x - m)); });
  const r = anovaCore(dev);
  return { F: r.F, df1: r.dfb, df2: r.dfw, p: r.p };
}
const desc = g => ({ n: g.length, m: mean(g), sd: sd(g), skew: skew(g) });

export function oneSampleZ(x, mu0, sigma) {
  const n = x.length, m = mean(x), se = sigma / Math.sqrt(n), z = (m - mu0) / se;
  return { kind: 'z1', n, m, sdSample: sd(x), mu0, sigma, se, z, p: pZ(z), d: (m - mu0) / sigma, skew: skew(x), ci: [m - 1.96 * se, m + 1.96 * se] };
}
export function oneSampleT(x, mu0) {
  const n = x.length, m = mean(x), s = sd(x), se = s / Math.sqrt(n), t = (m - mu0) / se, df = n - 1;
  return { kind: 't1', n, m, sd: s, mu0, se, t, df, p: pT(t, df), d: (m - mu0) / s, skew: skew(x) };
}
export function indT(a, b) {
  const na = a.length, nb = b.length, ma = mean(a), mb = mean(b), va = variance(a), vb = variance(b);
  const sp2 = ((na - 1) * va + (nb - 1) * vb) / (na + nb - 2);
  const t = (ma - mb) / Math.sqrt(sp2 * (1 / na + 1 / nb)), df = na + nb - 2;
  const seW = Math.sqrt(va / na + vb / nb), tW = (ma - mb) / seW;
  const dfW = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1));
  return {
    kind: 'tind', A: desc(a), B: desc(b), t, df, p: pT(t, df), d: (ma - mb) / Math.sqrt(sp2),
    welch: { t: tW, df: dfW, p: pT(tW, dfW) }, lev: levene([a, b])
  };
}
export function pairedT(pre, post) {
  const diff = post.map((x, i) => x - pre[i]), n = diff.length, md = mean(diff), sdd = sd(diff);
  const t = md / (sdd / Math.sqrt(n)), df = n - 1;
  return { kind: 'tpair', A: desc(pre), B: desc(post), md, sdd, t, df, p: pT(t, df), d: md / sdd, skewD: skew(diff) };
}
export function oneWay(groups, names) {
  const r = anovaCore(groups), k = groups.length, pairs = [];
  const mcount = (k * (k - 1)) / 2;
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
    const t = (mean(groups[i]) - mean(groups[j])) / Math.sqrt(r.msw * (1 / groups[i].length + 1 / groups[j].length));
    pairs.push({ a: names[i], b: names[j], diff: mean(groups[i]) - mean(groups[j]), t, p: Math.min(1, pT(t, r.dfw) * mcount) });
  }
  return { kind: 'anova1', groups: groups.map(desc), ...r, pairs, lev: levene(groups) };
}
export function rmAnova(rows) { // rows: subjects x k
  const n = rows.length, k = rows[0].length, all = rows.flat(), G = mean(all);
  const colM = [...Array(k)].map((_, j) => mean(rows.map(r => r[j])));
  const rowM = rows.map(r => mean(r));
  const ssCond = n * sum(colM.map(m => (m - G) ** 2));
  const ssSubj = k * sum(rowM.map(m => (m - G) ** 2));
  const ssTot = sum(all.map(x => (x - G) ** 2));
  const ssErr = ssTot - ssCond - ssSubj;
  const df1 = k - 1, df2 = (k - 1) * (n - 1);
  const F = (ssCond / df1) / (ssErr / df2);
  // Greenhouse-Geisser epsilon from the double-centred covariance matrix
  const S = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => sum(rows.map(r => (r[i] - colM[i]) * (r[j] - colM[j]))) / (n - 1)));
  const rm = S.map(r => mean(r)), gm = mean(rm);
  const Sc = S.map((r, i) => r.map((v, j) => v - rm[i] - rm[j] + gm));
  const tr = sum(Sc.map((r, i) => r[i])), ss = sum(Sc.flat().map(v => v * v));
  const eps = Math.max(1 / (k - 1), Math.min(1, (tr * tr) / ((k - 1) * ss)));
  return {
    kind: 'rm', n, k, conds: [...Array(k)].map((_, j) => desc(rows.map(r => r[j]))), F, df1, df2, p: pF(F, df1, df2),
    eta2p: ssCond / (ssCond + ssErr), eps, pGG: pF(F, df1 * eps, df2 * eps), df1GG: df1 * eps, df2GG: df2 * eps
  };
}
export function factorial2x2(cells) { // cells[a][b] = array, equal n
  const n = cells[0][0].length, all = cells.flat(2), G = mean(all);
  const m = cells.map(r => r.map(c => mean(c)));
  const mA = m.map(r => mean(r)), mB = [0, 1].map(j => mean([m[0][j], m[1][j]]));
  const ssA = n * 2 * sum(mA.map(x => (x - G) ** 2));
  const ssB = n * 2 * sum(mB.map(x => (x - G) ** 2));
  const ssCells = n * sum(m.flat().map(x => (x - G) ** 2));
  const ssAB = ssCells - ssA - ssB;
  const ssW = sum(cells.flat().map(c => { const mm = mean(c); return sum(c.map(x => (x - mm) ** 2)); }));
  const dfW = 4 * (n - 1), msW = ssW / dfW;
  const eff = ss => ({ F: ss / msW, p: pF(ss / msW, 1, dfW), eta2p: ss / (ss + ssW) });
  return { kind: 'fact', n, m, sds: cells.map(r => r.map(c => sd(c))), dfW, A: eff(ssA), B: eff(ssB), AB: eff(ssAB), lev: levene(cells.flat()) };
}
export function pearson(x, y) {
  const n = x.length, mx = mean(x), my = mean(y);
  const sxy = sum(x.map((v, i) => (v - mx) * (y[i] - my))), sxx = sum(x.map(v => (v - mx) ** 2)), syy = sum(y.map(v => (v - my) ** 2));
  const r = sxy / Math.sqrt(sxx * syy), df = n - 2, t = r * Math.sqrt(df / (1 - r * r));
  const b = sxy / sxx, a = my - b * mx;
  return { kind: 'corr', n, r, r2: r * r, t, df, p: pT(t, df), b, a, mx, my, sx: sd(x), sy: sd(y), F: t * t };
}
function inv3(M) {
  const [[a, b, c], [d, e, f], [g, h, i]] = M;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [[A, -(b * i - c * h), b * f - c * e], [B, a * i - c * g, -(a * f - c * d)], [C, -(a * h - b * g), a * e - b * d]].map(r => r.map(v => v / det));
}
export function multiReg(x1, x2, y) {
  const n = y.length, X = y.map((_, i) => [1, x1[i], x2[i]]);
  const XtX = [0, 1, 2].map(i => [0, 1, 2].map(j => sum(X.map(r => r[i] * r[j]))));
  const Xty = [0, 1, 2].map(i => sum(X.map((r, k) => r[i] * y[k])));
  const Inv = inv3(XtX), B = Inv.map(r => sum(r.map((v, j) => v * Xty[j])));
  const yhat = X.map(r => B[0] + B[1] * r[1] + B[2] * r[2]), my = mean(y);
  const sse = sum(y.map((v, i) => (v - yhat[i]) ** 2)), sst = sum(y.map(v => (v - my) ** 2));
  const R2 = 1 - sse / sst, dfE = n - 3, mse = sse / dfE, F = (R2 / 2) / ((1 - R2) / dfE);
  const coef = [1, 2].map(j => {
    const se = Math.sqrt(mse * Inv[j][j]), t = B[j] / se;
    return { b: B[j], se, t, p: pT(t, dfE), beta: B[j] * sd(j === 1 ? x1 : x2) / sd(y) };
  });
  return { kind: 'mreg', n, R2, F, df1: 2, df2: dfE, p: pF(F, 2, dfE), b0: B[0], coef, r12: pearson(x1, x2).r };
}
export function chiSquare(table) {
  const R = table.length, C = table[0].length, N = sum(table.flat());
  const rs = table.map(r => sum(r)), cs = [...Array(C)].map((_, j) => sum(table.map(r => r[j])));
  const E = table.map((r, i) => r.map((_, j) => (rs[i] * cs[j]) / N));
  const x2 = sum(table.flatMap((r, i) => r.map((o, j) => (o - E[i][j]) ** 2 / E[i][j])));
  const df = (R - 1) * (C - 1);
  return { kind: 'chi', table, E, N, x2, df, p: pChi(x2, df), V: Math.sqrt(x2 / (N * (Math.min(R, C) - 1))), minE: Math.min(...E.flat()) };
}

// ---------- formatting ----------
export const f2 = (x, dp = 2) => (Number.isFinite(x) ? x.toFixed(dp) : '—');
export const noZero = (x, dp = 2) => { const s = f2(x, dp); return s.replace(/^(-?)0\./, '$1.'); };
export const fp = p => (p < 0.001 ? 'p < .001' : 'p = ' + noZero(p, 3));
export const sizeD = d => { const a = Math.abs(d); return a < 0.2 ? 'negligible' : a < 0.5 ? 'small' : a < 0.8 ? 'medium' : 'large'; };
export const sizeEta = e => (e < 0.01 ? 'negligible' : e < 0.06 ? 'small' : e < 0.14 ? 'medium' : 'large');
export const sizeR = r => { const a = Math.abs(r); return a < 0.1 ? 'negligible' : a < 0.3 ? 'small' : a < 0.5 ? 'medium' : 'large'; };
export const sizeV = v => (v < 0.1 ? 'negligible' : v < 0.3 ? 'small' : v < 0.5 ? 'medium' : 'large');

export const eq = (a, b) => `${f2(a)} ${b < 0 ? '−' : '+'} ${f2(Math.abs(b))}X`;
