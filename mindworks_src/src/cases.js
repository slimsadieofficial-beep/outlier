// MINDWORKS case files, decision tree, boss questions and story lines.
import * as B from './build.js';
import * as S from './stats.js';
const { f2, noZero, fp } = S;

export const RANKS = [
  null,
  { name: 'Junior Research Analyst', clr: 'CLEARANCE 1', color: '#34d399' },
  { name: 'Research Analyst', clr: 'CLEARANCE 2', color: '#38bdf8' },
  { name: 'Lead Methodologist', clr: 'CLEARANCE 3', color: '#fbbf24' },
  { name: 'Principal Investigator', clr: 'CLEARANCE 4', color: '#fb7185' },
  { name: 'Chief Behavioral Scientist', clr: 'CLEARANCE 5', color: '#c084fc' }
];
export const UNLOCKS = [null, 'Two-group trials, before/after studies, norm checks', 'z-tests, ANOVA, correlation, chi-square', 'Repeated measures, factorial designs, regression, assumption checks', 'Multiple regression, program evaluation, power', 'Integrity audits: p-hacking, restricted range, multi-site evaluations, confounds'];

export const SKILLS = {
  tind: { name: 'Independent t-test', lv: 1 }, tpair: { name: 'Paired t-test', lv: 1 }, t1: { name: 'One-sample t-test', lv: 1 },
  design: { name: 'Research design', lv: 1 }, effect: { name: 'Effect size vs. significance', lv: 1 },
  z1: { name: 'One-sample z-test', lv: 2 }, anova1: { name: 'One-way ANOVA', lv: 2 }, corr: { name: 'Pearson correlation', lv: 2 }, chi: { name: 'Chi-square', lv: 2 },
  causal: { name: 'Causation & confounds', lv: 2 }, posthoc: { name: 'Post hoc & multiple tests', lv: 2 },
  rm: { name: 'Repeated-measures ANOVA', lv: 3 }, fact: { name: 'Factorial ANOVA', lv: 3 }, reg: { name: 'Simple regression', lv: 3 },
  assump: { name: 'Assumption checks', lv: 3 }, interact: { name: 'Interactions', lv: 3 },
  mreg: { name: 'Multiple regression', lv: 4 }, evaltype: { name: 'Program evaluation type', lv: 4 }, power: { name: 'Power & Type I/II errors', lv: 4 },
  audit: { name: 'Integrity audits', lv: 5 }
};
export const TEST_NAME = { tind: 'Independent-samples t-test', tpair: 'Paired-samples t-test', t1: 'One-sample t-test', z1: 'One-sample z-test', anova1: 'One-way ANOVA', rm: 'Repeated-measures ANOVA', fact: 'Factorial (2 × 2) ANOVA', corr: 'Pearson correlation', reg: 'Simple linear regression', mreg: 'Multiple regression', chi: 'Chi-square test of independence' };

// ---------- designs ----------
export const DESIGNS = {
  exp: { name: 'True experiment (between-subjects)', hint: 'Different people per condition, randomly assigned' },
  within: { name: 'Within-subjects (repeated measures)', hint: 'The same people measured in every condition or time point' },
  quasi: { name: 'Quasi-experimental', hint: 'Groups compared, but no random assignment (pre-existing groups)' },
  corr: { name: 'Correlational', hint: 'Variables measured as they are; nothing manipulated' },
  fact: { name: 'Factorial experiment', hint: 'Two IVs crossed, so every combination gets tested' },
  single: { name: 'One group vs. a known norm', hint: 'One sample compared with a published population value' }
};
export function designFeedback(ch, ok, t) {
  const k = ch + '>' + ok, cue = t.designCue || '';
  const map = {
    'exp>quasi': 'Trap: nobody was randomly assigned. These groups already existed, which makes it quasi-experimental.',
    'quasi>exp': 'Look again: people WERE randomly assigned. Random assignment makes it a true experiment.',
    'exp>within': 'Same people, measured more than once. That\'s within-subjects, not separate groups.',
    'within>exp': 'Different people end up in each condition, so it\'s between-subjects, not within.',
    'corr>exp': 'Something was manipulated and assigned at random. That\'s an experiment, not a correlational study.',
    'exp>corr': 'Nothing was manipulated here; the researchers just measured what already existed. Correlational.',
    'exp>fact': 'Two IVs are crossed here (every combination). That makes it factorial.',
    'fact>exp': 'Only one IV is manipulated, so it\'s not factorial.',
    'exp>single': 'There\'s only one group, checked against a published norm. No second group was assigned.',
    'within>single': 'Each person is measured once and compared with a norm, not measured repeatedly.'
  };
  return (map[k] || `Not quite. This is ${DESIGNS[ok].name.toLowerCase()}: ${DESIGNS[ok].hint.toLowerCase()}.`) + (cue ? ' ' + cue : '');
}

// ---------- decision tree ----------
export const TREE = {
  goal: { q: 'What is this study trying to do?', opts: { compare: 'Compare groups or conditions on an average', pop: 'Compare ONE group to a known population value', rel: 'See how two (or more) measured variables relate, or predict one', cat: 'See whether two category variables go together (counts)' } },
  sigma: { q: 'Is the POPULATION standard deviation (σ) known?', opts: { yes: 'Yes, it\'s published (test manual / national norms)', no: 'No, only the sample\'s SD is available' } },
  factors: { q: 'How many independent variables (factors)?', opts: { one: 'One IV', two: 'Two IVs, crossed' } },
  same: { q: 'Are the SAME people measured in every condition?', opts: { diff: 'No, different people in each group', same: 'Yes, the same people each time' } },
  count: { q: 'How many groups or conditions?', opts: { two: 'Two', more: 'Three or more' } },
  relgoal: { q: 'Describe the strength of a relationship, or predict a score?', opts: { assoc: 'Describe the strength and direction of the link', predict: 'Predict one score from other(s)' } },
  preds: { q: 'How many predictors?', opts: { one: 'One predictor', many: 'Two or more predictors' } }
};
export const PATHS = {
  tind: [['goal', 'compare'], ['factors', 'one'], ['same', 'diff'], ['count', 'two']],
  tpair: [['goal', 'compare'], ['factors', 'one'], ['same', 'same'], ['count', 'two']],
  anova1: [['goal', 'compare'], ['factors', 'one'], ['same', 'diff'], ['count', 'more']],
  rm: [['goal', 'compare'], ['factors', 'one'], ['same', 'same'], ['count', 'more']],
  fact: [['goal', 'compare'], ['factors', 'two']],
  z1: [['goal', 'pop'], ['sigma', 'yes']], t1: [['goal', 'pop'], ['sigma', 'no']],
  corr: [['goal', 'rel'], ['relgoal', 'assoc']], reg: [['goal', 'rel'], ['relgoal', 'predict'], ['preds', 'one']], mreg: [['goal', 'rel'], ['relgoal', 'predict'], ['preds', 'many']],
  chi: [['goal', 'cat']]
};
const TREE_FB = {
  'goal:compare>pop': 'There\'s only ONE group here, checked against a published number. The comparison is to a norm.',
  'goal:compare>rel': 'Nobody is being split into groups. Both variables are measured on everyone, so look at the relationship.',
  'goal:compare>cat': 'The outcome is a count of yes/no categories, not an average score.',
  'goal:pop>compare': 'There are two or more groups being compared to EACH OTHER, not to a published norm.',
  'goal:rel>compare': 'People are in groups and we compare group averages. That\'s a comparison, not a correlation.',
  'goal:cat>compare': 'The outcome is a score you can average, not a yes/no count.',
  'goal:rel>cat': 'These are category counts (yes/no), not two continuous scores.',
  'goal:cat>rel': 'Both variables are continuous scores, so look at the relationship, not counts.',
  'sigma:yes>no': 'Only the sample\'s SD is known, so it\'s a t-test. z needs the POPULATION σ.',
  'sigma:no>yes': 'The σ is published for the population (test manual/national norms), so z works. Sample size isn\'t the rule; knowing σ is.',
  'factors:one>two': 'Two IVs are crossed here (every combination tested), so it\'s factorial.',
  'factors:two>one': 'Only one IV is being varied.',
  'same:diff>same': 'The same people are measured each time. That\'s within-subjects, so use a repeated-measures test.',
  'same:same>diff': 'Different people are in each group, so use an independent-groups test.',
  'count:two>more': 'Count again: three or more groups means ANOVA. Running several t-tests inflates the Type I error rate.',
  'count:more>two': 'Only two groups or time points, so a t-test does the job.',
  'relgoal:assoc>predict': 'The question is "how well can we PREDICT it," which is regression.',
  'relgoal:predict>assoc': 'They just want to know how strongly the two go together: correlation.',
  'preds:one>many': 'More than one predictor is going in at once, so it\'s multiple regression.',
  'preds:many>one': 'Only one predictor here, so it\'s simple regression.'
};
export const treeFeedback = (step, ch, ok) => TREE_FB[`${step}:${ch}>${ok}`] || 'Not this branch. Re-read the case setup.';

export const WHY = {
  tind: { ok: 'Two separate groups of different people, one continuous outcome, comparing means', traps: ['Because the same people were measured twice', 'Because we want to know how strongly two scores correlate'] },
  tpair: { ok: 'The same people measured twice, so each person acts as their own control', traps: ['Because there are two different groups of people', 'Because the population SD is known'] },
  t1: { ok: 'One group compared with a known mean when the population SD isn\'t known', traps: ['Because the sample has more than 30 people', 'Because there are two conditions'] },
  z1: { ok: 'One group compared with a norm whose population SD (σ) is known', traps: ['Because the sample has more than 30 people', 'Because the outcome is categorical'] },
  anova1: { ok: 'Three or more independent groups in one F test, which keeps the Type I error at α', traps: ['Because running several t-tests is more precise', 'Because the same people were measured three times'] },
  rm: { ok: 'Same people across 3+ conditions; person-to-person differences are pulled out of the error', traps: ['Because the groups are different people', 'Because it tests two IVs at once'] },
  fact: { ok: 'Two crossed IVs: tests each main effect AND whether one effect depends on the other', traps: ['Because it runs two separate one-way ANOVAs', 'Because the DV is measured twice'] },
  corr: { ok: 'Two continuous variables measured on the same people; we want strength and direction', traps: ['Because one variable causes the other', 'Because the groups were randomly assigned'] },
  reg: { ok: 'Predict a continuous outcome from one continuous predictor, with a slope you can use', traps: ['Because regression proves causation', 'Because there are three groups'] },
  mreg: { ok: 'Several predictors at once; shows each one\'s unique contribution while holding the others steady', traps: ['Because it adds up separate correlations', 'Because the outcome is yes/no'] },
  chi: { ok: 'Both variables are categories; compares observed counts with what independence predicts', traps: ['Because we compare the two groups\' means', 'Because the data are normally distributed'] }
};

