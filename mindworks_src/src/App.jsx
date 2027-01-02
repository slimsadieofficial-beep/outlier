import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Flame, Trophy, Zap, ShieldAlert, Scale, ChevronRight, ArrowLeft, Volume2, VolumeX, Target, Lock, FileWarning, Activity, GitBranch, HelpCircle, Table2, Swords, Globe2, BarChart3, CheckCircle2, XCircle, Sparkles, PanelRightOpen, X, Award, Lightbulb, ClipboardList } from 'lucide-react';
import * as C from './cases.js';
import * as S from './stats.js';
import { Evidence } from './charts.jsx';
import { ResultsTable } from './results.jsx';

const KEY = 'mindworks_v1';
const fresh = () => ({ v: 1, xp: 0, streak: 0, best: 0, level: 1, maxLevel: 1, cases: 0, levelCases: {}, skills: {}, recent: [], played: {}, muted: false, intro: false, cur: null, log: [] });
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...fresh(), ...s }; } catch (e) { } return fresh(); }
function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }

let actx = null;
function ding(kind, muted) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'level' ? [523.25, 659.25, 783.99, 1046.5] : [880, 1318.5];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * (kind === 'level' ? 0.11 : 0.07);
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 0.4);
    });
  } catch (e) { }
}

const PH_ICON = { brief: FileWarning, evidence: BarChart3, design: Activity, eval: ClipboardList, tree: GitBranch, why: HelpCircle, results: Table2, boss: Swords, impact: Globe2 };
const PH_NAME = { brief: 'Dossier', evidence: 'Evidence', design: 'Design', eval: 'Eval type', tree: 'Test', why: 'Why', results: 'Results', boss: 'Boss', impact: 'Impact' };

function clearanceProgress(save, lv) {
  const ks = C.LEVEL_SKILLS(lv);
  return ks.reduce((a, k) => a + Math.min(3, (save.skills[k] || {}).b || 0) / 3, 0) / ks.length;
}

