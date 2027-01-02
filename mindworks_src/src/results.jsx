import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import * as S from './stats.js';
const { f2, noZero, fp } = S;
const pc = p => (p < 0.001 ? '< .001' : noZero(p, 3));

const Th = ({ children }) => <th className="px-3 py-2 text-left text-xs font-semibold tracking-wide text-cyan-300/80">{children}</th>;
const Td = ({ children, hl }) => <td className={`px-3 py-2 font-mono text-[15px] ${hl ? 'text-amber-200 font-semibold' : 'text-slate-100'}`}>{children}</td>;
function Table({ head, rows, hlCol }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-slate-950/60">
      <table className="w-full">
        <thead className="bg-slate-900/80"><tr>{head.map(h => <Th key={h}>{h}</Th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-slate-800">{r.map((c, j) => <Td key={j} hl={hlCol === j}>{c}</Td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
function Check({ ok, label, detail }) {
  return (
    <div className={`flex items-start gap-2 rounded-lg px-3 py-2 border ${ok ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-amber-500/40 bg-amber-500/10'}`}>
      {ok ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
      <div className="text-sm"><span className="font-semibold text-slate-100">{label}</span> <span className="text-slate-300">{detail}</span></div>
    </div>
  );
}
const skewCheck = (name, s) => <Check key={name} ok={Math.abs(s) < 1} label={`Normality (${name}):`} detail={`skew = ${f2(s)} ${Math.abs(s) < 1 ? '(|skew| < 1, roughly symmetric)' : '(skewed: interpret with care)'}`} />;

export function ResultsTable({ c }) {
  const t = c.t, R = c.R, res = R.res;
  if (t.test === 'tind') {
    const L = res.lev;
    return <div className="space-y-3">
      <Table head={['Group', 'n', 'M', 'SD']} rows={[[t.cfg.names[0], res.A.n, f2(res.A.m), f2(res.A.sd)], [t.cfg.names[1], res.B.n, f2(res.B.m), f2(res.B.sd)]]} />
      <Table head={['Test', 't', 'df', 'p', 'Cohen\'s d']} hlCol={3} rows={[
        ['Student\'s t (equal var.)', f2(res.t), res.df, pc(res.p), f2(res.d)],
        ...(R.welch ? [['Welch\'s t (unequal var.)', f2(res.welch.t), f2(res.welch.df, 1), pc(res.welch.p), f2(res.d)]] : [])]} />
      <div className="grid md:grid-cols-2 gap-2">
        <Check ok={L.p >= 0.05} label="Equal variances (Levene's):" detail={`F(${L.df1}, ${L.df2}) = ${f2(L.F)}, ${fp(L.p)}${L.p < 0.05 ? ', so use Welch\'s t' : ''}`} />
        {skewCheck(t.cfg.names[0], res.A.skew)}
      </div>
    </div>;
  }
  if (t.test === 'tpair') return <div className="space-y-3">
    <Table head={['Time', 'n', 'M', 'SD']} rows={[[t.cfg.names[0], res.A.n, f2(res.A.m), f2(res.A.sd)], [t.cfg.names[1], res.B.n, f2(res.B.m), f2(res.B.sd)]]} />
    <Table head={['Mean change', 'SD of change', 't', 'df', 'p', 'd']} hlCol={4} rows={[[f2(res.md), f2(res.sdd), f2(res.t), res.df, pc(res.p), f2(res.d)]]} />
    <div className="grid md:grid-cols-2 gap-2">{skewCheck('change scores', res.skewD)}<Check ok label="Pairs:" detail="each person's two scores are linked, so the test uses their differences" /></div>
  </div>;
  if (t.test === 't1' || t.test === 'z1') return <div className="space-y-3">
    <Table head={['n', 'Sample M', t.test === 'z1' ? 'Pop. σ' : 'Sample SD', 'Norm μ', 'SE', t.test === 'z1' ? 'z' : 't', ...(t.test === 't1' ? ['df'] : []), 'p', 'd']} hlCol={t.test === 'z1' ? 6 : 7}
      rows={[[res.n, f2(res.m), t.test === 'z1' ? res.sigma : f2(res.sd), res.mu0, f2(res.se), f2(t.test === 'z1' ? res.z : res.t), ...(t.test === 't1' ? [res.df] : []), pc(res.p), f2(res.d)]]} />
    <div className="grid md:grid-cols-2 gap-2">{skewCheck('sample', res.skew)}
      {t.test === 'z1' ? <Check ok label="σ known:" detail={`population SD = ${res.sigma}, published, so z (not t). 95% CI for M: ${f2(res.ci[0], 1)} to ${f2(res.ci[1], 1)}`} /> : <Check ok label="σ unknown:" detail="only the sample SD is available, so t with n − 1 df" />}</div>
  </div>;
  if (t.test === 'anova1') return <div className="space-y-3">
    <Table head={['Group', 'n', 'M', 'SD']} rows={res.groups.map((g, i) => [t.cfg.names[i], g.n, f2(g.m), f2(g.sd)])} />
    <Table head={['Source', 'SS', 'df', 'MS', 'F', 'p']} hlCol={5} rows={[['Between groups', f2(res.ssb), res.dfb, f2(res.ssb / res.dfb), f2(res.F), pc(res.p)], ['Within groups', f2(res.ssw), res.dfw, f2(res.msw), '', '']]} />
    <div className="text-sm text-slate-300">η² = <span className="font-mono text-amber-200">{noZero(res.eta2)}</span> ({S.sizeEta(res.eta2)})</div>
    {R.sig && <Table head={['Bonferroni post hoc', 'Mean diff', 'p (adj.)']} hlCol={2} rows={res.pairs.map(q => [`${q.a} vs ${q.b}`, f2(q.diff), pc(q.p)])} />}
    <div className="grid md:grid-cols-2 gap-2"><Check ok={res.lev.p >= 0.05} label="Equal variances (Levene's):" detail={`F(${res.lev.df1}, ${res.lev.df2}) = ${f2(res.lev.F)}, ${fp(res.lev.p)}`} />{skewCheck(t.cfg.names[0], res.groups[0].skew)}</div>
  </div>;
  if (t.test === 'rm') return <div className="space-y-3">
    <Table head={['Condition', 'M', 'SD']} rows={res.conds.map((q, i) => [t.cfg.names[i], f2(q.m), f2(q.sd)])} />
    <Table head={['Test', 'F', 'df', 'p', 'partial η²']} hlCol={3} rows={[['Sphericity assumed', f2(res.F), `${res.df1}, ${res.df2}`, pc(res.p), noZero(res.eta2p)], ['Greenhouse–Geisser', f2(res.F), `${f2(res.df1GG)}, ${f2(res.df2GG)}`, pc(res.pGG), noZero(res.eta2p)]]} />
    <Check ok={res.eps >= 0.75} label="Sphericity:" detail={`Greenhouse–Geisser ε = ${noZero(res.eps)} ${res.eps >= 0.75 ? '(close to 1, so OK)' : '(below .75, so use the GG-corrected row)'}`} />
  </div>;
  if (t.test === 'fact') {
    const [A1, A2] = t.aNames, [B1, B2] = t.bNames, m = res.m, s = res.sds;
    const row = (k, nm) => [nm, f2(res[k].F), `1, ${res.dfW}`, pc(res[k].p), noZero(res[k].eta2p)];
    return <div className="space-y-3">
      <Table head={['Cell means (SD)', B1, B2]} rows={[[A1, `${f2(m[0][0])} (${f2(s[0][0])})`, `${f2(m[0][1])} (${f2(s[0][1])})`], [A2, `${f2(m[1][0])} (${f2(s[1][0])})`, `${f2(m[1][1])} (${f2(s[1][1])})`]]} />
      <Table head={['Effect', 'F', 'df', 'p', 'partial η²']} hlCol={3} rows={[row('A', `Main: ${t.aLabel}`), row('B', `Main: ${t.bLabel}`), row('AB', `${t.aLabel} × ${t.bLabel}`)]} />
      <Check ok={res.lev.p >= 0.05} label="Equal variances (Levene's):" detail={`F(${res.lev.df1}, ${res.lev.df2}) = ${f2(res.lev.F)}, ${fp(res.lev.p)}`} />
    </div>;
  }
  if (t.test === 'corr' || t.test === 'reg') return <div className="space-y-3">
    <Table head={t.test === 'corr' ? ['n', 'r', 'r²', 't', 'df', 'p'] : ['n', 'Intercept a', 'Slope b', 'R²', 'F', 'df', 'p']} hlCol={t.test === 'corr' ? 5 : 6}
      rows={[t.test === 'corr' ? [res.n, noZero(res.r), noZero(res.r2), f2(res.t), res.df, pc(res.p)] : [res.n, f2(res.a), f2(res.b), noZero(res.r2), f2(res.F), `1, ${res.df}`, pc(res.p)]]} />
    {t.test === 'reg' && <div className="text-slate-200 font-mono text-lg">ŷ = {S.eq(res.a, res.b)} <span className="text-sm text-slate-400 font-sans">(X = {t.xs})</span></div>}
    <Check ok label="Linearity / outliers:" detail="check the scatterplot: one extreme point can move r a lot" />
  </div>;
  if (t.test === 'mreg') return <div className="space-y-3">
    <Table head={['Model', 'R²', 'F', 'df', 'p']} hlCol={4} rows={[['Both predictors', noZero(res.R2), f2(res.F), `2, ${res.df2}`, pc(res.p)]]} />
    <Table head={['Predictor', 'b (raw)', 'SE', 'β (standardized)', 't', 'p']} hlCol={3} rows={res.coef.map((k, i) => [i ? t.n2 : t.n1, f2(k.b), f2(k.se), noZero(k.beta), f2(k.t), pc(k.p)])} />
    <Check ok={Math.abs(res.r12) < 0.8} label="Multicollinearity:" detail={`predictors correlate r = ${noZero(res.r12)} ${Math.abs(res.r12) < 0.8 ? '(under .80, fine)' : '(too high)'}`} />
  </div>;
  if (t.test === 'chi') {
    const E = res.E;
    return <div className="space-y-3">
      <Table head={['Observed (expected)', t.cfg.cols[0], t.cfg.cols[1]]} rows={res.table.map((r, i) => [t.cfg.rows[i], `${r[0]} (${f2(E[i][0], 1)})`, `${r[1]} (${f2(E[i][1], 1)})`])} />
      <Table head={['χ²', 'df', 'N', 'p', 'Cramér\'s V']} hlCol={3} rows={[[f2(res.x2), res.df, res.N, pc(res.p), noZero(res.V)]]} />
      <Check ok={res.minE >= 5} label="Expected counts:" detail={`smallest = ${f2(res.minE, 1)} ${res.minE >= 5 ? '(all ≥ 5, OK)' : '(below 5: consider Fisher\'s exact)'}`} />
    </div>;
  }
  return null;
}