export const EVAL = {
  needs: { name: 'Needs assessment', hint: 'Before a program: what problems and gaps exist, and for whom?' },
  process: { name: 'Process (formative) evaluation', hint: 'During: is it delivered as designed, reaching who it should?' },
  outcome: { name: 'Outcome (summative) evaluation', hint: 'After: did it achieve its goals?' },
  ce: { name: 'Cost-effectiveness analysis', hint: 'Cost per unit of outcome (dollars per point improved)' },
  cb: { name: 'Cost-benefit analysis', hint: 'Both costs and benefits turned into dollars' }
};

// ---------- boss questions ----------
const Q = (skill, q, ok, traps, why) => ({ skill, q, opts: [{ t: ok, ok: true, why }, ...traps.map(([t, w]) => ({ t, ok: false, why: w }))] });
function verdictQ(skill, R, t) {
  const pTxt = R.p < 0.001 ? 'There\'s less than a 0.1% chance' : `There's only a ${(R.p * 100).toFixed(1)}% chance`;
  const kind = ['corr', 'reg', 'mreg'].includes(t.test) ? 'rel' : t.test === 'chi' ? 'assoc' : 'diff';
  const noun = { diff: 'difference', rel: 'relationship', assoc: 'association' }[kind];
  const okSig = kind === 'diff' ? `Reject the null: ${R.dirText} (${R.apa}).` : kind === 'rel' ? `Reject the null: there's a statistically significant ${noun} (${R.apa}).` : `Reject the null: ${t.cfg.rows[0]} and ${t.cfg.rows[1]} differ in ${t.cfg.cols[0].toLowerCase()} rates, ${R.dirText} (${R.apa}).`;
  if (R.sig) return Q(skill, 'Director Kask wants one sentence for the board. Which conclusion is correct?', okSig,
    [[`Fail to reject the null: there's no real ${noun}.`, 'p is below .05, so the result IS statistically significant.'],
     Math.floor(R.p * 1e5) % 2 ? [`This proves ${t.claim} for everyone.`, 'Statistics never "prove." A significant result is evidence from this sample, not proof for everyone.']
       : [`${pTxt} the null hypothesis is true.`, 'p is the chance of data this extreme IF the null were true, not the chance the null is true.']],
    'p < .05, so reject the null, and report the direction with the statistic.');
  const proven = { diff: 'the groups are proven to be identical', rel: 'the variables are proven to be unrelated', assoc: 'the two variables are proven to be independent' }[kind];
  const look = { diff: `The sample means aren't equal, so ${t.claim}.`, rel: `The trend line isn't flat, so ${t.claim}.`, assoc: `The percentages aren't identical, so ${t.claim}.` }[kind];
  return Q(skill, 'Director Kask wants one sentence for the board. Which conclusion is correct?',
    `Fail to reject the null: no statistically significant ${noun} (${R.apa}).`,
    [[`Accept the null: ${proven}.`, 'Not finding an effect isn\'t proof there is none. You "fail to reject"; you never "accept."'],
     [look, 'Samples always differ a little. With p > .05, chance isn\'t ruled out.']],
    'p ≥ .05: fail to reject. That\'s not proof of no effect, just not enough evidence.');
}
function effectQ(R) {
  const v = R.effVal, lab = R.effLabel, sz = R.size, isD = lab === 'd';
  const okTxt = isD ? `d = ${f2(v)}: the means are about ${f2(Math.abs(v), 2)} SD apart, a ${sz} effect${R.sig && (sz === 'small' || sz === 'negligible') ? ', significant but possibly too small to matter clinically' : ''}.`
    : `${lab} = ${noZero(v)}: a ${sz} effect${R.sig && (sz === 'small' || sz === 'negligible') ? ', significant but small in practical terms' : ''}.`;
  const traps = [];
  if (R.sig && sz !== 'large') traps.push(['Because p < .05, the effect must be large.', 'p reflects sample size as much as effect size. A huge sample makes tiny effects significant.']);
  if (!R.sig) traps.push(['p > .05, so the effect size is exactly zero.', 'The sample effect isn\'t zero. It just wasn\'t distinguishable from chance with this sample.']);
  if (isD) traps.push([`d = ${f2(v)} means ${Math.min(99, Math.round(Math.abs(v) * 100))}% of people improved.`, 'd is a distance in standard-deviation units, not a percentage of people.']);
  else traps.push([`${lab} = ${noZero(v)} means there's a ${Math.round(v * 100)}% chance the result is real.`, 'Effect sizes measure how big, not how likely.']);
  traps.push(['Once p is significant, effect size doesn\'t matter.', 'Significance says "probably not chance." Effect size says "how much it matters." Report both.']);
  return Q('effect', 'Tull: "Significance is not the same as importance." How big is this effect?', okTxt, traps.slice(0, 2), 'Effect size is the "does it matter" number. Judge it separately from p.');
}
function causalQ(R, t) {
  const d = t.design, iv = (t.ivShort || t.iv).replace(/\s*\(.*?\)/g, '').replace(/^predictors?: /, ''), conf = t.confound;
  if (d === 'exp' || d === 'fact') return Q('causal', 'Can MINDWORKS say the intervention CAUSED the result?',
    R.sig ? `Yes, within this sample: random assignment balances other factors, so the difference can be attributed to ${iv}.` : `The design could support a causal claim, but no significant effect was found, so there's nothing to attribute to ${iv}.`,
    [[`No. Only a correlation coefficient can show cause.`, 'Backwards: experiments with random assignment are the design that CAN support cause.'],
     [`Yes, and it will work the same for every population everywhere.`, 'Cause inside this study (internal validity) isn\'t the same as generalizing (external validity).']],
    'Random assignment is what licenses a causal claim.');
  if (d === 'within' && t.test === 'tpair') return Q('causal', 'Can MINDWORKS say the program CAUSED the change?',
    `Not cleanly. With no control group, something else could explain the change: ${conf || 'time passing, practice, or regression to the mean'}.`,
    [['Yes, the same people improved, so it must be the program.', 'A before/after design without a control group can\'t rule out other explanations for the change.'],
     ['No, because within-subjects designs can\'t be tested statistically.', 'They can (paired t-test). The problem is the missing comparison group, not the stats.']],
    'One-group pre/post shows change, not cause.');
  if (d === 'within') return Q('causal', 'Can MINDWORKS say the condition CAUSED the change?',
    `Not without a control or counterbalancing. Something else could explain the pattern: ${conf || 'order, fatigue or time'}.`,
    [['Yes, the same people were measured, so nothing else could explain it.', 'Same people remove individual differences, not order or time effects.'],
     ['No, repeated-measures data can\'t show anything.', 'It shows change well; the question is what caused it.']],
    'Within-subjects controls people, not time or order.');
  if (d === 'single') return Q('causal', 'What does this result tell MINDWORKS about WHY?',
    `Nothing about why. It only compares ${t.groupName || 'this group'} with the norm; the reason could be ${conf || 'selection or other factors'}.`,
    [[`It proves ${iv} caused the difference.`, 'A comparison to a norm isn\'t an experiment; nothing was manipulated.'],
     ['It shows the norm is wrong.', 'The norm comes from a large reference sample. This shows one group differs from it.']],
    'A one-sample test detects a difference, not its cause.');
  return Q('causal', 'Can MINDWORKS claim a cause-and-effect link?',
    `No. ${d === 'quasi' ? 'Groups weren\'t randomly assigned' : 'Nothing was manipulated'}, so something else could explain it: ${conf || 'a third variable or reverse causation'}.`,
    [[`Yes, we can conclude ${t.claim}. Statistical significance shows cause.`, 'Significance says "probably not chance." It says nothing about cause without random assignment.'],
     [d === 'quasi' ? 'No, quasi-experiments can\'t be analyzed statistically.' : `Yes, if r is above .50 the link is causal.`, d === 'quasi' ? 'They can; the problem is confounds, not stats.' : 'No correlation size makes a correlational design causal.']],
    'No random assignment, no clean causal claim.');
}
function extraQs(R, t, lv) {
  const out = [], test = t.test, res = R.res;
  if (test === 'anova1') {
    if (R.sig) out.push(Q('posthoc', 'The ANOVA is significant. What does that tell you?', `At least one mean differs. Post hoc tests show where: ${R.phText}.`,
      [[R.sigPairs.length === res.pairs.length ? `Only ${R.best} differs; the others are the same.` : `All ${res.pairs.length === 3 ? 'three' : 'the'} groups differ from each other.`, 'Check the post hoc table; the F test alone never says which groups differ.'],
       ['Run t-tests on every pair at α = .05 to be sure.', 'Multiple uncorrected tests inflate the familywise Type I error rate. That\'s why post hoc corrections exist.']], 'The omnibus F says "somewhere"; post hocs say "where."'));
    else out.push(Q('posthoc', 'The ANOVA is NOT significant. Next step?', 'Stop: no group difference was detected, so post hoc comparisons aren\'t warranted.',
      [['Run pairwise t-tests until one is significant.', 'That\'s p-hacking. Testing until something hits inflates Type I error.'], [`Report ${R.best} as the best group.`, 'Its mean is highest in this sample, but not significantly.']], 'Non-significant omnibus = no post hoc fishing.'));
  }
  if (test === 'rm' && lv >= 3) {
    const e = noZero(res.eps);
    out.push(R.useGG ? Q('assump', `Sphericity check: Greenhouse–Geisser ε = ${e}. What do you do?`, `ε is below .75, so sphericity is likely violated. Report the GG-corrected test: ${R.apa}.`,
      [['Sphericity is about equal group sizes, so ignore it.', 'Sphericity = equal variances of the DIFFERENCES between conditions.'], ['A low ε means the effect is small.', 'ε measures an assumption, not effect size.']], 'Violated sphericity inflates F; GG shrinks the df to compensate.')
      : Q('assump', `Sphericity check: Greenhouse–Geisser ε = ${e}. What do you do?`, `ε is close to 1, so sphericity looks fine. The standard F is OK: ${R.apa}.`,
      [['ε is not exactly 1, so the results are invalid.', 'Small departures are normal; ε ≥ ~.75 is usually fine.'], ['A high ε means the effect is large.', 'ε measures an assumption, not effect size.']], 'ε near 1 = sphericity holds.'));
  }
  if (test === 'tind' && lv >= 3 && t.design !== 'exp') {
    const L = res.lev;
    out.push(L.p < 0.05 ? Q('assump', `Levene's test: F(${L.df1}, ${L.df2}) = ${f2(L.F)}, ${fp(L.p)}. What now?`, `Variances differ, so report Welch's t instead: t(${f2(res.welch.df, 1)}) = ${f2(res.welch.t)}, ${fp(res.welch.p)}.`,
      [['Levene\'s is significant, so the group MEANS differ.', 'Levene\'s tests spread (variances), not means.'], ['Assumptions only matter for ANOVA, so ignore it.', 't-tests assume equal variances too (the Student version).']], 'Unequal variances: switch to Welch\'s t.')
      : Q('assump', `Levene's test: F(${L.df1}, ${L.df2}) = ${f2(L.F)}, ${fp(L.p)}. What now?`, 'Variances are similar enough, so the standard (Student\'s) t-test is fine.',
      [['Levene\'s isn\'t significant, so the t-test won\'t be either.', 'Levene\'s tests spread, not the mean difference.'], ['Non-significant Levene\'s means the data aren\'t normal.', 'Levene\'s is about equal variances, not normality.']], 'Levene\'s non-significant: equal variances OK.'));
  }
  if (test === 'fact') {
    const [A1, A2] = t.aNames, [B1, B2] = t.bNames;
    out.push(R.sAB ? Q('interact', 'Read the interaction plot and the table. What\'s the key finding?', `A significant interaction: the effect of ${t.aLabel} depends on ${t.bLabel} (${R.simpleText}). Interpret this before the main effects.`,
      [['Just report the main effects; the interaction is a side detail.', 'When there\'s an interaction, the main effects can mislead, because the effect changes across levels.'], [`${t.aLabel} and ${t.bLabel} are correlated.`, 'An interaction means one factor changes the other\'s EFFECT on the DV, not that they correlate.']], 'Non-parallel lines (significant) = "it depends."')
      : Q('interact', 'Read the interaction plot and the table. What\'s the key finding?', `No significant interaction: the effect of ${t.aLabel} is about the same with ${B1} and ${B2}. The main effects can be read on their own.`,
      [['The lines aren\'t perfectly parallel, so there IS an interaction.', 'Sample lines are never perfectly parallel; the F test decides.'], ['No interaction means neither factor matters.', 'Main effects are tested separately from the interaction.']], 'Roughly parallel lines (non-significant) = no "it depends."'));
    out.push(Q('fact', 'Which statement about the MAIN effects is correct?', `${t.aLabel}: ${R.sA ? 'significant' : 'not significant'} (${R.fx('A')}). ${t.bLabel}: ${R.sB ? 'significant' : 'not significant'} (${R.fx('B')}).`,
      [[`${t.aLabel}: ${!R.sA ? 'significant' : 'not significant'}. ${t.bLabel}: ${R.sB ? 'significant' : 'not significant'}.`, 'Check the p for each main effect in the table.'], [`${t.aLabel}: ${R.sA ? 'significant' : 'not significant'}. ${t.bLabel}: ${!R.sB ? 'significant' : 'not significant'}.`, 'Check the p for each main effect in the table.']], 'Each main effect averages over the other factor.'));
  }
  if (test === 'corr' || test === 'reg') {
    const rr = res.r, pct = Math.round(res.r2 * 100);
    if (test === 'corr') out.push(Q('corr', `r = ${noZero(rr)}. What does that mean?`, `${S.sizeR(rr)[0].toUpperCase() + S.sizeR(rr).slice(1)} ${rr >= 0 ? 'positive' : 'negative'} link; r² = ${noZero(res.r2)}, so about ${pct}% of the variance is shared.`,
      [[`${Math.round(Math.abs(rr) * 100)}% of people show the pattern.`, 'r isn\'t a percentage of people. Square it for shared variance.'], [`Each 1-point rise in ${t.xs} causes a ${noZero(Math.abs(rr))}-point change in ${t.ys}.`, 'r is unitless and says nothing about cause. That\'s neither a slope nor a causal claim.']], 'r = direction + strength; r² = shared variance.'));
    else {
      const X = t.predictAt, yhat = res.a + res.b * X;
      out.push(Q('reg', `Use the equation ŷ = ${S.eq(res.a, res.b)}. Predict ${t.ys} at ${X} ${t.xUnit}${X === 1 ? '' : 's'}.`, `ŷ = ${f2(res.a)} + (${f2(res.b)} × ${X}) = ${f2(yhat, 1)}`,
        [[`ŷ = ${f2(res.a)} + (${noZero(rr)} × ${X}) = ${f2(res.a + rr * X, 1)}`, 'Use the slope b, not the correlation r.'], [`ŷ = ${f2(res.b)} + (${f2(res.a)} × ${X}) = ${f2(res.b + res.a * X, 1)}`, 'Intercept and slope swapped: ŷ = a + bX.']], 'Plug X into a + bX.'));
      out.push(Q('reg', `R² = ${noZero(res.r2)}. What does that tell the Director?`, `${t.xs[0].toUpperCase() + t.xs.slice(1)} explains about ${pct}% of the differences in ${t.ys}; ${100 - pct}% comes from other factors.`,
        [[`Predictions will be right ${pct}% of the time.`, 'R² is variance explained, not hit rate.'], [`${t.xs[0].toUpperCase() + t.xs.slice(1)} causes ${pct}% of ${t.ys}.`, 'Regression on correlational data predicts; it doesn\'t prove cause.']], 'R² = proportion of variance explained.'));
    }
  }
  if (test === 'mreg') {
    const [c1, c2] = res.coef, sN = R.strong === 0 ? t.n1 : t.n2;
    out.push(Q('mreg', 'Which predictor matters more, holding the other constant?', `${sN}: larger standardized coefficient (|β| = ${noZero(Math.abs(R.strong === 0 ? c1.beta : c2.beta))} vs ${noZero(Math.abs(R.strong === 0 ? c2.beta : c1.beta))}).`,
      [['Compare the raw b\'s. They\'re in original units, so they\'re directly comparable.', 'Raw b\'s are in different units (points vs miles). Standardized β puts them on the same scale.'], ['Whichever has the bigger R².', 'R² is for the whole model, not each predictor.']], 'Compare β, not b, when predictors use different units.'));
    out.push(Q('mreg', `R² = ${noZero(res.R2)}. What does it mean?`, `Together, both predictors explain about ${Math.round(res.R2 * 100)}% of the variance in ${t.ys} (${R.apa}).`,
      [[`Each predictor explains ${Math.round(res.R2 * 100)}%.`, 'R² is for the combined model.'], [`The model is ${Math.round(res.R2 * 100)}% accurate for each client.`, 'R² is variance explained across people, not per-person accuracy.']], 'R² = variance explained by the whole model.'));
  }
  if (test === 'chi') {
    const V = res.V;
    out.push(Q('chi', `Cramér's V = ${noZero(V)}. How big is the association?`, `A ${S.sizeV(V)} association (V runs 0 to 1).`,
      [[`${Math.round(V * 100)}% of people were affected.`, 'V is a strength index, not a percentage of people.'], ['V is meaningless when p is significant.', 'V is the effect size for chi-square. Report it with p.']], 'Cramér\'s V = chi-square effect size.'));
    out.push(res.minE >= 5 ? Q('assump', `Smallest expected count = ${f2(res.minE, 1)}. Is chi-square OK?`, 'Yes. All expected counts are at least 5, so the chi-square approximation holds.',
      [['No, observed counts must all be equal.', 'Equal counts aren\'t required; EXPECTED counts ≥ 5 are.'], ['No, chi-square needs normally distributed data.', 'Chi-square is for categories; normality isn\'t the issue.']], 'Rule of thumb: expected counts ≥ 5.')
      : Q('assump', `Smallest expected count = ${f2(res.minE, 1)}. Is chi-square OK?`, 'Shaky: an expected count is below 5, so Fisher\'s exact test is safer.',
      [['Fine, as long as the total N is over 30.', 'It\'s the EXPECTED count per cell that matters.'], ['Fine, because observed counts are what count.', 'The rule uses expected, not observed, counts.']], 'Expected < 5 → consider Fisher\'s exact.'));
  }
  if ((test === 'z1' || test === 't1') && lv >= 1) {
    out.push(test === 'z1' ? Q('z1', 'Why a z-test here, not a t-test?', `The population SD is known (σ = ${t.sigma}) from ${t.sigmaSrc}.`,
      [['Because the sample has more than 30 people.', 'Common myth. The rule is whether σ is KNOWN.'], ['Because z-tests compare two groups.', 'This is one group vs. a norm.']], 'σ known → z; σ unknown → t.')
      : Q('t1', 'Why a t-test here, not a z-test?', 'Only the sample\'s SD is known, so the test uses a t distribution with n − 1 df.',
      [['Because the sample is smaller than 100.', 'Sample size isn\'t the rule; knowing σ is.'], ['Because t-tests are more significant.', 'They\'re actually a bit more conservative.']], 'σ unknown → t.'));
  }
  if (lv >= 4 && ['tind', 'tpair', 'anova1', 'corr'].includes(test)) {
    if (!R.sig && R.n <= 14) out.push(Q('power', `Not significant, with only n = ${R.n}${test === 'corr' ? '' : ' per group'}. Best read?`, 'Possibly a Type II error: power was low, so a real effect could have been missed.',
      [['It proves the intervention doesn\'t work.', 'Small samples often miss real effects. Absence of evidence isn\'t evidence of absence.'], ['It\'s a Type I error.', 'Type I = false positive. Missing a real effect is Type II.']], 'Low n → low power → higher Type II risk.'));
    else if (R.sig) out.push(Q('power', 'If this significant result is wrong, which error would it be?', 'A Type I error: a false positive, rejecting a true null (probability α = .05 when the null is true).',
      [['A Type II error.', 'Type II = missing a real effect (false negative).'], ['Impossible, because p < .05 guarantees it\'s real.', 'α = .05 means 1 in 20 true nulls still comes out "significant."']], 'Reject a true null = Type I.'));
  }
  return out;
}
function readQ(R, t) {
  const res = R.res, test = t.test;
  if (test === 'tind') {
    const [a, b] = t.cfg.names, diff = res.A.m - res.B.m, w = diff < 0 ? 'lower' : 'higher', w2 = diff < 0 ? 'higher' : 'lower';
    return Q(test, 'Read the evidence. What do the group means show?', `${a} M = ${f2(res.A.m, 1)} vs ${b} M = ${f2(res.B.m, 1)}: ${a} averaged ${f2(Math.abs(diff), 1)} points ${w}.`,
      [[`${a} averaged ${f2(Math.abs(diff), 1)} points ${w2}.`, 'Check the direction: compare the two means.'], [`Everyone in ${diff < 0 === !!t.cfg.lowerBetter ? a : b} did better than everyone in the other group.`, 'Means are averages. Look at the dots: the groups overlap.']], 'Means compare averages, not every person.');
  }
  if (test === 'tpair') {
    const v = R.viz, better = v.post.filter((x, i) => (t.cfg.lowerBetter ? x < v.pre[i] : x > v.pre[i])).length, n = v.pre.length, md = res.md;
    return Q(test, 'Read the evidence. What happened on average?', `Average went from ${f2(res.A.m, 1)} to ${f2(res.B.m, 1)} (${md < 0 ? 'down' : 'up'} ${f2(Math.abs(md), 1)}); ${better} of ${n} people improved.`,
      [[`Average went ${md < 0 ? 'up' : 'down'} by ${f2(Math.abs(md), 1)} points.`, 'Check the direction: before vs after means.'], [better === n ? 'Nobody\'s score changed.' : `All ${n} people improved.`, 'Look at the individual lines: people move in different directions.']], 'Paired data: look at the average change AND the individual lines.');
  }
  if (test === 't1' || test === 'z1') {
    const diff = res.m - t.cfg.mu0, below = R.viz.vals.filter(x => x < t.cfg.mu0).length, n = R.viz.vals.length;
    return Q(test, 'Read the evidence. How does the group compare with the norm?', `M = ${f2(res.m, 1)} vs the norm of ${t.cfg.mu0}: ${f2(Math.abs(diff), 1)} points ${diff < 0 ? 'below' : 'above'}.`,
      [[`${f2(Math.abs(diff), 1)} points ${diff < 0 ? 'above' : 'below'} the norm.`, 'Check the direction.'], [below === n || below === 0 ? 'Half the group is above the norm and half below.' : `Every person scored ${diff < 0 ? 'below' : 'above'} the norm.`, 'The mean is an average. Check the dots on both sides of the norm line.']], 'Compare the sample mean with the norm line.');
  }
  return null;
}
export function bossQuestions(R, t, lv) {
  if (t.test === 'fact') { const ex = extraQs(R, t, lv); return [...ex, causalQ(R, t)].slice(0, 3); }
  const qs = [verdictQ(t.test, R, t)];
  (t.special ? t.special(R, t, lv) : []).forEach(q => qs.push(q));
  const ex = extraQs(R, t, lv);
  const pool = [];
  if (lv >= 2 || ['tind', 'tpair', 't1'].includes(t.test)) pool.push(effectQ(R));
  if (lv >= 2) pool.push(causalQ(R, t));
  ex.forEach(q => { if (t.test !== 'fact') pool.push(q); });
  // priority: specific extras first, then effect, then causal
  const ordered = [...pool.filter(q => !['effect', 'causal'].includes(q.skill)), ...pool.filter(q => q.skill === 'effect'), ...pool.filter(q => q.skill === 'causal')];
  if (lv >= 2 && t.design !== 'exp' && t.design !== 'fact') { const c = ordered.findIndex(q => q.skill === 'causal'); if (c > 1) ordered.splice(1, 0, ordered.splice(c, 1)[0]); }
  for (const q of ordered) { if (qs.length >= 3) break; if (!qs.includes(q)) qs.push(q); }
  if (qs.length < 3) { const rq = readQ(R, t); if (rq) qs.splice(1, 0, rq); }
  if (qs.length < 3) qs.push(causalQ(R, t));
  return qs.slice(0, 3);
}