export default function App() {
  const [save, setSave] = useState(load);
  const [drawer, setDrawer] = useState(false);
  const [lvlUp, setLvlUp] = useState(null);
  const [pop, setPop] = useState(null);
  useEffect(() => store(save), [save]);
  useEffect(() => {
    if (!save.cur) setSave(s => ({ ...s, cur: { id: 'serenity', seed: Math.floor(Math.random() * 1e9), lv: 1, no: 1 } }));
  }, []);
  const c = useMemo(() => {
    if (!save.cur) return null;
    const t = C.caseById(save.cur.id);
    return t ? C.makeCase(t, save.cur.seed, save.cur.lv) : null;
  }, [save.cur && save.cur.id, save.cur && save.cur.seed, save.cur && save.cur.lv]);

  const bump = (k, ok, s) => {
    const sk = { ...(s.skills[k] || { b: 0, seen: 0, right: 0, wrong: 0, last: 0 }) };
    sk.b = ok ? Math.min(5, sk.b + 1) : Math.max(0, sk.b - 1); sk.seen++; ok ? sk.right++ : sk.wrong++; sk.last = s.cases;
    return { ...s, skills: { ...s.skills, [k]: sk } };
  };
  const pending = useRef({});
  const award = (ok, xp, skill) => {
    if (skill) pending.current[skill] = (pending.current[skill] ?? true) && ok;
    setSave(s0 => {
      let s = { ...s0 };
      if (ok) { const mult = 1 + Math.min(1, s.streak * 0.1); const g = Math.round(xp * mult); s.xp += g; s.streak += 1; s.best = Math.max(s.best, s.streak); setPop({ t: `+${g} XP${s.streak >= 3 ? `  ·  ${s.streak} streak` : ''}`, k: Date.now() }); }
      else s.streak = 0;
      return s;
    });
    if (ok) ding('ok', save.muted);
  };
  const finishCase = (score) => {
    const pend = pending.current; pending.current = {};
    setSave(s1 => {
      let s0 = s1;
      Object.keys(pend).forEach(k => { s0 = bump(k, pend[k], s0); });
      const s = { ...s0, cases: s0.cases + 1, levelCases: { ...s0.levelCases, [s0.cur.lv]: (s0.levelCases[s0.cur.lv] || 0) + 1 }, played: { ...s0.played, [s0.cur.id]: (s0.played[s0.cur.id] || 0) + 1 }, recent: [...s0.recent, s0.cur.id].slice(-6), log: [...s0.log, { id: s0.cur.id, score, t: Date.now() }].slice(-200) };
      const L = s.maxLevel;
      if (L < 5 && s.cur.lv === L && clearanceProgress(s, L) >= 0.7 && (s.levelCases[L] || 0) >= 4) {
        s.maxLevel = L + 1; s.level = L + 1; setTimeout(() => { setLvlUp(L + 1); ding('level', s.muted); }, 900);
      }
      return s;
    });
  };
  const nextCase = () => {
    setSave(s => {
      const r = S.rng(Math.floor(Math.random() * 1e9));
      const t = C.pickNext(s, s.level, r);
      pending.current = {};
      return { ...s, cur: { id: t.id, seed: Math.floor(Math.random() * 1e9), lv: s.level, no: s.cases + 1 } };
    });
  };
  useEffect(() => { if (pop) { const id = setTimeout(() => setPop(null), 1400); return () => clearTimeout(id); } }, [pop]);

  if (!c) return <div className="min-h-screen bg-[#05070b] text-slate-300 grid place-items-center">Loading dossier…</div>;
  const rank = C.RANKS[save.maxLevel];
  return (
    <div className="min-h-screen bg-[#05070b] text-slate-100 mw-bg">
      <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-[#05070b]/85 backdrop-blur">
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-3">
          <a href="./index.html" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-cyan-200 px-2 py-2 rounded-lg" title="Back to Outlier"><ArrowLeft className="w-4 h-4" />Outlier</a>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 grid place-items-center shadow-[0_0_24px_rgba(34,211,238,.45)]"><Brain className="w-5 h-5 text-slate-950" /></div>
            <div className="min-w-0">
              <div className="font-black tracking-[0.18em] text-[15px] text-cyan-100">MINDWORKS</div>
              <div className="text-[11px] tracking-widest text-slate-400 uppercase truncate">Behavioral Forensics &amp; Evaluation</div>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border border-amber-400/30 text-amber-200"><Flame className="w-4 h-4" />{save.streak}</span>
            <span className="hidden sm:flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border border-cyan-400/30 text-cyan-200"><Zap className="w-4 h-4" />{save.xp} XP</span>
            <button onClick={() => setSave(s => ({ ...s, muted: !s.muted }))} className="p-2 rounded-lg text-slate-400 hover:text-cyan-200" title="Sound">{save.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}</button>
            <button onClick={() => setDrawer(true)} className="lg:hidden p-2 rounded-lg text-slate-300 border border-slate-700" title="Skills"><PanelRightOpen className="w-5 h-5" /></button>
          </div>
        </div>
      </header>
      <div className="max-w-[1400px] mx-auto px-4 py-5 flex gap-5">
        <main className="flex-1 min-w-0">
          <CaseRunner key={save.cur.id + save.cur.seed} c={c} save={save} award={award} finishCase={finishCase} nextCase={nextCase} />
        </main>
        <aside className="hidden lg:block w-[320px] shrink-0"><Sidebar save={save} setSave={setSave} /></aside>
      </div>
      {drawer && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} /><div className="absolute right-0 top-0 bottom-0 w-[340px] max-w-[90vw] bg-[#070a10] border-l border-cyan-400/20 p-4 overflow-y-auto"><button onClick={() => setDrawer(false)} className="mb-3 p-2 text-slate-400"><X className="w-5 h-5" /></button><Sidebar save={save} setSave={setSave} /></div></div>}
      {pop && <div key={pop.k} className="fixed top-20 left-1/2 -translate-x-1/2 z-50 mw-pop px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-bold shadow-[0_0_30px_rgba(34,211,238,.6)]">{pop.t}</div>}
      {!save.intro && <Intro onGo={() => setSave(s => ({ ...s, intro: true }))} />}
      {lvlUp && <LevelUp lv={lvlUp} onClose={() => setLvlUp(null)} />}
    </div>
  );
}

