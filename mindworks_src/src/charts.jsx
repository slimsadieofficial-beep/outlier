import React, { useState } from 'react';
import * as S from './stats.js';

const PAL = ['#22d3ee', '#fbbf24', '#e879f9', '#a3e635'];
const W = 640, H = 300, PL = 46, PR = 16, PT = 18, PB = 40;

function ticks(lo, hi, n = 5) {
  const span = hi - lo, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || step0;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6));
  return out;
}
function range(vals, lo, hi, pad = 0.08) {
  let a = Math.min(...vals), b = Math.max(...vals);
  if (a === b) { a -= 1; b += 1; }
  const p = (b - a) * pad;
  return [Math.max(lo ?? -Infinity, a - p), Math.min(hi ?? Infinity, b + p)];
}
const jit = (i, k = 1) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1 - 0.5;

function Frame({ children, yl, yr, yTicks, yS, xLabel, tip }) {
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <defs>
          <filter id="glow" filterUnits="userSpaceOnUse" x="-20" y="-20" width="700" height="360"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {yTicks.map(v => (
          <g key={v}>
            <line x1={PL} x2={W - PR} y1={yS(v)} y2={yS(v)} stroke="#1e293b" strokeDasharray="3 4" />
            <text x={PL - 8} y={yS(v) + 4} textAnchor="end" className="fill-slate-400" fontSize="12">{v}</text>
          </g>
        ))}
        {yl && <text x={12} y={PT + (H - PT - PB) / 2} transform={`rotate(-90 12 ${PT + (H - PT - PB) / 2})`} textAnchor="middle" className="fill-slate-400" fontSize="12">{yl}</text>}
        {children}
        {xLabel && <text x={PL + (W - PL - PR) / 2} y={H - 6} textAnchor="middle" className="fill-slate-400" fontSize="12">{xLabel}</text>}
      </svg>
      {tip && <div className="absolute top-2 right-2 rounded-lg bg-slate-950/90 border border-cyan-400/40 px-3 py-1.5 text-sm text-cyan-200 font-mono pointer-events-none">{tip}</div>}
    </div>
  );
}