// ---------- the case files ----------
const T = [];
const add = t => T.push(t);

// ===== Clearance 1 =====
add({ id: 'serenity', lv: 1, test: 'tind', design: 'exp', title: 'The SERENITY Patch', code: 'LUCID-LABS/01', threat: 'INVESTOR FRAUD RISK',
  hook: 'A $40 million raise rides on one clinical trial. The founder won\'t stop smiling.',
  brief: n => `Lucid Labs says its SERENITY wearable patch "rewires anxiety in 14 days." Their trial randomly assigned ${n} adults per group to the real patch or an identical sham patch. Nobody knew which one they wore.`,
  rq: 'Does the SERENITY patch lower anxiety more than a sham patch?', iv: 'patch type (SERENITY vs. sham)', dv: 'GAD-7 anxiety (0–21, higher = worse)',
  cfg: { names: ['SERENITY', 'Sham'], dv: 'GAD-7 anxiety', dvShort: 'anxiety', mu: 12, sd: 4, lo: 0, hi: 21, lowerBetter: true }, claim: 'the patch works',
  kask: 'If this patch is a sticker with a logo, I want it on my desk by noon.', tull: 'Random assignment, blinded sham. On paper, it\'s a clean trial. Let\'s see if the data agree.',
  impact: { sigGood: 'Your report held up. Regulators let the trial results stand, and the patch goes to a larger, independent replication.', nullGood: 'You called it: no effect beyond the sham. The raise collapsed, and 40,000 pre-orders were refunded before anyone paid for placebo.', missed: 'You wrote off a real effect. An independent lab replicated it a year later, and MINDWORKS looks asleep at the wheel.', falseAlarm: 'You backed an effect that wasn\'t there. Lucid Labs quoted your report in its pitch deck. It was a Type I error with your name on it.' } });
