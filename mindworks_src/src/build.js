// Builders: generate data for one case, run the real test, and write the APA line + plain-English takeaway.
import * as S from './stats.js';
const { f2, noZero, fp } = S;

// how big the true effect is, by clearance level
export function pickD(r, lv) {
  const pools = { 1: [0, 0.85, 1.0, 1.2, 0.9], 2: [0, 0.35, 0.6, 0.9, 1.1], 3: [0, 0.25, 0.5, 0.8, 1.0], 4: [0, 0.2, 0.45, 0.8], 5: [0, 0.2, 0.5, 0.8] };
  return r.pick(pools[Math.min(5, lv)]);
}
export function pickN(r, lv, lo = 12, hi = 20) {
  if (lv >= 4) { const mode = r.pick(['normal', 'normal', 'big', 'small']); if (mode === 'big') return r.int(120, 220); if (mode === 'small') return r.int(8, 12); }
  return r.int(lo + (lv - 1) * 2, hi + (lv - 1) * 5);
}
const gen = (r, n, m, s, lo, hi, dp) => [...Array(n)].map(() => S.clampRound(r.norm(m, s), lo, hi, dp));
const word = (x, lb) => (x < 0 ? (lb ? 'lower (better)' : 'lower') : (lb ? 'higher (worse)' : 'higher'));
const clin = size => ({ negligible: 'too small for a client to notice', small: 'real but modest — many clients wouldn\'t feel it', medium: 'a noticeable, meaningful difference', large: 'a big difference most clients would feel' }[size]);