export function GroupsChart({ viz }) {
  const [mode, setMode] = useState('dots');
  const [tip, setTip] = useState(null);
  const all = viz.groups.flatMap(g => g.vals);
  if (mode === 'curves') return <div><Toggle mode={mode} setMode={setMode} opts={[['dots', 'Dots + means'], ['curves', 'Overlap curves']]} /><CurveChart viz={viz} /></div>;
  const [lo, hi] = range(all, viz.lo, viz.hi);
  const yS = v => PT + (H - PT - PB) * (1 - (v - lo) / (hi - lo));
  const k = viz.groups.length, cw = (W - PL - PR) / k;
  return (
    <div>
      <Toggle mode={mode} setMode={setMode} opts={[['dots', 'Dots + means'], ['curves', 'Overlap curves']]} />
      <Frame yTicks={ticks(lo, hi)} yS={yS} yl={viz.unit} tip={tip}>
        {viz.groups.map((g, gi) => {
          const cx = PL + cw * (gi + 0.5), m = S.mean(g.vals), s = S.sd(g.vals), col = PAL[gi % 4];
          return (
            <g key={gi}>
              {g.vals.map((v, i) => (
                <circle key={i} cx={cx + jit(i, gi) * cw * 0.55} cy={yS(v)} r={g.vals.length > 60 ? 2.6 : 4.2} fill={col} fillOpacity={g.vals.length > 60 ? 0.4 : 0.55} stroke={col} strokeOpacity={0.9}
                  onMouseEnter={() => setTip(`${g.name}: ${v}`)} onClick={() => setTip(`${g.name}: ${v}`)} onMouseLeave={() => setTip(null)} style={{ cursor: 'pointer' }} />
              ))}
              <line x1={cx - cw * 0.33} x2={cx + cw * 0.33} y1={yS(m)} y2={yS(m)} stroke="#f8fafc" strokeWidth={3.5} filter="url(#glow)" />
              <line x1={cx} x2={cx} y1={yS(Math.min(hi, m + s))} y2={yS(Math.max(lo, m - s))} stroke="#f8fafc" strokeWidth={1.6} strokeOpacity={0.7} />
              <line x1={cx - 8} x2={cx + 8} y1={yS(Math.min(hi, m + s))} y2={yS(Math.min(hi, m + s))} stroke="#f8fafc" strokeOpacity={0.7} />
              <line x1={cx - 8} x2={cx + 8} y1={yS(Math.max(lo, m - s))} y2={yS(Math.max(lo, m - s))} stroke="#f8fafc" strokeOpacity={0.7} />
              <text x={cx} y={H - PB + 24} textAnchor="middle" fontSize="14" fontWeight="700" fill={col}>{g.name}</text>
              <text x={cx + cw * 0.36} y={yS(m) + 4} fontSize="12" className="fill-slate-200 font-mono">M {S.f2(m, 1)}</text>
            </g>
          );
        })}
      </Frame>
      <Legend items={[['White bar', 'group mean'], ['Whiskers', '±1 SD (spread)'], ['Tap a dot', 'see its score']]} />
    </div>
  );
}
function CurveChart({ viz }) {
  const all = viz.groups.flatMap(g => g.vals);
  const st = viz.groups.map(g => ({ m: S.mean(g.vals), s: Math.max(0.5, S.sd(g.vals)), name: g.name }));
  const lo = Math.min(...st.map(q => q.m - 3 * q.s), Math.min(...all)), hi = Math.max(...st.map(q => q.m + 3 * q.s), Math.max(...all));
  const xS = v => PL + (W - PL - PR) * (v - lo) / (hi - lo);
  const maxD = Math.max(...st.map(q => S.normPdf(q.m, q.m, q.s)));
  const yS = d => PT + (H - PT - PB) * (1 - d / (maxD * 1.08));
  const pts = q => { const o = []; for (let i = 0; i <= 120; i++) { const v = lo + (hi - lo) * i / 120; o.push([xS(v), yS(S.normPdf(v, q.m, q.s))]); } return o; };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        {ticks(lo, hi, 6).map(v => <g key={v}><line x1={xS(v)} x2={xS(v)} y1={PT} y2={H - PB} stroke="#1e293b" strokeDasharray="3 4" /><text x={xS(v)} y={H - PB + 16} textAnchor="middle" fontSize="12" className="fill-slate-400">{v}</text></g>)}
        {st.map((q, i) => {
          const p = pts(q), col = PAL[i % 4];
          return (
            <g key={i}>
              <path d={`M${p[0][0]},${H - PB} ` + p.map(a => `L${a[0]},${a[1]}`).join(' ') + ` L${p[p.length - 1][0]},${H - PB} Z`} fill={col} fillOpacity={0.18} />
              <path d={'M' + p.map(a => a.join(',')).join(' L')} fill="none" stroke={col} strokeWidth={2.5} />
              <line x1={xS(q.m)} x2={xS(q.m)} y1={PT} y2={H - PB} stroke={col} strokeDasharray="5 4" strokeWidth={1.5} />
              <text x={xS(q.m)} y={PT + 14 + i * 16} textAnchor="middle" fontSize="13" fontWeight="700" fill={col}>{q.name}</text>
            </g>
          );
        })}
        <text x={PL + (W - PL - PR) / 2} y={H - 6} textAnchor="middle" fontSize="12" className="fill-slate-400">{viz.unit}</text>
      </svg>
      <Legend items={[['Shaded overlap', 'how much the groups blur together'], ['Dashed line', 'each group\'s mean']]} />
    </div>
  );
}
export function PairedChart({ viz, lowerBetter }) {
  const [tip, setTip] = useState(null);
  const [lo, hi] = range([...viz.pre, ...viz.post], viz.lo, viz.hi);
  const yS = v => PT + (H - PT - PB) * (1 - (v - lo) / (hi - lo));
  const x0 = PL + (W - PL - PR) * 0.28, x1 = PL + (W - PL - PR) * 0.72;
  const mPre = S.mean(viz.pre), mPost = S.mean(viz.post);
  return (
    <div>
      <Frame yTicks={ticks(lo, hi)} yS={yS} yl={viz.unit} tip={tip}>
        {viz.pre.map((a, i) => {
          const b = viz.post[i], good = lowerBetter ? b < a : b > a, same = a === b;
          const col = same ? '#94a3b8' : good ? '#34d399' : '#fb7185';
          return <g key={i} onMouseEnter={() => setTip(`Person ${i + 1}: ${a} → ${b}`)} onClick={() => setTip(`Person ${i + 1}: ${a} → ${b}`)} onMouseLeave={() => setTip(null)} style={{ cursor: 'pointer' }}>
            <line x1={x0} x2={x1} y1={yS(a) + jit(i) * 3} y2={yS(b) + jit(i, 2) * 3} stroke={col} strokeOpacity={0.55} strokeWidth={2} />
            <circle cx={x0} cy={yS(a) + jit(i) * 3} r={4} fill={col} /><circle cx={x1} cy={yS(b) + jit(i, 2) * 3} r={4} fill={col} />
          </g>;
        })}
        <line x1={x0} x2={x1} y1={yS(mPre)} y2={yS(mPost)} stroke="#f8fafc" strokeWidth={4} filter="url(#glow)" />
        <text x={x0 - 12} y={yS(mPre) + 4} textAnchor="end" fontSize="13" className="fill-slate-100 font-mono">M {S.f2(mPre, 1)}</text>
        <text x={x1 + 12} y={yS(mPost) + 4} fontSize="13" className="fill-slate-100 font-mono">M {S.f2(mPost, 1)}</text>
        <text x={x0} y={H - PB + 20} textAnchor="middle" fontSize="14" fontWeight="700" fill="#22d3ee">{viz.names[0]}</text>
        <text x={x1} y={H - PB + 20} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fbbf24">{viz.names[1]}</text>
      </Frame>
      <Legend items={[['Green line', 'this person improved'], ['Red line', 'this person got worse'], ['White line', 'the average change']]} />
    </div>
  );
}
export function OneChart({ viz }) {
  const [tip, setTip] = useState(null);
  const s = viz.sigma || S.sd(viz.vals);
  const lo = Math.min(viz.mu0 - 3.2 * s, ...viz.vals), hi = Math.max(viz.mu0 + 3.2 * s, ...viz.vals);
  const xS = v => PL + (W - PL - PR) * (v - lo) / (hi - lo);
  const peak = S.normPdf(viz.mu0, viz.mu0, s), yS = d => PT + (H - PT - PB - 70) * (1 - d / (peak * 1.05));
  const m = S.mean(viz.vals);
  const curve = []; for (let i = 0; i <= 120; i++) { const v = lo + (hi - lo) * i / 120; curve.push([xS(v), yS(S.normPdf(v, viz.mu0, s))]); }
  const base = H - PB - 70;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        <defs><filter id="glow1" filterUnits="userSpaceOnUse" x="-20" y="-20" width="700" height="360"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <path d={`M${curve[0][0]},${base} ` + curve.map(a => `L${a[0]},${a[1]}`).join(' ') + ` L${curve[curve.length - 1][0]},${base} Z`} fill="#6366f1" fillOpacity={0.16} />
        <path d={'M' + curve.map(a => a.join(',')).join(' L')} fill="none" stroke="#818cf8" strokeWidth={2} />
        <text x={xS(viz.mu0) + 6} y={PT + 12} fontSize="12" fill="#a5b4fc">{viz.sigma ? `Population: μ = ${viz.mu0}, σ = ${viz.sigma}` : `Population mean μ = ${viz.mu0}`}</text>
        <line x1={xS(viz.mu0)} x2={xS(viz.mu0)} y1={PT} y2={H - PB + 4} stroke="#fbbf24" strokeWidth={2} strokeDasharray="6 4" />
        <line x1={xS(m)} x2={xS(m)} y1={base - 10} y2={H - PB + 4} stroke="#22d3ee" strokeWidth={3.5} filter="url(#glow1)" />
        {viz.vals.map((v, i) => <circle key={i} cx={xS(v)} cy={base + 24 + jit(i) * 30} r={4.2} fill="#22d3ee" fillOpacity={0.6} stroke="#22d3ee"
          onMouseEnter={() => setTip(`${v}`)} onClick={() => setTip(`Score ${v}`)} onMouseLeave={() => setTip(null)} style={{ cursor: 'pointer' }} />)}
        {ticks(lo, hi, 6).map(v => <text key={v} x={xS(v)} y={H - PB + 20} textAnchor="middle" fontSize="12" className="fill-slate-400">{v}</text>)}
        <text x={PL + (W - PL - PR) / 2} y={H - 4} textAnchor="middle" fontSize="12" className="fill-slate-400">{viz.unit}</text>
      </svg>
      {tip && <div className="text-sm text-cyan-200 font-mono -mt-2 mb-1">{tip}</div>}
      <Legend items={[['Cyan dots', viz.name], ['Cyan line', `sample mean ${S.f2(m, 1)}`], ['Amber dashed', `the norm (${viz.mu0})`], ['Purple curve', 'the population']]} />
    </div>
  );
}
export function RMChart({ viz }) {
  const k = viz.conds.length, all = viz.rows.flat();
  const [lo, hi] = range(all, viz.lo, viz.hi);
  const yS = v => PT + (H - PT - PB) * (1 - (v - lo) / (hi - lo));
  const xs = viz.conds.map((_, j) => PL + (W - PL - PR) * (0.15 + 0.7 * j / (k - 1)));
  const ms = viz.conds.map((_, j) => S.mean(viz.rows.map(r => r[j])));
  return (
    <div>
      <Frame yTicks={ticks(lo, hi)} yS={yS} yl={viz.unit}>
        {viz.rows.map((r, i) => <polyline key={i} points={r.map((v, j) => `${xs[j]},${yS(v)}`).join(' ')} fill="none" stroke="#38bdf8" strokeOpacity={0.28} strokeWidth={1.6} />)}
        <polyline points={ms.map((v, j) => `${xs[j]},${yS(v)}`).join(' ')} fill="none" stroke="#f8fafc" strokeWidth={4} filter="url(#glow)" />
        {ms.map((v, j) => <g key={j}><circle cx={xs[j]} cy={yS(v)} r={6} fill="#fbbf24" /><text x={xs[j]} y={yS(v) - 12} textAnchor="middle" fontSize="13" className="fill-slate-100 font-mono">{S.f2(v, 1)}</text><text x={xs[j]} y={H - PB + 20} textAnchor="middle" fontSize="14" fontWeight="700" fill="#22d3ee">{viz.conds[j]}</text></g>)}
      </Frame>
      <Legend items={[['Faint lines', 'each person'], ['White line', 'the average across time']]} />
    </div>
  );
}
export function FactChart({ viz }) {
  const m = viz.cells.map(r => r.map(c => S.mean(c))), se = viz.cells.map(r => r.map(c => S.sd(c) / Math.sqrt(c.length)));
  const vals = m.flat().flatMap((v, i) => [v - 2 * se.flat()[i], v + 2 * se.flat()[i]]);
  const [lo, hi] = range(vals, viz.lo, viz.hi, 0.15);
  const yS = v => PT + (H - PT - PB) * (1 - (v - lo) / (hi - lo));
  const xs = [PL + (W - PL - PR) * 0.25, PL + (W - PL - PR) * 0.75];
  return (
    <div>
      <Frame yTicks={ticks(lo, hi)} yS={yS} yl={viz.unit}>
        {[0, 1].map(i => (
          <g key={i}>
            <polyline points={[0, 1].map(j => `${xs[j]},${yS(m[i][j])}`).join(' ')} fill="none" stroke={PAL[i]} strokeWidth={4} filter="url(#glow)" />
            {[0, 1].map(j => <g key={j}>
              <line x1={xs[j] + (i ? 6 : -6)} x2={xs[j] + (i ? 6 : -6)} y1={yS(m[i][j] + se[i][j])} y2={yS(m[i][j] - se[i][j])} stroke={PAL[i]} strokeWidth={2} />
              <circle cx={xs[j] + (i ? 6 : -6)} cy={yS(m[i][j])} r={6.5} fill={PAL[i]} />
              <text x={xs[j] + (i ? 16 : -16)} y={yS(m[i][j]) + 4} textAnchor={i ? 'start' : 'end'} fontSize="13" fill={PAL[i]} className="font-mono">{S.f2(m[i][j], 1)}</text>
            </g>)}
          </g>
        ))}
        {[0, 1].map(j => <text key={j} x={xs[j]} y={H - PB + 20} textAnchor="middle" fontSize="14" fontWeight="700" className="fill-slate-200">{viz.bNames[j]}</text>)}
      </Frame>
      <div className="flex flex-wrap gap-4 text-sm mt-1">
        {viz.aNames.map((a, i) => <span key={i} className="flex items-center gap-2"><span className="inline-block w-6 h-1.5 rounded" style={{ background: PAL[i] }} />{a}</span>)}
        <span className="text-slate-400">Parallel lines = no interaction · crossing or fanning lines = "it depends"</span>
      </div>
    </div>
  );
}
export function ScatterChart({ viz, showLine, mini }) {
  const [tip, setTip] = useState(null);
  const [line, setLine] = useState(!!showLine);
  const [xlo, xhi] = range(viz.x), [ylo, yhi] = range(viz.y);
  const xS = v => PL + (W - PL - PR) * (v - xlo) / (xhi - xlo), yS = v => PT + (H - PT - PB) * (1 - (v - ylo) / (yhi - ylo));
  const r = S.pearson(viz.x, viz.y);
  return (
    <div>
      {!mini && <button onClick={() => setLine(!line)} className="mb-2 text-sm px-3 py-1.5 rounded-full border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10">{line ? 'Hide' : 'Show'} trend line</button>}
      <Frame yTicks={ticks(ylo, yhi)} yS={yS} yl={viz.yl} xLabel={viz.xl} tip={tip}>
        {ticks(xlo, xhi, 6).map(v => <text key={v} x={xS(v)} y={H - PB + 16} textAnchor="middle" fontSize="12" className="fill-slate-400">{v}</text>)}
        {viz.x.map((v, i) => <circle key={i} cx={xS(v)} cy={yS(viz.y[i])} r={4.5} fill="#22d3ee" fillOpacity={0.55} stroke="#67e8f9"
          onMouseEnter={() => setTip(`${viz.xl}: ${v} · ${viz.yl}: ${viz.y[i]}`)} onClick={() => setTip(`${viz.xl}: ${v} · ${viz.yl}: ${viz.y[i]}`)} onMouseLeave={() => setTip(null)} style={{ cursor: 'pointer' }} />)}
        {(line || mini) && <line x1={xS(xlo)} x2={xS(xhi)} y1={yS(r.a + r.b * xlo)} y2={yS(r.a + r.b * xhi)} stroke="#fbbf24" strokeWidth={3} filter="url(#glow)" />}
      </Frame>
    </div>
  );
}
export function MScatter({ viz }) {
  return (
    <div className="grid md:grid-cols-2 gap-3">
      <ScatterChart mini viz={{ x: viz.x1, y: viz.y, xl: viz.l1, yl: viz.yl }} />
      <ScatterChart mini viz={{ x: viz.x2, y: viz.y, xl: viz.l2, yl: viz.yl }} />
      <p className="md:col-span-2 text-sm text-slate-400">Each panel shows one predictor alone. Multiple regression asks what each adds while holding the other steady, and that can differ from these simple pictures.</p>
    </div>
  );
}
export function ChiChart({ viz }) {
  const t = viz.table;
  return (
    <div className="space-y-4 py-2">
      {t.map((row, i) => {
        const n = row[0] + row[1], p = (100 * row[0]) / n;
        return (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1"><span className="font-semibold" style={{ color: PAL[i] }}>{viz.rows[i]}</span><span className="text-slate-400 font-mono">n = {n}</span></div>
            <div className="h-11 rounded-xl overflow-hidden flex bg-slate-800 border border-slate-700">
              <div className="h-full flex items-center pl-3 text-slate-950 font-bold transition-all duration-700" style={{ width: `${p}%`, background: PAL[i] }}>{Math.round(p)}%</div>
              <div className="h-full flex items-center justify-end pr-3 flex-1 text-slate-300 font-mono text-sm">{Math.round(100 - p)}%</div>
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>{viz.cols[0]}: {row[0]}</span><span>{viz.cols[1]}: {row[1]}</span></div>
          </div>
        );
      })}
    </div>
  );
}
function Toggle({ mode, setMode, opts }) {
  return (
    <div className="inline-flex mb-2 rounded-full border border-slate-700 bg-slate-900/70 p-1">
      {opts.map(([k, l]) => <button key={k} onClick={() => setMode(k)} className={`px-3 py-1.5 text-sm rounded-full transition ${mode === k ? 'bg-cyan-400 text-slate-950 font-semibold' : 'text-slate-300'}`}>{l}</button>)}
    </div>
  );
}
function Legend({ items }) {
  return <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400 mt-1">{items.map(([a, b]) => <span key={a}><span className="text-slate-200 font-medium">{a}</span> = {b}</span>)}</div>;
}
export function Evidence({ c }) {
  const v = c.R.viz;
  if (v.type === 'groups') return <GroupsChart viz={v} />;
  if (v.type === 'paired') return <PairedChart viz={v} lowerBetter={c.t.cfg.lowerBetter} />;
  if (v.type === 'one') return <OneChart viz={v} />;
  if (v.type === 'rm') return <RMChart viz={v} />;
  if (v.type === 'fact') return <FactChart viz={v} />;
  if (v.type === 'scatter') return <ScatterChart viz={v} />;
  if (v.type === 'mscatter') return <MScatter viz={v} />;
  if (v.type === 'chi') return <ChiChart viz={v} />;
  return null;
}