add({ id: 'nappods', lv: 1, test: 'tind', design: 'exp', title: 'Night Shift Nap Pods', code: 'MERCY-GEN/02', threat: 'PATIENT SAFETY',
  hook: 'Third medication error this month on the night shift. Administration wants a fix that fits in a closet.',
  brief: n => `Mercy General randomly assigned ${n} night-shift nurses per group to a 20-minute nap-pod break or a usual break, then gave everyone a 40-item attention task at 4 a.m.`,
  rq: 'Do nap pods reduce attention errors at 4 a.m.?', iv: 'break type (nap pod vs. usual)', dv: 'attention errors out of 40 (lower = better)',
  cfg: { names: ['Nap pod', 'Usual break'], dv: 'attention errors', dvShort: 'errors', mu: 14, sd: 4, lo: 0, hi: 40, lowerBetter: true }, claim: 'nap pods reduce errors',
  kask: 'Pods cost twelve grand each. Tell me they\'re worth it or tell me they\'re furniture.', tull: 'Nurses were assigned at random. Whatever you find, report it straight.',
  impact: { sigGood: 'Pods installed on every night unit. Six months later, reported med errors on nights are down.', nullGood: 'No evidence pods help, and the hospital put the money into staffing ratios instead.', missed: 'You dismissed a real improvement. The pods went to a rival hospital, which now advertises its safety record.', falseAlarm: 'Pods installed on a false positive. The errors kept coming, and the budget for real fixes is gone.' } });
add({ id: 'dancers', lv: 1, test: 'tpair', design: 'within', title: 'Backstage Circle', code: 'VELVET-RM/03', threat: 'WORKER WELLBEING',
  hook: 'The dancers at the Velvet Room started a peer-support circle. Management wants to know if it\'s doing anything.',
  brief: n => `${n} dancers completed a stress scale before joining a weekly backstage peer-support circle and again after 6 weeks. The same dancers were measured both times; there was no comparison group.`,
  rq: 'Did dancers\' stress change after 6 weeks of the circle?', iv: 'time (before vs. after)', dv: 'Perceived Stress Scale (0–40, higher = worse)',
  cfg: { names: ['Before', 'After'], dv: 'stress (PSS)', dvShort: 'stress', mu: 24, sd: 6, lo: 0, hi: 40, lowerBetter: true }, claim: 'the circle reduces stress', confound: 'time passing, a slower season, or regression to the mean',
  kask: 'If it works, the club funds it. If it doesn\'t, I\'m not telling forty dancers their thing is useless without proof.', tull: 'Note: same people, twice, and no control group. Keep that in your head.',
  impact: { sigGood: 'Stress dropped, and the club funded the circle — plus a controlled follow-up, because you flagged there was no comparison group.', nullGood: 'No measurable change. The dancers kept the circle anyway (they like it), but nobody\'s claiming it lowers stress.', missed: 'You missed a real drop. Funding got cut, and the circle folded.', falseAlarm: 'You reported a drop that was noise. The club now cites "proven results," and that claim won\'t survive a real study.' } });
add({ id: 'stagefright', lv: 1, test: 'tpair', design: 'within', title: 'Opening Night', code: 'SWAN-CO/04', threat: 'PERFORMANCE CRISIS',
  hook: 'Three principal dancers froze at dress rehearsal. The premiere is in eight days.',
  brief: n => `A ballet company ran an exposure-rehearsal program: performing for gradually bigger audiences. ${n} dancers rated their performance anxiety (0–100 SUDS) before the program and after it.`,
  rq: 'Did performance anxiety drop from before to after the program?', iv: 'time (before vs. after)', dv: 'anxiety rating, SUDS 0–100 (higher = worse)',
  cfg: { names: ['Before', 'After'], dv: 'anxiety (SUDS)', dvShort: 'anxiety', mu: 62, sd: 14, lo: 0, hi: 100, lowerBetter: true }, claim: 'the program reduces anxiety', confound: 'the premiere getting closer, or practice effects',
  kask: 'The artistic director wants a yes. I want the truth. Those are different things.', tull: 'One group, measured twice. Report the change; be careful about the cause.',
  impact: { sigGood: 'Anxiety dropped, and the program became standard prep — with a waitlist control next season to test the cause.', nullGood: 'No clear change. The company brought in a licensed clinician instead of scaling an unproven program.', missed: 'You wrote off a real drop. The program was cut the week it was working.', falseAlarm: 'You reported a drop that wasn\'t there. The company scaled it, and two dancers froze on opening night.' } });
add({ id: 'ward7', lv: 1, test: 't1', design: 'single', title: 'Ward 7 Memory Drift', code: 'ST-AUGUST/05', threat: 'COGNITIVE DECLINE',
  hook: 'Staff on Ward 7 are forgetting handoff details. Someone used the word "cluster."',
  brief: n => `${n} staff from Ward 7, a high-stress trauma unit, took a standardized memory test. The manual gives a population mean of 50 but no population SD you can use.`,
  rq: 'Is Ward 7 staff memory different from the population mean of 50?', iv: 'none manipulated: one group vs. norm', dv: 'memory score (population mean = 50)',
  cfg: { name: 'Ward 7 staff', normName: 'population norm', mu0: 50, sd: 10, lo: 10, hi: 90, dirSign: -1, dv: 'memory score' }, claim: 'Ward 7 memory is impaired', groupName: 'Ward 7', confound: 'chronic stress, sleep loss or who volunteered to be tested',
  kask: 'If there\'s a cluster, I need it flagged before it\'s a lawsuit.', tull: 'One group, one published mean. Don\'t over-read a difference as a cause.',
  impact: { sigGood: 'You flagged a real gap. Ward 7 got a sleep and workload audit, and handoff errors dropped.', nullGood: 'No evidence of decline. The "cluster" rumor died, and attention moved to the handoff protocol itself.', missed: 'A real deficit went unflagged, and the handoff errors continued.', falseAlarm: 'You flagged a "decline" that was noise. Six staff got pulled for neuro workups they didn\'t need.' } });