// ---------- two independent groups ----------
export function buildTind(r, lv, c) {
  const n = c.n || pickN(r, lv, c.nLo, c.nHi), d = c.d ?? pickD(r, lv), dir = c.sign ?? (c.lowerBetter ? -1 : 1);
  const sdB = c.sd, sdA = c.sd * (c.sdRatio || 1);
  let A = gen(r, n, c.mu + dir * d * c.sd + (c.shift || 0), sdA, c.lo, c.hi, c.dp || 0), B = gen(r, c.nB || n, c.mu, sdB, c.lo, c.hi, c.dp || 0);
  const res = S.indT(A, B), diff = res.A.m - res.B.m, welch = res.lev.p < 0.05;
  const sig = (welch ? res.welch.p : res.p) < 0.05;
  const apa = welch ? `Welch's t(${f2(res.welch.df, 1)}) = ${f2(res.welch.t)}, ${fp(res.welch.p)}, d = ${f2(res.d)}` : `t(${res.df}) = ${f2(res.t)}, ${fp(res.p)}, d = ${f2(res.d)}`;
  const size = S.sizeD(res.d);
  return {
    res, sig, size, apa, viz: { type: 'groups', groups: [{ name: c.names[0], vals: A }, { name: c.names[1], vals: B }], unit: c.dv, lo: c.lo, hi: c.hi },
    dirText: `${c.names[0]} averaged ${f2(Math.abs(diff), 1)} points ${word(diff)} than ${c.names[1]} on ${c.dvShort || c.dv}`,
    hiName: diff > 0 ? c.names[0] : c.names[1], effLabel: 'd', effVal: res.d, p: welch ? res.welch.p : res.p, n, welch,
    apaFull: `An independent-samples t-test${welch ? ' (Welch\'s, unequal variances)' : ''} compared ${c.dvShort || c.dv} between ${c.names[0]} (M = ${f2(res.A.m)}, SD = ${f2(res.A.sd)}) and ${c.names[1]} (M = ${f2(res.B.m)}, SD = ${f2(res.B.sd)}). The difference was ${sig ? '' : 'not '}statistically significant, ${apa}.`,
    plain: sig
      ? `${c.names[0]} ended up ${f2(Math.abs(diff), 1)} points ${word(diff, c.lowerBetter)} on ${c.dvShort || c.dv}, and that gap is unlikely to be luck. Size-wise it's ${size}: ${clin(size)}.`
      : `The two groups landed close together (a ${f2(Math.abs(diff), 1)}-point gap), close enough that chance could explain it. This study can't say ${c.names[0]} makes a difference.`
  };
}
// ---------- same people twice ----------
export function buildPair(r, lv, c) {
  const n = Math.min(60, c.n || pickN(r, lv, 10, 16)), d = c.d ?? pickD(r, lv), dir = c.lowerBetter ? -1 : 1;
  const pre = gen(r, n, c.mu, c.sd, c.lo, c.hi, 0);
  const sdd = c.sd * 0.6, post = pre.map(x => S.clampRound(x + dir * d * sdd + r.norm(0, sdd), c.lo, c.hi, 0));
  const res = S.pairedT(pre, post), sig = res.p < 0.05, size = S.sizeD(res.d);
  const apa = `t(${res.df}) = ${f2(res.t)}, ${fp(res.p)}, d = ${f2(res.d)}`;
  return {
    res, sig, size, apa, viz: { type: 'paired', pre, post, names: c.names, unit: c.dv, lo: c.lo, hi: c.hi },
    dirText: `scores went from M = ${f2(res.A.m, 1)} to M = ${f2(res.B.m, 1)} (${res.md < 0 ? 'down' : 'up'} ${f2(Math.abs(res.md), 1)} points)`,
    hiName: res.md > 0 ? c.names[1] : c.names[0], effLabel: 'd', effVal: res.d, p: res.p, n,
    apaFull: `A paired-samples t-test compared ${c.dvShort || c.dv} ${c.names[0].toLowerCase()} (M = ${f2(res.A.m)}, SD = ${f2(res.A.sd)}) and ${c.names[1].toLowerCase()} (M = ${f2(res.B.m)}, SD = ${f2(res.B.sd)}). The change was ${sig ? '' : 'not '}statistically significant, ${apa}.`,
    plain: sig
      ? `The same ${n} people changed by about ${f2(Math.abs(res.md), 1)} points on average, more than chance would explain. It's a ${size} change: ${clin(size)}. (With no control group, we still can't be sure the program caused it.)`
      : `On average these ${n} people barely moved (${f2(Math.abs(res.md), 1)} points), which chance alone could produce.`
  };
}
// ---------- one sample vs a norm ----------
export function buildOne(r, lv, c) { // c.sigma present -> z
  const n = c.n || pickN(r, lv, 14, 25), d = c.d ?? pickD(r, lv), dir = c.dirSign || -1;
  const s = c.sigma || c.sd;
  const x = gen(r, n, c.mu0 + dir * d * s, s * (c.sigma ? r.pick([0.85, 1, 1.15]) : 1), c.lo, c.hi, 0);
  const res = c.sigma ? S.oneSampleZ(x, c.mu0, c.sigma) : S.oneSampleT(x, c.mu0), sig = res.p < 0.05, size = S.sizeD(res.d);
  const diff = res.m - c.mu0;
  const apa = c.sigma ? `z = ${f2(res.z)}, ${fp(res.p)}, d = ${f2(res.d)}` : `t(${res.df}) = ${f2(res.t)}, ${fp(res.p)}, d = ${f2(res.d)}`;
  return {
    res, sig, size, apa, viz: { type: 'one', vals: x, mu0: c.mu0, sigma: c.sigma, unit: c.dv, lo: c.lo, hi: c.hi, name: c.name, normName: c.normName },
    dirText: `${c.name} averaged ${f2(res.m, 1)}, ${f2(Math.abs(diff), 1)} points ${word(diff)} than the norm of ${c.mu0}`,
    hiName: diff > 0 ? c.name : c.normName, effLabel: 'd', effVal: res.d, p: res.p, n,
    apaFull: `A one-sample ${c.sigma ? 'z' : 't'}-test compared ${c.name} (M = ${f2(res.m)}${c.sigma ? '' : `, SD = ${f2(res.sd)}`}) with the ${c.normName} (μ = ${c.mu0}${c.sigma ? `, σ = ${c.sigma}` : ''}). The difference was ${sig ? '' : 'not '}statistically significant, ${apa}.`,
    plain: sig
      ? `${c.name} really does sit ${word(diff)} than the ${c.normName}: ${f2(Math.abs(diff), 1)} points, a ${size} gap (${clin(size)}). This says they're different, not why.`
      : `${c.name} landed close enough to the ${c.normName} (${f2(Math.abs(diff), 1)} points off) that it could just be who happened to be tested.`
  };
}
// ---------- 3+ independent groups ----------
export function buildAnova(r, lv, c) {
  const n = c.n || pickN(r, lv, 10, 16), d = c.d ?? pickD(r, lv), dir = c.lowerBetter ? -1 : 1;
  const shifts = c.pattern || r.pick([[1, 0.5, 0], [1, 1, 0], [1, 0, 0], [0.6, 0.3, 0]]);
  const groups = c.names.map((_, i) => gen(r, n, c.mu + dir * d * c.sd * (shifts[i] ?? 0), c.sd, c.lo, c.hi, 0));
  const res = S.oneWay(groups, c.names), sig = res.p < 0.05, size = S.sizeEta(res.eta2);
  const apa = `F(${res.dfb}, ${res.dfw}) = ${f2(res.F)}, ${fp(res.p)}, η² = ${noZero(res.eta2)}`;
  const sigPairs = res.pairs.filter(q => q.p < 0.05);
  const phText = sigPairs.length ? sigPairs.map(q => `${q.diff < 0 ? q.a + ' < ' + q.b : q.a + ' > ' + q.b} (${fp(q.p)})`).join('; ') : 'no pair differs after Bonferroni correction';
  const ms = res.groups.map((g, i) => ({ name: c.names[i], m: g.m }));
  const best = ms.slice().sort((a, b) => (c.lowerBetter ? a.m - b.m : b.m - a.m))[0].name;
  return {
    res, sig, size, apa, phText, sigPairs, best, viz: { type: 'groups', groups: c.names.map((nm, i) => ({ name: nm, vals: groups[i] })), unit: c.dv, lo: c.lo, hi: c.hi },
    dirText: ms.map(g => `${g.name} M = ${f2(g.m, 1)}`).join(', '), effLabel: 'η²', effVal: res.eta2, p: res.p, n,
    apaFull: `A one-way ANOVA compared ${c.dvShort || c.dv} across ${c.names.length} groups. The effect was ${sig ? '' : 'not '}statistically significant, ${apa}.${sig ? ` Bonferroni-corrected comparisons: ${phText}.` : ''}`,
    plain: sig
      ? `The groups don't all end up the same, and that's unlikely to be chance. Where the gap is: ${phText}. Overall size: ${size}.`
      : `All ${c.names.length} groups ended up in roughly the same place. Nothing here beats the others beyond what chance would produce.`
  };
}
// ---------- same people, 3+ times ----------
export function buildRM(r, lv, c) {
  const n = Math.min(40, c.n || pickN(r, lv, 10, 14)), d = c.d ?? pickD(r, lv), dir = c.lowerBetter ? -1 : 1;
  const steps = c.steps || [0, 0.6, 1];
  const rows = [...Array(n)].map(() => {
    const person = r.norm(0, c.sd * 0.8), slope = r.norm(1, c.hetero || 0.35);
    return steps.map(s => S.clampRound(c.mu + person + dir * d * c.sd * s * slope + r.norm(0, c.sd * 0.45), c.lo, c.hi, 0));
  });
  const res = S.rmAnova(rows), sig = res.p < 0.05, sigGG = res.pGG < 0.05, size = S.sizeEta(res.eta2p);
  const apa = `F(${res.df1}, ${res.df2}) = ${f2(res.F)}, ${fp(res.p)}, partial η² = ${noZero(res.eta2p)}`;
  const apaGG = `F(${f2(res.df1GG)}, ${f2(res.df2GG)}) = ${f2(res.F)}, ${fp(res.pGG)}`;
  const useGG = res.eps < 0.75, finalSig = useGG ? sigGG : sig;
  return {
    res, sig: finalSig, size, apa: useGG ? apaGG + `, partial η² = ${noZero(res.eta2p)}` : apa, apaUncorrected: apa, useGG,
    viz: { type: 'rm', rows, conds: c.names, unit: c.dv, lo: c.lo, hi: c.hi },
    dirText: res.conds.map((q, i) => `${c.names[i]} M = ${f2(q.m, 1)}`).join(' → '), effLabel: 'partial η²', effVal: res.eta2p, p: useGG ? res.pGG : res.p, n,
    apaFull: `A repeated-measures ANOVA compared ${c.dvShort || c.dv} across ${c.names.join(', ')}. Greenhouse–Geisser ε = ${noZero(res.eps)}${useGG ? ', so corrected degrees of freedom are reported' : ''}. The effect was ${finalSig ? '' : 'not '}statistically significant, ${useGG ? apaGG + `, partial η² = ${noZero(res.eta2p)}` : apa}.`,
    plain: finalSig
      ? `The same ${n} people really did change across ${c.names.join(' → ')} (${res.conds.map(q => f2(q.m, 1)).join(' → ')}). It's a ${size} effect.`
      : `Across ${c.names.join(' → ')}, these people stayed roughly level. The wiggles could be chance.`
  };
}
// ---------- 2x2 ----------
export function buildFact(r, lv, c) {
  const n = c.n || pickN(r, lv, 8, 12), dir = c.lowerBetter ? -1 : 1;
  const pat = c.pattern || r.pick(['crossover', 'spread', 'mainA', 'mainB', 'both', 'none']);
  const e = c.sd * (lv >= 4 ? 0.9 : 1.1);
  const shape = { crossover: [[1, 0], [0, 1]], spread: [[1.6, 0.2], [0, 0]], mainA: [[1, 1], [0, 0]], mainB: [[1, 0], [1, 0]], both: [[1.5, 0.6], [0.9, 0]], none: [[0, 0], [0, 0]] }[pat];
  const cells = [0, 1].map(i => [0, 1].map(j => gen(r, n, c.mu + dir * e * shape[i][j], c.sd, c.lo, c.hi, 0)));
  const res = S.factorial2x2(cells), m = res.m;
  const fx = k => `F(1, ${res.dfW}) = ${f2(res[k].F)}, ${fp(res[k].p)}, partial η² = ${noZero(res[k].eta2p)}`;
  const sA = res.A.p < 0.05, sB = res.B.p < 0.05, sAB = res.AB.p < 0.05;
  const simple = [0, 1].map(j => m[0][j] - m[1][j]); // A1 - A2 within each B level
  const [A1, A2] = c.aNames, [B1, B2] = c.bNames;
  const simpleText = `${A1} vs ${A2}: ${simple[0] >= 0 ? '+' : ''}${f2(simple[0], 1)} with ${B1}, ${simple[1] >= 0 ? '+' : ''}${f2(simple[1], 1)} with ${B2}`;
  return {
    res, sig: sAB || sA || sB, size: S.sizeEta(res.AB.eta2p), sA, sB, sAB, simple, simpleText, pat,
    apa: `Interaction ${fx('AB')}`, fx, viz: { type: 'fact', cells, aNames: c.aNames, bNames: c.bNames, unit: c.dv, lo: c.lo, hi: c.hi, aLabel: c.aLabel, bLabel: c.bLabel },
    dirText: simpleText, effLabel: 'partial η² (interaction)', effVal: res.AB.eta2p, p: res.AB.p, n,
    apaFull: `A 2 × 2 between-subjects ANOVA (${c.aLabel} × ${c.bLabel}) on ${c.dvShort || c.dv}: main effect of ${c.aLabel}, ${fx('A')}; main effect of ${c.bLabel}, ${fx('B')}; interaction, ${fx('AB')}.`,
    plain: sAB
      ? `The answer is "it depends." ${A1} vs ${A2} plays out differently with ${B1} than with ${B2} (${simpleText}). Any "overall" claim would mislead.`
      : `No "it depends" here: ${c.aLabel} and ${c.bLabel} act independently. ${sA ? c.aLabel + ' matters on its own. ' : ''}${sB ? c.bLabel + ' matters on its own. ' : ''}${!sA && !sB ? 'Neither factor clearly matters.' : ''}`
  };
}
// ---------- correlation / regression ----------
export function biv(r, n, rho, mx, sx, my, sy, lox, hix, loy, hiy, dpx = 0, dpy = 0) {
  const x = [], y = [];
  for (let i = 0; i < n; i++) {
    const z1 = r.norm(), z2 = rho * z1 + Math.sqrt(1 - rho * rho) * r.norm();
    x.push(S.clampRound(mx + sx * z1, lox, hix, dpx)); y.push(S.clampRound(my + sy * z2, loy, hiy, dpy));
  }
  return { x, y };
}
export function pickRho(r, lv) { return r.pick({ 1: [0, 0.7], 2: [0, 0.3, 0.55, 0.75], 3: [0, 0.25, 0.5, 0.7], 4: [0, 0.2, 0.45, 0.7], 5: [0.15, 0.4, 0.6] }[Math.min(5, lv)]); }
export function buildCorr(r, lv, c) {
  const n = c.n || pickN(r, lv, 20, 30), rho = (c.rho ?? pickRho(r, lv)) * (c.sign || 1);
  const { x, y } = c.xy || biv(r, n, rho, c.mx, c.sx, c.my, c.sy, c.lox, c.hix, c.loy, c.hiy, c.dpx || 0, c.dpy || 0);
  const res = S.pearson(x, y), sig = res.p < 0.05, size = S.sizeR(res.r);
  const apa = `r(${res.df}) = ${noZero(res.r)}, ${fp(res.p)}`;
  return {
    res, sig, size, apa, viz: { type: 'scatter', x, y, xl: c.xl, yl: c.yl, line: c.reg },
    dirText: `${res.r >= 0 ? 'higher' : 'lower'} ${c.xs} went with higher ${c.ys}`, effLabel: 'r', effVal: res.r, p: res.p, n: x.length,
    apaFull: `A Pearson correlation between ${c.xs} and ${c.ys} was ${sig ? '' : 'not '}statistically significant, ${apa}, r² = ${noZero(res.r2)}.`,
    plain: sig
      ? `People with more ${c.xs} tended to have ${res.r > 0 ? 'more' : 'less'} ${c.ys}. It's a ${size} link (they share about ${Math.round(res.r2 * 100)}% of their ups and downs), and it doesn't show one causes the other.`
      : `${c.xs[0].toUpperCase() + c.xs.slice(1)} and ${c.ys} don't line up beyond what chance would produce.`
  };
}
export function buildReg(r, lv, c) {
  const out = buildCorr(r, lv, { ...c, reg: true }), res = out.res, sig = out.sig;
  const apa = `b = ${f2(res.b)}, R² = ${noZero(res.r2)}, F(1, ${res.df}) = ${f2(res.F)}, ${fp(res.p)}`;
  return {
    ...out, apa, effLabel: 'R²', effVal: res.r2,
    apaFull: `A simple linear regression predicted ${c.ys} from ${c.xs}. The model was ${sig ? '' : 'not '}statistically significant, ${apa}. Equation: ŷ = ${S.eq(res.a, res.b)}, where X = ${c.xs}.`,
    plain: sig
      ? `Every extra ${c.xUnit} of ${c.xs} goes with about ${f2(Math.abs(res.b), 2)} points ${res.b > 0 ? 'more' : 'less'} ${c.ys}. ${c.xs[0].toUpperCase() + c.xs.slice(1)} explains about ${Math.round(res.r2 * 100)}% of why people differ on ${c.ys}; the rest is other stuff.`
      : `Knowing someone's ${c.xs} doesn't help predict their ${c.ys} beyond chance.`
  };
}
export function buildMReg(r, lv, c) {
  const n = c.n || r.int(40, 90);
  const b1 = r.pick([0.5, 0.35, 0.15, 0]), b2 = r.pick([0.45, 0.25, 0.1, 0]), r12 = r.pick([0.1, 0.3, 0.5]);
  const x1 = [], x2 = [], y = [];
  for (let i = 0; i < n; i++) {
    const z1 = r.norm(), z2 = r12 * z1 + Math.sqrt(1 - r12 * r12) * r.norm();
    const yz = c.s1 * b1 * z1 + c.s2 * b2 * z2 + r.norm() * Math.sqrt(Math.max(0.2, 1 - b1 * b1 - b2 * b2));
    x1.push(S.clampRound(c.m1 + c.sd1 * z1, c.lo1, c.hi1, c.dp1 || 0));
    x2.push(S.clampRound(c.m2 + c.sd2 * z2, c.lo2, c.hi2, c.dp2 || 0));
    y.push(S.clampRound(c.my + c.sdy * yz, c.loy, c.hiy, 0));
  }
  const res = S.multiReg(x1, x2, y), sig = res.p < 0.05, size = res.R2 < 0.02 ? 'negligible' : res.R2 < 0.13 ? 'small' : res.R2 < 0.26 ? 'medium' : 'large';
  const [c1, c2] = res.coef;
  const apa = `R² = ${noZero(res.R2)}, F(2, ${res.df2}) = ${f2(res.F)}, ${fp(res.p)}`;
  const co = (k, nm) => `${nm}: b = ${f2(k.b)}, β = ${noZero(k.beta)}, ${fp(k.p)}`;
  const strong = Math.abs(c1.beta) >= Math.abs(c2.beta) ? 0 : 1;
  return {
    res, sig, size, apa, strong, viz: { type: 'mscatter', x1, x2, y, l1: c.l1, l2: c.l2, yl: c.yl },
    dirText: `${c.n1} β = ${noZero(c1.beta)}, ${c.n2} β = ${noZero(c2.beta)}`, effLabel: 'R²', effVal: res.R2, p: res.p, n,
    apaFull: `A multiple regression predicted ${c.ys} from ${c.n1} and ${c.n2}. The model was ${sig ? '' : 'not '}statistically significant, ${apa}. ${co(c1, c.n1)}; ${co(c2, c.n2)}.`,
    plain: sig
      ? `Together, ${c.n1} and ${c.n2} explain about ${Math.round(res.R2 * 100)}% of why people differ on ${c.ys}. Holding the other steady, ${strong === 0 ? c.n1 : c.n2} matters more.${c1.p >= 0.05 ? ` ${c.n1} adds nothing extra once ${c.n2} is known.` : ''}${c2.p >= 0.05 ? ` ${c.n2} adds nothing extra once ${c.n1} is known.` : ''}`
      : `Even together, ${c.n1} and ${c.n2} don't predict ${c.ys} better than chance.`
  };
}
// ---------- counts ----------
export function buildChi(r, lv, c) {
  const n = c.n || r.int(40 + lv * 10, 80 + lv * 30);
  const base = c.base, d = c.gap ?? r.pick(lv <= 2 ? [0, 0.22, 0.3] : [0, 0.1, 0.18, 0.28]);
  const pA = Math.min(0.95, Math.max(0.05, base + d * (c.gapSign || 1))), pB = base;
  const nA = Math.round(n / 2), nB = n - nA;
  let a = 0, b = 0;
  for (let i = 0; i < nA; i++) if (r() < pA) a++;
  for (let i = 0; i < nB; i++) if (r() < pB) b++;
  const table = [[a, nA - a], [b, nB - b]];
  const res = S.chiSquare(table), sig = res.p < 0.05, size = S.sizeV(res.V);
  const apa = `χ²(${res.df}, N = ${res.N}) = ${f2(res.x2)}, ${fp(res.p)}, Cramér's V = ${noZero(res.V)}`;
  const pct = (x, t) => Math.round((100 * x) / t);
  return {
    res, sig, size, apa, viz: { type: 'chi', table, rows: c.rows, cols: c.cols },
    dirText: `${pct(a, nA)}% of ${c.rows[0]} vs ${pct(b, nB)}% of ${c.rows[1]} ${c.cols[0].toLowerCase()}`, pA: pct(a, nA), pB: pct(b, nB), effLabel: "Cramér's V", effVal: res.V, p: res.p, n: res.N,
    apaFull: `A chi-square test of independence examined ${c.rows.join(' vs. ')} by ${c.cols.join('/')}. The association was ${sig ? '' : 'not '}statistically significant, ${apa}.`,
    plain: sig
      ? `${pct(a, nA)}% of ${c.rows[0]} ${c.cols[0].toLowerCase()} vs ${pct(b, nB)}% of ${c.rows[1]}. That gap is bigger than chance would produce. It's a ${size} association.`
      : `${pct(a, nA)}% vs ${pct(b, nB)}%: close enough that the group you're in doesn't clearly change the odds.`
  };
}