function Intro({ onGo }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#030508]/95 grid place-items-center p-6">
      <div className="max-w-xl w-full mw-fade">
        <div className="text-xs tracking-[0.4em] text-cyan-300/70 mb-3">MINDWORKS // BEHAVIORAL INTELLIGENCE COMMAND</div>
        <h1 className="text-4xl font-black text-white mb-4 leading-tight">Every study is a claim.<br /><span className="text-cyan-300">Your job is to test it.</span></h1>
        <Line who="kask" text="You're the new analyst. Clinics, startups and city halls send us their data and swear it proves something. You tell me if it does. Don't make me look stupid." />
        <button onClick={onGo} className="mt-6 w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-400 text-slate-950 font-black text-lg tracking-wide hover:brightness-110 flex items-center justify-center gap-2">Open Case File 001 <ChevronRight className="w-5 h-5" /></button>
      </div>
    </div>
  );
}
function LevelUp({ lv, onClose }) {
  const r = C.RANKS[lv];
  return (
    <div className="fixed inset-0 z-50 bg-[#030508]/90 grid place-items-center p-6" onClick={onClose}>
      <div className="max-w-md w-full text-center mw-fade rounded-3xl border p-8 bg-slate-950/90" style={{ borderColor: r.color, boxShadow: `0 0 60px ${r.color}55` }}>
        <Award className="w-16 h-16 mx-auto mb-3" style={{ color: r.color }} />
        <div className="text-xs tracking-[0.35em] mb-2" style={{ color: r.color }}>{r.clr} GRANTED</div>
        <div className="text-3xl font-black mb-2">{r.name}</div>
        <div className="text-slate-300 mb-5">New dossiers: {C.UNLOCKS[lv]}</div>
        <Line who="kask" text={lv === 5 ? 'Chief Behavioral Scientist. Top floor. From here, nobody checks your work but you.' : 'Congratulations. Your clearance went up, which means your mistakes just got more expensive.'} />
        <button className="mt-5 px-6 py-3 rounded-xl bg-white text-slate-950 font-bold">Continue</button>
      </div>
    </div>
  );
}

function Line({ who, text, mood }) {
  const k = who === 'kask';
  return (
    <div className={`flex gap-3 items-start rounded-2xl p-3.5 border ${k ? 'border-amber-400/25 bg-amber-400/[0.06]' : 'border-cyan-400/25 bg-cyan-400/[0.05]'}`}>
      <div className={`w-11 h-11 rounded-full shrink-0 grid place-items-center ${k ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/50' : 'bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/50'}`}>{k ? <ShieldAlert className="w-5 h-5" /> : <Scale className="w-5 h-5" />}</div>
      <div className="min-w-0">
        <div className={`text-[11px] tracking-[0.2em] font-bold ${k ? 'text-amber-300' : 'text-cyan-300'}`}>{k ? 'DIRECTOR NADIA KASK' : 'DR. OREN TULL · ETHICS BOARD'}</div>
        <div className="text-slate-100 leading-relaxed">{text}</div>
      </div>
    </div>
  );
}