add({ id: 'velvet', lv: 1, test: 't1', design: 'single', title: 'Velvet Theory Confidence', code: 'VT-BEAUTY/06', threat: 'FALSE ADVERTISING',
  hook: 'A makeup brand\'s ad says its workshop "gives you main-character confidence." The FTC is curious.',
  brief: n => `Velvet Theory surveyed ${n} women after its makeup-confidence workshop using a self-esteem scale whose published population mean is 20 (0–30). The brand only has its own sample\'s SD.`,
  rq: 'Is post-workshop self-esteem different from the population mean of 20?', iv: 'none manipulated: one group vs. norm', dv: 'self-esteem (0–30, population mean 20)',
  cfg: { name: 'Workshop attendees', normName: 'population norm', mu0: 20, sd: 5, lo: 0, hi: 30, dirSign: 1, dv: 'self-esteem' }, claim: 'the workshop boosts confidence', groupName: 'attendees', confound: 'who chooses to attend a confidence workshop (self-selection)',
  kask: 'Lip kits and self-worth. Tell me whether the numbers back the ad.', tull: 'People who sign up for confidence workshops may already differ. Remember that.',
  impact: { sigGood: 'Attendees did score above the norm, and your report also flagged self-selection. The ad was softened to "attendees report high confidence."', nullGood: 'No difference from the norm. The "main-character confidence" claim was pulled.', missed: 'You missed a real difference, and the FTC case stalled on your report.', falseAlarm: 'You confirmed a difference that wasn\'t there. The ad ran nationally on your numbers.' } });

// ===== Clearance 2 =====
add({ id: 'academy', lv: 2, test: 'z1', design: 'single', title: 'The Gifted Academy', code: 'ASTER-ACAD/07', threat: 'ADMISSIONS FRAUD',
  hook: 'An elite academy charges $60k a year and claims its students are "measurably gifted."',
  brief: n => `${n} Aster Academy students took a standardized intelligence test. The test manual publishes population norms: μ = 100, σ = 15.`,
  rq: 'Do Aster students score differently from the population mean of 100?', iv: 'none manipulated: one group vs. norm', dv: 'IQ-style score (μ = 100, σ = 15)',
  cfg: { name: 'Aster students', normName: 'population norm', mu0: 100, sigma: 15, lo: 55, hi: 145, dirSign: 1, dv: 'test score' }, sigma: 15, sigmaSrc: 'the test manual', claim: 'Aster students are gifted', groupName: 'Aster students', confound: 'who can afford to apply (selection), not the school',
  kask: 'Sixty grand a year for "gifted." Let\'s see if that\'s a number or a vibe.', tull: 'The population SD is published. That matters for which test you use.',
  impact: { sigGood: 'Students do score above the norm, and your report noted it\'s selection, not proof the school makes anyone gifted. The ad now says "selective."', nullGood: 'No difference from the norm. The "measurably gifted" line came off the website.', missed: 'You missed a real difference, and the academy\'s lawyers used your report to discredit the audit.', falseAlarm: 'You confirmed "gifted" on noise. Parents paid tuition on your number.' } });
add({ id: 'crisisline', lv: 2, test: 'z1', design: 'single', title: 'Crisis Line Burnout', code: 'LIFELINE-9/08', threat: 'STAFF IN CRISIS',
  hook: 'The people answering suicide-prevention calls are going quiet in staff meetings.',
  brief: n => `${n} crisis-line counselors completed a depression measure reported in T-scores. National norms: mean 50, SD 10 (published).`,
  rq: 'Is counselors\' depression different from the national norm?', iv: 'none manipulated: one group vs. norm', dv: 'depression T-score (μ = 50, σ = 10)',
  cfg: { name: 'Crisis counselors', normName: 'national norm', mu0: 50, sigma: 10, lo: 20, hi: 85, dirSign: 1, dv: 'depression T-score' }, sigma: 10, sigmaSrc: 'the published national T-score norms', claim: 'the job causes depression', groupName: 'crisis counselors', confound: 'who is drawn to crisis work, or other life stressors',
  kask: 'If the people on the phones are sinking, everyone who calls in is at risk.', tull: 'T-scores have a known population SD by design. Use that.',
  impact: { sigGood: 'Counselors really are above the norm. The line added mandatory debriefs and capped overnight shifts.', nullGood: 'No difference from the norm. The team still added debriefs, but nobody\'s calling it a depression epidemic.', missed: 'A real elevation went unflagged, and two counselors went on leave within the quarter.', falseAlarm: 'You reported an elevation that was noise. The "depressed counselor" headline hurt recruitment.' } });
add({ id: 'apps', lv: 2, test: 'anova1', design: 'exp', title: 'App Store Therapy', code: 'TRI-APP/09', threat: 'UNREGULATED TREATMENT',
  hook: 'Two mental health apps are fighting over the same insurance contract. Both claim to be "clinically proven."',
  brief: n => `${n} adults per group were randomly assigned to Lucid Mind, CalmCast, or a waitlist for 8 weeks, then completed the PHQ-9 depression scale.`,
  rq: 'Do depression scores differ across the two apps and the waitlist?', iv: 'condition (Lucid Mind, CalmCast, Waitlist)', dv: 'PHQ-9 depression (0–27, higher = worse)',
  cfg: { names: ['Lucid Mind', 'CalmCast', 'Waitlist'], dv: 'PHQ-9 depression', dvShort: 'depression', mu: 14, sd: 5, lo: 0, hi: 27, lowerBetter: true }, claim: 'the apps work',
  kask: 'Both apps say they\'re the best. Only one can be right, and maybe neither.', tull: 'Three groups. Watch how many comparisons you make.',
  impact: { sigGood: 'Your post hocs showed exactly where the differences were. The contract went to the app that actually beat the waitlist.', nullGood: 'No app beat the waitlist. The insurer kept paying for human therapists instead.', missed: 'You missed a real difference, and the contract went to the cheaper app by default.', falseAlarm: 'You found a "difference" that wasn\'t there. The insurer now pays for an app that works like a waitlist.' } });
add({ id: 'studio', lv: 2, test: 'anova1', design: 'exp', title: 'Studio Soundtrack', code: 'OILS-LAB/10', threat: 'HYPE CLAIM',
  hook: 'A viral "paint to metal and unlock your genius" trend has an art school rewriting its curriculum.',
  brief: n => `An art school randomly assigned ${n} students per group to paint in silence, to lo-fi, or to heavy metal. Blind judges scored creativity (0–50).`,
  rq: 'Does music condition change creativity scores?', iv: 'music (Silence, Lo-fi, Metal)', dv: 'creativity (0–50, higher = better)',
  cfg: { names: ['Silence', 'Lo-fi', 'Metal'], dv: 'creativity score', dvShort: 'creativity', mu: 28, sd: 7, lo: 0, hi: 50, lowerBetter: false }, claim: 'music boosts creativity',
  kask: 'The internet says metal makes geniuses. The internet says a lot of things.', tull: 'Blind judges and random assignment. Good bones, at least.',
  impact: { sigGood: 'You pinpointed which condition actually differed. The school changed one studio, not the whole curriculum.', nullGood: 'No difference. The trend died in the faculty meeting.', missed: 'A real effect got missed, and the school left a cheap, free boost on the table.', falseAlarm: 'You confirmed a trend that wasn\'t real. Every studio now blasts metal, and the students hate it.' } });
add({ id: 'glimmer', lv: 2, test: 'corr', design: 'corr', title: 'The Glimmer Score', code: 'GLIMMER/11', threat: 'SOCIAL HARM',
  hook: 'Glimmer lets strangers rate you 1 to 5 stars after every interaction. Users are spiraling.',
  brief: n => `Researchers recorded ${n} users\' average Glimmer rating and their social anxiety score (SIAS, 0–80). Nothing was manipulated.`,
  rq: 'Is a user\'s Glimmer rating related to their social anxiety?', iv: 'none manipulated: both variables measured', dv: 'Glimmer rating (1–5) and social anxiety (0–80)',
  cfg: { mx: 3.6, sx: 0.5, lox: 1, hix: 5, my: 38, sy: 13, loy: 0, hiy: 80, dpx: 1, sign: -1, xl: 'Glimmer rating', yl: 'Social anxiety', xs: 'Glimmer rating', ys: 'social anxiety' }, xs: 'Glimmer rating', ys: 'social anxiety', claim: 'low ratings cause anxiety', confound: 'anxious people may get rated lower (reverse causation), or loneliness may drive both',
  kask: 'Regulators want to know if the star system is hurting people. Give me the link, if there is one.', tull: 'Measured, not manipulated. Keep the word "causes" out of your mouth.',
  impact: { sigGood: 'You reported the link without claiming cause. Regulators ordered a controlled study of rating visibility.', nullGood: 'No clear link. Regulators shifted focus to harassment reports instead.', missed: 'You missed a real link, and Glimmer used your report as proof it\'s harmless.', falseAlarm: 'You reported a link that wasn\'t there. A lawsuit built on it fell apart in discovery.' } });
add({ id: 'moonlit', lv: 2, test: 'corr', design: 'corr', title: 'Moonlit Mood', code: 'MOONLIT/12', threat: 'WELLNESS CLAIM',
  hook: 'An astrology app says daily horoscope check-ins "align your mood with the stars." Investors love it.',
  brief: n => `${n} Moonlit users reported how many days a month they opened the app and rated their average mood (0–100). Nothing was manipulated.`,
  rq: 'Is app use related to mood?', iv: 'none manipulated: both variables measured', dv: 'app days per month (0–30) and mood (0–100)',
  cfg: { mx: 14, sx: 6, lox: 0, hix: 30, my: 58, sy: 15, loy: 0, hiy: 100, sign: 1, xl: 'Days opened / month', yl: 'Mood', xs: 'app use', ys: 'mood' }, xs: 'app use', ys: 'mood', claim: 'the app improves mood', confound: 'people in good moods may just open fun apps more (reverse causation)',
  kask: 'Mercury is in whatever. What does the data say?', tull: 'Watch the direction of that arrow.',
  impact: { sigGood: 'You reported the association and flagged reverse causation. The app\'s ad now says "users report," not "improves."', nullGood: 'No link. The mood claim was pulled from the App Store page.', missed: 'A real association was missed, and the app\'s legal team waved your report around.', falseAlarm: 'You reported a link that was noise. Moonlit raised a Series A on your slide.' } });
add({ id: 'bot', lv: 2, test: 'chi', design: 'exp', title: 'Therapist or Chatbot', code: 'ECHO-AI/13', threat: 'AUTOMATION RISK',
  hook: 'A startup wants to replace intake counselors with a chatbot. It says dropout "won\'t change."',
  brief: n => `${n} new clients were randomly assigned to chatbot intake or a human intake counselor. The outcome was whether they returned for a second session (yes/no).`,
  rq: 'Is intake type associated with returning for session 2?', iv: 'intake type (human vs. chatbot)', dv: 'returned for session 2 (yes/no)',
  cfg: { rows: ['Human intake', 'Chatbot intake'], cols: ['Returned', 'Dropped out'], base: 0.55, gapSign: 1 }, claim: 'human intake keeps clients',
  kask: 'They want to fire the intake team Friday. Do the numbers say that\'s safe?', tull: 'Random assignment, yes/no outcome. Pick the test that fits counts.',
  impact: { sigGood: 'Human intake really did keep more clients. The intake team stayed, and the chatbot moved to scheduling only.', nullGood: 'No difference in return rates. The chatbot piloted with human backup and close monitoring.', missed: 'You missed a real drop-off. The humans got cut, and client retention fell.', falseAlarm: 'You reported a difference that wasn\'t there, and a useful tool got shelved.' } });
add({ id: 'burnbook', lv: 2, test: 'chi', design: 'quasi', title: 'The Anonymous Tip Line', code: 'NORTH-HS/14', threat: 'STUDENT SAFETY',
  hook: 'One high school has an anonymous bullying app. The other uses an office door. Guess which one has "fewer problems."',
  brief: n => `Records from ${n} students across two high schools (one uses an anonymous app, one in-person reporting) show whether each student filed a bullying report this year. Schools weren\'t randomly assigned to a system.`,
  rq: 'Is reporting method associated with filing a bullying report?', iv: 'reporting method (app vs. in-person), pre-existing schools', dv: 'filed a report (yes/no)',
  cfg: { rows: ['App school', 'Office school'], cols: ['Filed a report', 'No report'], base: 0.18, gapSign: 1 }, claim: 'the app increases reporting', confound: 'differences between the two schools (culture, size, how bad bullying actually is)',
  kask: 'The district wants to buy the app for every school. Convince me.', tull: 'Two different schools, not randomly assigned. That\'s a big caveat.',
  impact: { sigGood: 'A real difference, and you flagged that the schools differ. The district ran a randomized rollout to test the app properly.', nullGood: 'No difference. The district kept its money and trained staff on in-person reporting.', missed: 'A real difference was missed, and the app pilot died.', falseAlarm: 'You backed a difference that wasn\'t there. Every school bought the app on your report.' } });

// ===== Clearance 3 =====
add({ id: 'shift16', lv: 3, test: 'rm', design: 'within', title: 'The 16-Hour Shift', code: 'ST-AUGUST/15', threat: 'COGNITIVE DECLINE',
  hook: 'Ward 7 is back. Now they think the decline happens DURING the shift.',
  brief: n => `${n} Ward 7 staff took a working-memory test at hour 2, hour 8 and hour 14 of a 16-hour shift. The same staff were tested each time.`,
  rq: 'Does working memory change across the shift?', iv: 'time in shift (hour 2, 8, 14)', dv: 'working-memory score (higher = better)',
  cfg: { names: ['Hour 2', 'Hour 8', 'Hour 14'], dv: 'working memory', dvShort: 'working memory', mu: 60, sd: 10, lo: 20, hi: 100, lowerBetter: true, hetero: 0.9 }, claim: 'long shifts erode memory', confound: 'test practice, time of day or fatigue from the test itself',
  kask: 'If memory tanks by hour 14, the union gets its shift cap. Be right.', tull: 'Same people, three time points. Check your assumptions before your conclusions.',
  impact: { sigGood: 'A real decline across the shift. Shifts were capped at 12 hours on Ward 7.', nullGood: 'No decline. The union shifted its case to rest breaks instead.', missed: 'You missed a real decline, and 16-hour shifts continued.', falseAlarm: 'You reported a decline that was noise, and the union case got torn apart by the hospital\'s experts.' } });
add({ id: 'vrheights', lv: 3, test: 'rm', design: 'within', title: 'The Glass Floor', code: 'VR-EXPO/16', threat: 'TREATMENT CLAIM',
  hook: 'A VR clinic makes you walk a glass floor 80 stories up. It claims fear of heights disappears "by week 8."',
  brief: n => `${n} clients rated their fear (0–100) on the virtual glass floor at week 1, week 4 and week 8 of VR exposure therapy.`,
  rq: 'Does fear change across weeks 1, 4 and 8?', iv: 'week (1, 4, 8)', dv: 'fear rating (0–100, higher = worse)',
  cfg: { names: ['Week 1', 'Week 4', 'Week 8'], dv: 'fear rating', dvShort: 'fear', mu: 70, sd: 14, lo: 0, hi: 100, lowerBetter: true, hetero: 0.9 }, claim: 'VR exposure eliminates fear', confound: 'natural improvement over time, or just getting used to the headset',
  kask: 'The clinic wants our seal for its marketing. Earn it or deny it.', tull: 'No control group here either. You can show change, not cause.',
  impact: { sigGood: 'Fear really did drop across the weeks. You approved "fear decreased," not "eliminated," and requested a waitlist-controlled trial.', nullGood: 'No clear change. The seal was denied.', missed: 'You missed a real drop, and a useful treatment lost its credibility.', falseAlarm: 'You approved a "drop" that was noise. The clinic\'s billboard quotes you.' } });
add({ id: 'telehealth', lv: 3, test: 'fact', design: 'fact', title: 'Couch or Camera', code: 'TELE-MED/17', threat: 'POLICY DECISION',
  hook: 'The state wants to move all therapy to telehealth to save money. Half the clinicians are furious.',
  brief: n => `${n} clients per cell were randomly assigned to CBT or Mindfulness AND to in-person or telehealth, in every combination (2 × 2). The outcome was anxiety after 10 weeks (lower = better).`,
  rq: 'Do therapy type and format affect anxiety, and does one depend on the other?', iv: 'therapy (CBT vs. Mindfulness) × format (In-person vs. Telehealth)', dv: 'anxiety after 10 weeks (lower = better)',
  cfg: { aNames: ['CBT', 'Mindfulness'], bNames: ['In-person', 'Telehealth'], aLabel: 'Therapy', bLabel: 'Format', dv: 'anxiety', mu: 30, sd: 6, lo: 0, hi: 60, lowerBetter: true }, aNames: ['CBT', 'Mindfulness'], bNames: ['In-person', 'Telehealth'], aLabel: 'Therapy', bLabel: 'Format', claim: 'format matters', iv: 'therapy type and format',
  kask: 'The budget office wants "telehealth works." Tell me if it\'s that simple.', tull: 'Two crossed factors. The interesting answer is often "it depends."',
  impact: { sigGood: 'You caught what actually mattered. The state kept in-person options where the data said they mattered.', nullGood: 'Nothing mattered significantly, and the state held off on a blanket policy.', missed: 'You missed a real effect, and the policy got written blind.', falseAlarm: 'You reported an effect that wasn\'t there. Clinics restructured for nothing.' } });
add({ id: 'rehearsal', lv: 3, test: 'fact', design: 'fact', title: 'Rehearsal Under Pressure', code: 'SWAN-CO/18', threat: 'PERFORMANCE CRISIS',
  hook: 'The company is back. Mental rehearsal helps, they think, but maybe only when someone\'s watching.',
  brief: n => `${n} dancers per cell were randomly assigned to mental rehearsal or none, and to perform in an empty studio or in front of a live audience (2 × 2). Judges counted errors (lower = better).`,
  rq: 'Do rehearsal and audience affect errors, and does rehearsal\'s effect depend on the audience?', iv: 'rehearsal (Yes vs. No) × audience (Empty vs. Live)', dv: 'errors (lower = better)',
  cfg: { aNames: ['Rehearsal', 'No rehearsal'], bNames: ['Empty studio', 'Live audience'], aLabel: 'Rehearsal', bLabel: 'Audience', dv: 'errors', mu: 12, sd: 3, lo: 0, hi: 30, lowerBetter: true }, aNames: ['Rehearsal', 'No rehearsal'], bNames: ['Empty studio', 'Live audience'], aLabel: 'Rehearsal', bLabel: 'Audience', claim: 'rehearsal reduces errors', iv: 'rehearsal and audience',
  kask: 'Give me one sentence the artistic director can\'t screw up.', tull: 'If there\'s an interaction, one sentence won\'t cut it.',
  impact: { sigGood: 'Your read was exactly right. Rehearsal is now scheduled where it actually helps.', nullGood: 'No effects, and the company didn\'t waste rehearsal hours on it.', missed: 'A real effect slipped by, and dancers lost a tool that would have helped.', falseAlarm: 'You reported an effect that wasn\'t real, and rehearsal time was wasted all season.' } });
add({ id: 'burnout', lv: 3, test: 'reg', design: 'corr', title: 'Caseload Math', code: 'CMHC-5/19', threat: 'WORKFORCE COLLAPSE',
  hook: 'A community mental health center keeps losing counselors. The director says caseload "isn\'t the issue."',
  brief: n => `${n} counselors reported weekly caseload hours and completed a burnout inventory (0–54). The center wants to PREDICT burnout from caseload.`,
  rq: 'How well does caseload predict burnout?', iv: 'predictor: weekly caseload hours', dv: 'burnout score (0–54, higher = worse)',
  cfg: { mx: 28, sx: 7, lox: 10, hix: 50, my: 27, sy: 9, loy: 0, hiy: 54, sign: 1, xl: 'Caseload hours / week', yl: 'Burnout', xs: 'caseload hours', ys: 'burnout', xUnit: 'hour' }, xs: 'caseload hours', ys: 'burnout', xUnit: 'hour', predictAt: 35, claim: 'caseload drives burnout', confound: 'the toughest clinics may assign bigger caseloads AND burn people out for other reasons',
  kask: 'The director says it\'s "resilience." I say it\'s math. Prove one of us wrong.', tull: 'Prediction isn\'t causation. But prediction is still useful.',
  impact: { sigGood: 'Caseload predicted burnout, and the center set a caseload cap it could plan around.', nullGood: 'Caseload didn\'t predict burnout. The center looked at supervision and pay instead.', missed: 'A real predictor got dismissed, and three more counselors quit.', falseAlarm: 'You built policy on noise, and caseload caps did nothing for burnout.' } });
add({ id: 'twoclinics', lv: 3, test: 'tind', design: 'quasi', title: 'Northside vs. Southside', code: 'CITY-MH/20', threat: 'PROTOCOL ROLLOUT',
  hook: 'Northside clinic adopted a new intake protocol. Southside didn\'t. Northside is already bragging.',
  brief: n => `Symptom improvement scores were pulled for ${n} clients at each clinic: Northside (new protocol) and Southside (usual intake). Clients weren\'t assigned; they went to whichever clinic was near them.`,
  rq: 'Do improvement scores differ between the two clinics?', iv: 'clinic (Northside new protocol vs. Southside usual), pre-existing', dv: 'symptom improvement (higher = better)',
  cfg: { names: ['Northside', 'Southside'], dv: 'improvement', dvShort: 'improvement', mu: 10, sd: 4, lo: -10, hi: 30, lowerBetter: false, sdRatio: 1.9 }, claim: 'the new protocol works', confound: 'neighborhood, client severity or staff differences between the clinics',
  kask: 'Northside wants the protocol citywide. You\'re the brakes or the gas.', tull: 'Nobody was randomly assigned. Also, look at how spread out each clinic\'s scores are.',
  impact: { sigGood: 'A real difference, and you flagged the confounds. The city ran a randomized rollout before going citywide.', nullGood: 'No difference. Northside stopped bragging, and the city saved the rollout budget.', missed: 'A real difference was missed, and a protocol that might work got shelved.', falseAlarm: 'You backed a difference that wasn\'t there. The protocol rolled out citywide on noise.' } });