function Card({ children, className = '', glow }) {
  return <div className={`rounded-3xl border border-slate-700/70 bg-slate-900/55 backdrop-blur p-5 md:p-6 ${glow ? 'shadow-[0_0_40px_rgba(34,211,238,.08)]' : ''} ${className}`}>{children}</div>;
}
function Btn({ children, onClick, disabled, tone = 'cyan' }) {
  const tones = { cyan: 'from-cyan-400 to-indigo-400', amber: 'from-amber-300 to-orange-400', rose: 'from-rose-400 to-fuchsia-500' };
  return <button disabled={disabled} onClick={onClick} className={`mt-5 w-full md:w-auto md:min-w-[260px] px-6 py-4 rounded-2xl bg-gradient-to-r ${tones[tone]} text-slate-950 font-black tracking-wide text-[17px] flex items-center justify-center gap-2 transition hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed`}>{children}<ChevronRight className="w-5 h-5" /></button>;
}
function Opt({ children, state, onClick, sub }) {
  const st = { idle: 'border-slate-700 bg-slate-900/60 hover:border-cyan-400/60 hover:bg-slate-800/70', ok: 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_22px_rgba(52,211,153,.25)]', bad: 'border-rose-400 bg-rose-500/15', dim: 'border-slate-800 bg-slate-900/30 opacity-50', reveal: 'border-emerald-400/70 bg-emerald-500/5 border-dashed' }[state || 'idle'];
  return (
    <button onClick={onClick} disabled={state && state !== 'idle'} className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 transition ${st} flex gap-3 items-start`}>
      <span className="mt-0.5">{state === 'ok' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : state === 'bad' ? <XCircle className="w-5 h-5 text-rose-400" /> : state === 'reveal' ? <CheckCircle2 className="w-5 h-5 text-emerald-400/70" /> : <span className="block w-5 h-5 rounded-full border-2 border-slate-600" />}</span>
      <span className="min-w-0"><span className="block text-[16px] text-slate-100 leading-snug">{children}</span>{sub && <span className="block text-sm text-slate-400 mt-0.5">{sub}</span>}</span>
    </button>
  );
}
function Feedback({ ok, children }) {
  return <div className={`mt-4 rounded-2xl p-4 border mw-fade ${ok ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100' : 'border-rose-400/40 bg-rose-500/10 text-rose-100'}`}><div className="font-bold mb-1">{ok ? 'Correct.' : 'Trap sprung.'}</div><div className="text-slate-100/90 leading-relaxed">{children}</div></div>;
}

function CaseRunner({ c, save, award, finishCase, nextCase }) {
  const t = c.t;
  const phases = ['brief', 'evidence', 'design', ...(t.eval ? ['eval'] : []), 'tree', 'why', 'results', 'boss', 'impact'];
  const [ph, setPh] = useState('brief');
  const [gut, setGut] = useState(null);
  const [dPick, setDPick] = useState(null);
  const [ePick, setEPick] = useState(null);
  const [step, setStep] = useState(0);
  const [tPick, setTPick] = useState(null);
  const [treeBad, setTreeBad] = useState(false);
  const [trail, setTrail] = useState([]);
  const [wPick, setWPick] = useState(null);
  const [apa, setApa] = useState(true);
  const [bi, setBi] = useState(0);
  const [bPicks, setBPicks] = useState([]);
  const topRef = useRef(null);
  const go = p => { setPh(p); setTimeout(() => topRef.current && topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); };
  const next = () => go(phases[phases.indexOf(ph) + 1]);
  const path = C.PATHS[t.test];
  const L = c.lv;

  const bossScore = bPicks.filter((p, i) => c.boss[i].opts[p] && c.boss[i].opts[p].ok).length;
  const impactKey = () => {
    const vOk = c.boss[0].opts[bPicks[0]]?.ok;
    const ai = c.boss.findIndex(q => q.skill === 'audit');
    if (ai >= 0 && !c.boss[ai].opts[bPicks[ai]]?.ok) return t.id === 'hiretest' ? 'missed' : 'falseAlarm';
    if (vOk) return c.R.sig ? 'sigGood' : 'nullGood';
    return c.R.sig ? 'missed' : 'falseAlarm';
  };

  return (
    <div ref={topRef} className="space-y-4 scroll-mt-24">
      {/* case header */}
      <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-4 md:p-5 overflow-hidden relative">
        <div className="absolute inset-0 mw-scan pointer-events-none" />
        <div className="flex flex-wrap items-center gap-2 text-[11px] tracking-[0.25em] font-bold">
          <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30">CLASSIFIED</span>
          <span className="px-2 py-1 rounded border" style={{ color: C.RANKS[t.lv].color, borderColor: C.RANKS[t.lv].color + '66' }}>{C.RANKS[t.lv].clr}</span>
          <span className="text-slate-400">CASE {String(save.cur.no || save.cases + 1).padStart(3, '0')} · {t.code}</span>
          <span className="ml-auto text-amber-300 flex items-center gap-1"><FileWarning className="w-3.5 h-3.5" />{t.threat}</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black mt-2 text-white">{t.title}</h2>
        <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
          {phases.map((p, i) => {
            const I = PH_ICON[p], idx = phases.indexOf(ph), done = i < idx, on = i === idx;
            return <div key={p} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${on ? 'bg-cyan-400 text-slate-950' : done ? 'bg-cyan-400/15 text-cyan-200' : 'bg-slate-800/70 text-slate-500'}`}><I className="w-3.5 h-3.5" />{PH_NAME[p]}</div>;
          })}
        </div>
      </div>

      <div key={ph} className="mw-fade space-y-4">
        {ph === 'brief' && <Card glow>
          <p className="text-lg italic text-amber-100/90 mb-3">{t.hook}</p>
          <p className="text-[17px] leading-relaxed text-slate-100">{t.brief(c.R.n)}</p>
          <div className="grid md:grid-cols-3 gap-3 mt-4">
            {[['Research question', t.rq], ['Independent variable', t.iv], ['Dependent variable', t.dv]].map(([a, b]) => (
              <div key={a} className="rounded-2xl border border-slate-700 bg-slate-950/50 p-3"><div className="text-[11px] tracking-[0.2em] text-cyan-300/80 font-bold mb-1">{a.toUpperCase()}</div><div className="text-slate-100">{b}</div></div>
            ))}
          </div>
          <div className="space-y-2 mt-4"><Line who="kask" text={t.kask} /><Line who="tull" text={t.tull} /></div>
          <Btn onClick={next}>Open the evidence</Btn>
        </Card>}

        {ph === 'evidence' && <Card>
          <div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold mb-2">EXHIBIT A · RAW DATA</div>
          <Evidence c={c} />
          <div className="mt-5 rounded-2xl border border-indigo-400/30 bg-indigo-500/[0.07] p-4">
            <div className="flex items-center gap-2 font-bold text-indigo-200 mb-1"><Lightbulb className="w-5 h-5" />Gut check (no penalty)</div>
            <div className="text-slate-200 mb-3">Just from the picture: do you think there's a real effect here, not just chance?</div>
            <div className="flex gap-2">{[['yes', 'Yes, looks real'], ['no', 'No, looks like noise']].map(([k, l]) => <button key={k} onClick={() => setGut(k)} className={`flex-1 py-3 rounded-xl border-2 font-semibold transition ${gut === k ? 'border-indigo-300 bg-indigo-400/20 text-white' : 'border-slate-700 text-slate-300 hover:border-indigo-400/60'}`}>{l}</button>)}</div>
          </div>
          <Btn disabled={!gut} onClick={next}>Predict the design</Btn>
        </Card>}

        {ph === 'design' && <Card>
          <div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold mb-1">STEP 1 · PREDICT THE DESIGN</div>
          <div className="text-xl font-bold mb-4">Before any test: what kind of study is this?</div>
          <div className="grid gap-2.5">{c.designOpts.map(k => <Opt key={k} sub={DESIGN_SUB(k, dPick, t.design)} state={!dPick ? null : k === dPick ? (k === t.design ? 'ok' : 'bad') : k === t.design ? 'reveal' : 'dim'} onClick={() => { setDPick(k); award(k === t.design, 15, 'design'); }}>{C.DESIGNS[k].name}</Opt>)}</div>
          {dPick && <Feedback ok={dPick === t.design}>{dPick === t.design ? `${C.DESIGNS[t.design].name}: ${C.DESIGNS[t.design].hint.toLowerCase()}.${t.designCue ? ' ' + t.designCue : ''}` : C.designFeedback(dPick, t.design, t)}</Feedback>}
          {dPick && <Btn onClick={next}>{t.eval ? 'Name the evaluation' : 'Build the decision tree'}</Btn>}
        </Card>}

        {ph === 'eval' && <Card>
          <div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold mb-1">STEP 1B · PROGRAM EVALUATION</div>
          <div className="text-xl font-bold mb-4">What kind of evaluation is MINDWORKS running here?</div>
          <div className="grid gap-2.5">{c.evalOpts.map(k => <Opt key={k} sub={ePick ? C.EVAL[k].hint : null} state={!ePick ? null : k === ePick ? (k === t.eval ? 'ok' : 'bad') : k === t.eval ? 'reveal' : 'dim'} onClick={() => { setEPick(k); award(k === t.eval, 15, 'evaltype'); }}>{C.EVAL[k].name}</Opt>)}</div>
          {ePick && <Feedback ok={ePick === t.eval}>{C.EVAL[t.eval].name}: {C.EVAL[t.eval].hint}{ePick !== t.eval ? ` (${C.EVAL[ePick].name} would be: ${C.EVAL[ePick].hint.toLowerCase()})` : ''}</Feedback>}
          {ePick && <Btn onClick={next}>Build the decision tree</Btn>}
        </Card>}

        {ph === 'tree' && <Card>
          <div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold mb-1">STEP 2 · DECISION TREE</div>
          {trail.length > 0 && <div className="flex flex-wrap gap-2 mb-4">{trail.map((x, i) => <span key={i} className={`text-sm px-3 py-1.5 rounded-full border ${x.ok ? 'border-emerald-400/40 text-emerald-200 bg-emerald-500/10' : 'border-amber-400/40 text-amber-200 bg-amber-500/10'}`}>{C.TREE[x.s].opts[x.a]}</span>)}</div>}
          {step < path.length ? (() => {
            const [s, ans] = path[step], node = C.TREE[s];
            return <div>
              <div className="text-xl font-bold mb-4">{node.q}</div>
              <div className="grid gap-2.5">{Object.entries(node.opts).map(([k, l]) => <Opt key={k} state={!tPick ? null : k === tPick ? (k === ans ? 'ok' : 'bad') : k === ans ? 'reveal' : 'dim'} onClick={() => { setTPick(k); const ok = k === ans; if (!ok) setTreeBad(true); award(ok, 8, null); }}>{l}</Opt>)}</div>
              {tPick && tPick !== ans && <Feedback ok={false}>{C.treeFeedback(s, tPick, ans)}</Feedback>}
              {tPick && <Btn onClick={() => { setTrail(tr => [...tr, { s, a: ans, ok: tPick === ans }]); setTPick(null); const last = step + 1 >= path.length; setStep(step + 1); if (last) award(!treeBad && tPick === ans, 20, t.test); }}>{tPick === ans ? 'Next branch' : 'Take the right branch'}</Btn>}
            </div>;
          })() : <div className="text-center py-4 mw-fade">
            <div className="text-sm tracking-[0.25em] text-cyan-300/80 font-bold">TEST SELECTED</div>
            <div className="text-3xl font-black mt-2 text-white">{C.TEST_NAME[t.test]}</div>
            <div className="text-slate-400 mt-2">{treeBad ? 'You got there with a correction. This test type will come back sooner.' : 'Clean path. No wrong turns.'}</div>
            <Btn onClick={next}>Justify it</Btn>
          </div>}
        </Card>}

        {ph === 'why' && <Card>
          <div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold mb-1">STEP 3 · WHY THIS TEST</div>
          <div className="text-xl font-bold mb-4">Tull: "Defend it. Why is the {C.TEST_NAME[t.test].toLowerCase()} the right call here?"</div>
          <div className="grid gap-2.5">{c.whyOpts.map((o, i) => <Opt key={i} state={wPick === null ? null : i === wPick ? (o.ok ? 'ok' : 'bad') : o.ok ? 'reveal' : 'dim'} onClick={() => { setWPick(i); award(o.ok, 12, t.test); }}>{o.t}</Opt>)}</div>
          {wPick !== null && <Feedback ok={c.whyOpts[wPick].ok}>{c.whyOpts[wPick].ok ? 'That\'s the reasoning that survives peer review.' : 'That reasoning doesn\'t hold. '}{!c.whyOpts[wPick].ok && <span>The real reason: {C.WHY[t.test].ok.toLowerCase()}.</span>}</Feedback>}
          {wPick !== null && <Btn onClick={next}>Run the analysis</Btn>}
        </Card>}

        {ph === 'results' && <>
          <Card>
            <div className="flex items-center justify-between mb-3"><div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold">OUTPUT · {C.TEST_NAME[t.test].toUpperCase()}</div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${c.R.sig ? 'bg-emerald-400/15 text-emerald-300' : 'bg-slate-700/50 text-slate-300'}`}>{c.R.sig ? 'p < .05' : 'p ≥ .05'}</span></div>
            <ResultsTable c={c} />
            <div className={`mt-4 text-sm rounded-xl px-3 py-2 ${(gut === 'yes') === !!c.R.sig ? 'bg-emerald-500/10 text-emerald-200' : 'bg-slate-800 text-slate-300'}`}>Your gut said <b>{gut === 'yes' ? 'real' : 'noise'}</b>. The test says <b>{c.R.sig ? 'statistically significant' : 'not significant'}</b>.{(gut === 'yes') === !!c.R.sig ? ' Good instincts.' : ' Pictures can fool you, which is why we run the test.'}</div>
          </Card>
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <div className="text-[11px] tracking-[0.25em] text-cyan-300/80 font-bold mr-auto">TRANSLATOR</div>
              <div className="inline-flex rounded-full border border-slate-700 bg-slate-950 p-1">
                <button onClick={() => setApa(true)} className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition ${apa ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'}`}>Academic APA</button>
                <button onClick={() => setApa(false)} className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition ${!apa ? 'bg-amber-300 text-slate-950' : 'text-slate-300'}`}>Plain English</button>
              </div>
            </div>
            <div key={apa ? 'a' : 'p'} className={`mw-fade rounded-2xl p-4 text-[17px] leading-relaxed ${apa ? 'bg-slate-950/70 border border-cyan-400/20 font-serif text-slate-100' : 'bg-amber-400/[0.07] border border-amber-300/30 text-amber-50'}`}>{apa ? c.R.apaFull : c.R.plain}</div>
          </Card>
          <Line who="kask" text={c.R.sig ? 'Something lit up. Before I call anyone, interpret it. Carefully.' : 'Nothing lit up. Tell me what that does and doesn\'t mean before I say a word to anyone.'} />
          <Btn tone="rose" onClick={next}>Enter the boss battle</Btn>
        </>}

        {ph === 'boss' && (() => {
          const q = c.boss[bi], pk = bPicks[bi];
          return <Card>
            <div className="flex items-center gap-2 mb-3">
              <Swords className="w-5 h-5 text-rose-300" /><div className="text-[11px] tracking-[0.25em] text-rose-300 font-bold">INTERPRETATION BOSS · {bi + 1} / {c.boss.length}</div>
              <div className="ml-auto flex gap-1">{c.boss.map((_, i) => <span key={i} className={`w-8 h-2 rounded-full ${i < bi || (i === bi && pk !== undefined) ? (c.boss[i].opts[bPicks[i]]?.ok ? 'bg-emerald-400' : 'bg-rose-400') : i === bi ? 'bg-cyan-400/70' : 'bg-slate-700'}`} />)}</div>
            </div>
            <details className="mb-3 text-sm text-slate-400"><summary className="cursor-pointer select-none">Show the key numbers</summary><div className="mt-2 font-mono text-slate-200">{c.R.apa}</div></details>
            <div className="text-xl font-bold mb-4 leading-snug">{q.q}</div>
            <div className="grid gap-2.5">{q.opts.map((o, i) => <Opt key={i} state={pk === undefined ? null : i === pk ? (o.ok ? 'ok' : 'bad') : o.ok ? 'reveal' : 'dim'} onClick={() => { const nb = [...bPicks]; nb[bi] = i; setBPicks(nb); award(o.ok, 25, q.skill); }}>{o.t}</Opt>)}</div>
            {pk !== undefined && <Feedback ok={q.opts[pk].ok}>{q.opts[pk].ok ? q.opts[pk].why : <>{q.opts[pk].why} <span className="block mt-1 text-emerald-200">Rule: {q.opts.find(o => o.ok).why}</span></>}</Feedback>}
            {pk !== undefined && <Btn tone={bi + 1 < c.boss.length ? 'rose' : 'amber'} onClick={() => { if (bi + 1 < c.boss.length) setBi(bi + 1); else { finishCase(bossScore); next(); } }}>{bi + 1 < c.boss.length ? 'Next question' : 'See the real-world impact'}</Btn>}
          </Card>;
        })()}

        {ph === 'impact' && (() => {
          const k = impactKey(), good = k === 'sigGood' || k === 'nullGood';
          return <>
            <div className={`rounded-3xl p-6 border-2 ${good ? 'border-emerald-400/50 bg-emerald-500/[0.07]' : 'border-rose-400/50 bg-rose-500/[0.07]'}`}>
              <div className={`text-[11px] tracking-[0.3em] font-bold mb-2 ${good ? 'text-emerald-300' : 'text-rose-300'}`}>REAL-WORLD IMPACT · {good ? 'CALL HELD UP' : k === 'missed' ? 'REAL EFFECT MISSED (TYPE II-STYLE)' : 'FALSE ALARM (TYPE I-STYLE)'}</div>
              <div className="text-xl md:text-2xl font-bold leading-snug text-white">{t.impact[k]}</div>
            </div>
            <Line who="kask" text={bossScore === 3 ? 'Clean. That\'s a report I can take upstairs without sweating.' : bossScore === 2 ? 'Usable. Tull\'s going to bleed red ink on one part, but usable.' : 'We just put our name on something shaky. It doesn\'t happen twice.'} />
            {bossScore < 3 && <Line who="tull" text={`Review what tripped you: ${c.boss.filter((q, i) => !q.opts[bPicks[i]]?.ok).map(q => C.SKILLS[q.skill]?.name || q.skill).join(', ')}. Those will come back in later dossiers until they stick.`} />}
            <Card>
              <div className="flex flex-wrap gap-3">
                <Stat icon={Trophy} label="Boss score" val={`${bossScore}/3`} />
                <Stat icon={Zap} label="Total XP" val={save.xp} />
                <Stat icon={Flame} label="Streak" val={save.streak} />
                <Stat icon={Target} label="Test" val={C.TEST_NAME[t.test]} />
              </div>
              <Btn onClick={nextCase}>Next dossier</Btn>
            </Card>
          </>;
        })()}
      </div>
    </div>
  );
}
const DESIGN_SUB = (k, pick, ok) => (pick ? C.DESIGNS[k].hint : null);
function Stat({ icon: I, label, val }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 min-w-[150px]"><I className="w-5 h-5 text-cyan-300" /><div><div className="text-[11px] tracking-widest text-slate-400 uppercase">{label}</div><div className="font-bold text-white">{val}</div></div></div>;
}

function Sidebar({ save, setSave }) {
  const L = save.maxLevel, rank = C.RANKS[L], prog = clearanceProgress(save, L), lc = save.levelCases[L] || 0;
  const unlocked = Object.keys(C.SKILLS).filter(k => C.SKILLS[k].lv <= L);
  const weak = unlocked.map(k => ({ k, b: (save.skills[k] || {}).b || 0, seen: (save.skills[k] || {}).seen || 0, wr: (save.skills[k] || {}).wrong || 0 })).filter(x => x.seen > 0 && x.wr > 0 && x.b < 3).sort((a, b) => a.b - b.b).slice(0, 3).map(x => x.k);
  const mastered = unlocked.filter(k => ((save.skills[k] || {}).b || 0) >= 4).length;
  return (
    <div className="space-y-4 lg:sticky lg:top-20">
      <div className="rounded-3xl border p-5 bg-slate-900/60" style={{ borderColor: rank.color + '55', boxShadow: `0 0 40px ${rank.color}14` }}>
        <div className="text-[11px] tracking-[0.3em] font-bold" style={{ color: rank.color }}>{rank.clr}</div>
        <div className="text-xl font-black mt-1">{rank.name}</div>
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          {[[Zap, save.xp, 'XP'], [Flame, save.streak, 'Streak'], [Trophy, save.best, 'Best']].map(([I, v, l]) => <div key={l} className="rounded-xl bg-slate-950/60 border border-slate-800 py-2"><I className="w-4 h-4 mx-auto text-cyan-300" /><div className="font-bold">{v}</div><div className="text-[10px] tracking-widest text-slate-500 uppercase">{l}</div></div>)}
        </div>
        {L < 5 ? <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5"><span>Next clearance</span><span>{Math.round(prog * 100)}% · {Math.min(lc, 4)}/4 cases</span></div>
          <div className="h-3 rounded-full bg-slate-800 overflow-hidden"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, (prog / 0.7) * 100)}%`, background: `linear-gradient(90deg, ${rank.color}, ${C.RANKS[L + 1].color})` }} /></div>
          <div className="text-xs text-slate-500 mt-1.5">Unlocks {C.RANKS[L + 1].name}: {C.UNLOCKS[L + 1].toLowerCase()}</div>
        </div> : <div className="mt-4 text-sm text-purple-200 flex items-center gap-2"><Sparkles className="w-4 h-4" />Top clearance. Keep every skill green.</div>}
        {L > 1 && <div className="mt-4">
          <div className="text-xs text-slate-400 mb-1.5">Next dossier clearance</div>
          <div className="flex gap-1.5">{[...Array(L)].map((_, i) => <button key={i} onClick={() => setSave(s => ({ ...s, level: i + 1 }))} className={`flex-1 py-2 rounded-lg text-sm font-bold border transition ${save.level === i + 1 ? 'text-slate-950' : 'text-slate-300 border-slate-700'}`} style={save.level === i + 1 ? { background: C.RANKS[i + 1].color, borderColor: C.RANKS[i + 1].color } : {}}>{i + 1}</button>)}</div>
        </div>}
      </div>
      <div className="rounded-3xl border border-slate-700/70 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 mb-1"><Target className="w-4 h-4 text-cyan-300" /><div className="font-bold">Skill Mastery</div><span className="ml-auto text-xs text-slate-400">{mastered}/{unlocked.length} mastered</span></div>
        <div className="text-xs text-slate-500 mb-3">Updates after each case. Dossiers lean toward 🎯 weak spots until they're green.</div>
        <div className="space-y-2.5">
          {Object.keys(C.SKILLS).map(k => {
            const sk = save.skills[k] || {}, b = sk.b || 0, lock = C.SKILLS[k].lv > L;
            const col = b >= 4 ? '#34d399' : b >= 1 ? '#fbbf24' : sk.seen ? '#fb7185' : '#475569';
            return <div key={k} className={lock ? 'opacity-35' : ''}>
              <div className="flex items-center gap-1.5 text-sm">
                {lock ? <Lock className="w-3.5 h-3.5 text-slate-500" /> : weak.includes(k) ? <Target className="w-3.5 h-3.5 text-rose-300" /> : b >= 4 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <span className="w-3.5" />}
                <span className="text-slate-200">{C.SKILLS[k].name}</span>
                <span className="ml-auto text-[11px] text-slate-500">{lock ? `C${C.SKILLS[k].lv}` : sk.seen ? `${sk.right}/${sk.seen}` : 'new'}</span>
              </div>
              {!lock && <div className="flex gap-1 mt-1">{[0, 1, 2, 3, 4].map(i => <span key={i} className="h-1.5 flex-1 rounded-full transition-all duration-500" style={{ background: i < b ? col : '#1e293b' }} />)}</div>}
            </div>;
          })}
        </div>
      </div>
    </div>
  );
}