// ===== Clearance 4 =====
add({ id: 'dropout', lv: 4, test: 'mreg', design: 'corr', title: 'Who Stops Coming', code: 'RURAL-MH/21', threat: 'ACCESS GAP',
  hook: 'Rural clients quit therapy early. One camp blames stigma; the other blames the drive.',
  brief: n => `For ${n} clients, the clinic recorded a stigma score (0–40), miles to the clinic, and sessions attended. It wants to predict attendance from both at once.`,
  rq: 'How well do stigma and distance together predict sessions attended, and which matters more?', iv: 'predictors: stigma score and miles to clinic', dv: 'sessions attended',
  cfg: { m1: 20, sd1: 7, lo1: 0, hi1: 40, m2: 25, sd2: 12, lo2: 1, hi2: 70, s1: -1, s2: -1, my: 9, sdy: 4, loy: 0, hiy: 20, l1: 'Stigma', l2: 'Miles', yl: 'Sessions', n1: 'Stigma', n2: 'Distance', ys: 'sessions attended' }, n1: 'Stigma', n2: 'Distance', ys: 'sessions attended', claim: 'stigma and distance drive dropout', confound: 'income, transportation and symptom severity',
  kask: 'I have money for ONE fix: anti-stigma campaign or a transit voucher. Pick.', tull: 'The predictors are in different units. Compare carefully.',
  impact: { sigGood: 'You picked the stronger predictor correctly, and the money went where it moves attendance.', nullGood: 'Neither predicted attendance. The clinic surveyed clients directly about why they leave.', missed: 'You missed a real predictor, and the money went to the wrong fix.', falseAlarm: 'You built a funding decision on noise.' } });
add({ id: 'safepassage', lv: 4, test: 'chi', design: 'quasi', eval: 'outcome', title: 'Safe Passage', code: 'CITY-YTH/22', threat: '$14M PROGRAM',
  hook: 'A city spent $14 million on a youth violence intervention. The mayor wants a victory lap. The council wants a refund.',
  brief: n => `After two years, records for ${n} at-risk youths show whether each had an ER visit for violence. Half are from Safe Passage neighborhoods, half from a similar comparison city that didn\'t have it. Cities weren\'t randomly assigned.`,
  rq: 'After the program ran, are ER visits associated with having Safe Passage?', iv: 'program (Safe Passage vs. comparison city)', dv: 'ER visit for violence (yes/no)',
  cfg: { rows: ['Safe Passage', 'Comparison city'], cols: ['ER visit', 'No ER visit'], base: 0.3, gapSign: -1 }, claim: 'Safe Passage saves lives', confound: 'differences between the two cities (policing, economy, baseline violence)',
  kask: 'Fourteen million dollars. Is it saving kids or buying press releases?', tull: 'Judging whether it worked, after the fact, with a comparison city that wasn\'t randomly assigned. Name what kind of evaluation that is.',
  impact: { sigGood: 'Fewer ER visits where Safe Passage ran. Your report flagged the comparison-city caveat, and the council renewed with a stepped-wedge rollout.', nullGood: 'No difference in ER visits. The city redirected the money to a program with stronger evidence.', missed: 'A real drop was missed, and the program was defunded. ER visits climbed the next year.', falseAlarm: 'You declared success on noise. The city renewed $14M for a program doing nothing.' } });
add({ id: 'fidelity', lv: 4, test: 'anova1', design: 'quasi', eval: 'process', title: 'Is Anyone Doing It Right?', code: 'PARENT-UP/23', threat: 'IMPLEMENTATION FAILURE',
  hook: 'A parenting program runs at three sites. Midway through, nobody\'s sure it\'s being delivered the way it was designed.',
  brief: n => `Observers rated session fidelity (% of required components delivered) for ${n} sessions at each of three existing sites while the program was running.`,
  rq: 'Does delivery fidelity differ across the three sites?', iv: 'site (Eastgate, Riverside, Hillcrest), pre-existing', dv: 'fidelity (% of components delivered)',
  cfg: { names: ['Eastgate', 'Riverside', 'Hillcrest'], dv: 'fidelity %', dvShort: 'fidelity', mu: 72, sd: 12, lo: 0, hi: 100, lowerBetter: false }, claim: 'the sites deliver it differently', confound: 'staffing, training or the families each site serves',
  kask: 'We\'re halfway in. I don\'t need "did it work" yet, I need "is it even happening."', tull: 'Checking delivery while a program runs is its own kind of evaluation. Name it.',
  impact: { sigGood: 'You found the site that was drifting. It got retraining mid-program, in time to matter.', nullGood: 'Fidelity was consistent across sites, and the program kept running as designed.', missed: 'A drifting site went unnoticed, and its families got a watered-down program.', falseAlarm: 'You flagged a site that was fine. Its staff got pulled for retraining they didn\'t need.' } });
add({ id: 'reentry', lv: 4, test: 'chi', design: 'corr', eval: 'needs', title: 'What Do They Actually Need?', code: 'REENTRY/24', threat: 'PLANNING',
  hook: 'The county has grant money for people leaving jail. Before building anything, someone asked: build WHAT?',
  brief: n => `Before designing any program, the county surveyed ${n} recently released adults (under 30 vs. 30+) about whether mental health care was their top unmet need (yes/no).`,
  rq: 'Is age group associated with naming mental health care as the top need?', iv: 'age group (under 30 vs. 30+)', dv: 'mental health = top need (yes/no)',
  cfg: { rows: ['Under 30', '30 and over'], cols: ['Top need: MH care', 'Other top need'], base: 0.35, gapSign: 1 }, claim: 'younger people need MH care more', confound: 'other differences between age groups, like housing or family support',
  kask: 'Nothing\'s built yet. I want to know what to build.', tull: 'Figuring out gaps before designing a program is its own kind of evaluation. Name it.',
  impact: { sigGood: 'You found a real age difference. The program was designed with a youth mental-health track from day one.', nullGood: 'No age difference. The county built one mental-health pathway for everyone.', missed: 'A real difference was missed, and the program fit nobody well.', falseAlarm: 'You reported a difference that wasn\'t there, and the county built an age split it didn\'t need.' } });
add({ id: 'costpath', lv: 4, test: 'tind', design: 'exp', eval: 'ce', title: 'Cheaper by the Dozen', code: 'HMO-WEST/25', threat: 'BUDGET CUTS',
  hook: 'An insurer wants to replace individual therapy with group therapy. It\'s cheaper. But cheaper at what?',
  brief: n => `${n} clients per group were randomly assigned to group or individual therapy for depression. Group costs $480 per client; individual costs $1,400. Improvement was measured in PHQ-9 points.`,
  rq: 'Does improvement differ between group and individual therapy?', iv: 'format (group vs. individual)', dv: 'improvement in PHQ-9 points (higher = better)',
  cfg: { names: ['Group', 'Individual'], dv: 'PHQ-9 improvement', dvShort: 'improvement', mu: 7, sd: 3.5, lo: -5, hi: 22, lowerBetter: false, sign: -1 }, claim: 'format matters', costs: [480, 1400],
  kask: 'Finance wants a number: dollars per point of improvement.', tull: 'Outcomes in symptom points, costs in dollars. That\'s a specific kind of analysis.',
  impact: { sigGood: 'Your cost-per-point math drove the decision: group as the default, with individual for clients who need it.', nullGood: 'Outcomes were similar, so the cheaper option won the cost-effectiveness case.', missed: 'A real outcome difference was missed, and the insurer chose on price alone.', falseAlarm: 'A "difference" that wasn\'t real skewed the cost math, and the insurer paid for it.' } });

// ===== Clearance 5 =====
add({ id: 'neurobloom', lv: 5, test: 'tind', design: 'exp', title: 'The NeuroBloom Dossier', code: 'NEUROBLOOM/26', threat: 'SCIENTIFIC FRAUD',
  hook: 'NeuroBloom\'s press release says its supplement "significantly improves focus." A whistleblower says there\'s more to the story.',
  brief: n => `The whistleblower\'s files show NeuroBloom randomly assigned ${n} people per group to the supplement or placebo, measured 12 different outcomes, and published only the one that hit: focus.`,
  rq: 'Does the supplement improve focus, and does the claim survive 12 tests?', iv: 'supplement vs. placebo', dv: 'focus score (the 1 of 12 outcomes reported)',
  cfg: { names: ['NeuroBloom', 'Placebo'], dv: 'focus score', dvShort: 'focus', mu: 50, sd: 10, lo: 0, hi: 100, lowerBetter: false, n: 40, d: 0.5 }, forceP: [0.006, 0.045], claim: 'the supplement works',
  special: R => [Q('audit', 'They tested 12 outcomes and reported 1. With a Bonferroni correction, is the focus result significant?', `No. The corrected α = .05 / 12 ≈ .004, and ${fp(R.p)} doesn't clear it.`,
    [['Yes. p < .05 is the rule, no matter how many tests were run.', 'Running 12 tests at α = .05 gives roughly a 46% chance of at least one false positive.'], ['Yes. More tests mean more data, so it\'s more reliable.', 'More tests mean more chances for a fluke. That\'s the multiple comparisons problem.']], 'Many tests → correct α, or expect flukes.')],
  kask: 'If this is p-hacking, it\'s the story of the year. If it\'s not, we just defamed a company.', tull: 'Count the tests, not just the one result they showed you.',
  impact: { sigGood: 'Your audit stood. NeuroBloom had to retract the "significant" claim after the correction.', nullGood: 'Nothing held even before correction. The claim was retracted.', missed: 'You let the cherry-picked result stand. The press release ran unchallenged.', falseAlarm: 'You endorsed a cherry-picked fluke, and MINDWORKS\' name is on the supplement bottle.' } });
add({ id: 'hiretest', lv: 5, test: 'corr', design: 'corr', title: 'The Hiring Test Audit', code: 'PSYCHO-MET/27', threat: 'PSYCHOMETRIC AUDIT',
  hook: 'A police department says its entrance test "barely predicts performance" and wants to drop it. The test publisher is furious.',
  brief: n => `The department correlated entrance-test scores with supervisor performance ratings for ${n} officers. Only applicants who scored in the top 30% were ever hired.`,
  rq: 'How well does the entrance test predict job performance?', iv: 'none manipulated: test score and performance measured', dv: 'test score and performance rating',
  cfg: { xs: 'test score', ys: 'performance', xl: 'Entrance test (hired only)', yl: 'Performance rating' }, xs: 'test score', ys: 'performance', claim: 'the test predicts performance', confound: 'a restricted range of scores',
  gen: (r, lv) => { const all = B.biv(r, 400, r.pick([0.45, 0.55, 0.6]), 60, 12, 50, 10, 20, 100, 10, 90); const cut = all.x.slice().sort((a, b) => a - b)[Math.floor(all.x.length * 0.7)]; const idx = all.x.map((v, i) => i).filter(i => all.x[i] >= cut).slice(0, r.int(35, 60)); return { xy: { x: idx.map(i => all.x[i]), y: idx.map(i => all.y[i]) }, fullR: S.pearson(all.x, all.y).r }; },
  special: (R, t) => [Q('audit', 'Only top scorers were hired. What does that do to this r?', `It probably UNDERESTIMATES the test's validity: restricted range shrinks r (the full applicant pool would likely show a stronger correlation, around r = ${noZero(t._fullR)}).`,
    [['It inflates r, making the test look better than it is.', 'Restriction of range usually shrinks r, not inflates it.'], ['Nothing. Restriction of range affects means, not correlations.', 'Correlations depend on variability. Cut the range and r drops.']], 'Restricted range → attenuated r.')],
  kask: 'If the test works and they drop it, that\'s on us. If it doesn\'t, we keep a useless gate.', tull: 'Ask yourself who is missing from this dataset.',
  impact: { sigGood: 'You caught the restricted range. The department kept the test and commissioned a full-range validity study.', nullGood: 'The hired-only data showed little, and your restriction-of-range note kept the department from dropping a test that may well work.', missed: 'You let them drop the test, based on a shrunken r.', falseAlarm: 'You called a relationship that wasn\'t there even in the hired sample.' } });
add({ id: 'multisite', lv: 5, test: 'fact', design: 'fact', eval: 'outcome', title: 'Two Cities, One Program', code: 'MULTI-SITE/28', threat: 'NATIONAL ROLLOUT',
  hook: 'A federal agency wants to roll a school counseling program out nationwide based on a two-site trial.',
  brief: n => `Within an urban and a rural district, ${n} students per cell were randomly assigned to the program or usual care. The outcome was end-of-year wellbeing (higher = better).`,
  rq: 'Does the program improve wellbeing, and does that depend on the site?', iv: 'program (Program vs. Usual care) × site (Urban vs. Rural)', dv: 'wellbeing (higher = better)',
  cfg: { aNames: ['Program', 'Usual care'], bNames: ['Urban', 'Rural'], aLabel: 'Program', bLabel: 'Site', dv: 'wellbeing', mu: 50, sd: 9, lo: 0, hi: 100, lowerBetter: false, n: 20, pattern: null }, aNames: ['Program', 'Usual care'], bNames: ['Urban', 'Rural'], aLabel: 'Program', bLabel: 'Site', claim: 'the program works everywhere', iv: 'program and site',
  pattern: r => r.pick(['spread', 'spread', 'crossover', 'mainA']),
  kask: 'Washington wants "it works." I want to know WHERE it works.', tull: 'Multi-site: the question is whether one answer fits both places.',
  impact: { sigGood: 'You read the site effect right, and the rollout went where the evidence supported it.', nullGood: 'No effects anywhere. The national rollout was paused.', missed: 'You missed where it worked, and the program was killed everywhere.', falseAlarm: 'You declared a national win on an effect that wasn\'t there.' } });
add({ id: 'baseline', lv: 5, test: 'tind', design: 'quasi', title: 'The Severity Gap', code: 'CITY-MH/29', threat: 'HIDDEN CONFOUND',
  hook: 'Northside is back with a new protocol and a new brag: "our clients end up less depressed."',
  brief: n => `Post-treatment depression scores for ${n} clients at each clinic: Northside (new protocol) vs. Southside (usual). Nobody was randomly assigned. The intake files show Northside clients started out much less severe.`,
  rq: 'Do post-treatment depression scores differ between clinics, and does that mean anything?', iv: 'clinic (pre-existing)', dv: 'post-treatment depression (lower = better)',
  cfg: { names: ['Northside', 'Southside'], dv: 'depression', dvShort: 'depression', mu: 16, sd: 5, lo: 0, hi: 40, lowerBetter: true, d: 0, shift: -3.5 },
  baseline: [11.2, 17.8], claim: 'the protocol works', confound: 'baseline severity: Northside clients started less depressed',
  special: (R, t) => [Q('audit', `Intake depression averaged ${t.baseline[0]} at Northside vs ${t.baseline[1]} at Southside. What's the right move?`, 'Treat baseline severity as a confound: compare change scores or use ANCOVA with intake as a covariate, and ideally randomize next time.',
    [['Ignore intake. Only post-treatment scores matter.', 'If groups start different, ending different proves nothing about the protocol.'], ['Use a stricter p-value cutoff.', 'A stricter α doesn\'t fix a confound. The design problem stays.']], 'Unequal starting points = confound.')],
  kask: 'They\'re printing brochures. Tell me if I should stop the presses.', tull: 'Look at where each group started, not just where it finished.',
  impact: { sigGood: 'The gap was real, but you traced it to baseline severity. The brochures were pulled, and an ANCOVA showed the protocol adds little.', nullGood: 'No difference, and you flagged the baseline imbalance for the next study.', missed: 'You misread the result, and the confound went unchallenged.', falseAlarm: 'You credited the protocol for a difference that started before treatment.' } });

export const CASES = T;
export const caseById = id => T.find(t => t.id === id);

// generate a playable case from a template + seed
export function makeCase(t, seed, lv) {
  let s = seed;
  for (let tries = 0; tries < 60; tries++, s += 7919) {
    const r = S.rng(s);
    let R;
    const L = Math.max(lv, t.lv);
    if (t.test === 'tind') R = B.buildTind(r, L, t.cfg);
    else if (t.test === 'tpair') R = B.buildPair(r, L, t.cfg);
    else if (t.test === 't1' || t.test === 'z1') R = B.buildOne(r, L, t.cfg);
    else if (t.test === 'anova1') R = B.buildAnova(r, L, t.cfg);
    else if (t.test === 'rm') R = B.buildRM(r, L, t.cfg);
    else if (t.test === 'fact') R = B.buildFact(r, L, { ...t.cfg, pattern: t.pattern ? t.pattern(r) : t.cfg.pattern || undefined });
    else if (t.test === 'corr') { const g = t.gen ? t.gen(r, L) : {}; R = B.buildCorr(r, L, { ...t.cfg, ...g }); if (g.fullR) t._fullR = g.fullR; }
    else if (t.test === 'reg') R = B.buildReg(r, L, t.cfg);
    else if (t.test === 'mreg') R = B.buildMReg(r, L, t.cfg);
    else if (t.test === 'chi') R = B.buildChi(r, L, t.cfg);
    if (t.forceP && !(R.p >= t.forceP[0] && R.p <= t.forceP[1])) continue;
    if (t.id === 'hiretest' && !(R.res.r > 0.05 && R.res.r < t._fullR - 0.12)) continue;
    const boss = bossQuestions(R, t, L);
    const rr = S.rng(s + 1);
    boss.forEach(q => { q.opts = rr.shuffle(q.opts); });
    const designOpts = rr.shuffle([t.design, ...rr.shuffle(Object.keys(DESIGNS).filter(k => k !== t.design)).slice(0, 3)]);
    const why = WHY[t.test], whyOpts = rr.shuffle([{ t: why.ok, ok: true }, ...why.traps.map(x => ({ t: x, ok: false }))]);
    const evalOpts = t.eval ? rr.shuffle(Object.keys(EVAL)) : null;
    let costLine = null;
    if (t.costs) {
      const gain = [R.res.A.m, R.res.B.m].map(x => Math.max(0.1, x));
      costLine = { a: t.costs[0] / gain[0], b: t.costs[1] / gain[1], names: t.cfg.names };
      boss[boss.length - 1] = Q('evaltype', `Group costs $${t.costs[0]} per client (avg improvement ${f2(R.res.A.m, 1)} points); individual costs $${t.costs[1]} (${f2(R.res.B.m, 1)} points). Cost per point improved?`,
        `Group ≈ $${Math.round(costLine.a)} per point vs individual ≈ $${Math.round(costLine.b)} per point, so group is more cost-effective${R.sig ? ', though individual gets more improvement per client' : ''}.`,
        [[`Individual, because it costs more, so it must work better.`, 'Price isn\'t outcome. Divide cost by improvement.'], [`Convert the symptom points to dollars first. This is cost-benefit analysis.`, 'Keeping outcomes in natural units (points) is cost-EFFECTIVENESS. Cost-benefit turns outcomes into dollars.']], 'Cost-effectiveness = dollars per unit of outcome.');
      boss[boss.length - 1].opts = rr.shuffle(boss[boss.length - 1].opts);
    }
    return { t, seed: s, lv: L, R, boss, designOpts, whyOpts, evalOpts, costLine };
  }
  return null;
}

// ---------- picking the next case (spaced + weak-spot weighted) ----------
export function skillsFor(t) {
  const base = [t.test, 'design'];
  const extra = { tind: ['effect'], tpair: ['effect', 'causal'], t1: ['effect', 'causal'], z1: ['causal'], anova1: ['posthoc', 'effect'], corr: ['causal'], chi: ['causal', 'assump'], rm: ['assump', 'causal'], fact: ['interact'], reg: ['causal'], mreg: [], };
  const s = [...base, ...(extra[t.test] || [])];
  if (t.eval) s.push('evaltype');
  if (t.lv >= 5) s.push('audit');
  if (t.lv >= 4) s.push('power');
  return s;
}
export function pickNext(save, lv, r) {
  const recent = save.recent || [];
  const avail = T.filter(t => t.lv <= lv && !recent.slice(-3).includes(t.id));
  const w = avail.map(t => {
    let wt = t.lv === lv ? 3 : t.lv === lv - 1 ? 1.5 : 0.7;
    const sk = skillsFor(t).filter(k => SKILLS[k] && SKILLS[k].lv <= lv);
    let weak = 0;
    sk.forEach(k => { const s = save.skills[k]; const b = s ? s.b : 0; weak += (3 - Math.min(3, b)) * 0.5; if (s && s.seen && save.cases - (s.last || 0) >= [1, 2, 4, 7, 12, 20][Math.min(5, b)]) weak += 0.6; });
    if (!(save.played || {})[t.id]) wt += 1.5;
    return wt * (1 + weak);
  });
  let x = r() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < avail.length; i++) { x -= w[i]; if (x <= 0) return avail[i]; }
  return avail[0];
}
export const LEVEL_SKILLS = lv => Object.keys(SKILLS).filter(k => SKILLS[k].lv === lv);
