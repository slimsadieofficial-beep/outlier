/* Her Wing 8 questions (exact), then the adapter. */
const SV_QUESTIONS_WING8 = [
  {
    id: "w8_q1",
    type: "mcq",
    prompt: "One lens tests whether a result defies chance under the null; the other asks whether a client's life actually changed. Separate statistical from clinical significance and read Cohen's d benchmarks.",
    options: [
      "Statistical significance means the difference is meaningful in clients’ real lives; Cohen’s d small = 0.2, medium = 0.5, large = 0.8",
      "Statistical significance tests the result under the null hypothesis, whereas clinical significance means the change is meaningful in clients’ real lives; Cohen’s d small = 0.2, medium = 0.5, large = 0.8",
      "They are identical when sample size exceeds 100",
      "Cohen’s d ranges from −1.00 to +1.00 like Pearson’s r"
    ],
    answer: 1
  },
  {
    id: "w8_q2",
    type: "mcq",
    prompt: "Lincoln and Guba forged four seals to verify trustworthiness when qualitative field notes replace numbers. Name their four criteria.",
    options: [
      "Reliability, validity, power, and alpha",
      "Credibility, transferability, dependability, and confirmability",
      "Internal validity, external validity, attrition, and maturation",
      "Nominal, ordinal, interval, and ratio"
    ],
    answer: 1
  },
  {
    id: "w8_q3",
    type: "mcq",
    prompt: "An investigator compares last year's placement records across two existing agencies—one peer-run, one counselor-led—without assigning anyone or pulling a single lever. Name this design.",
    options: [
      "True experimental design",
      "Ex-post-facto (causal-comparative) design",
      "Single-subject A-B-A design",
      "Meta-analysis",
      "Solomon four-group design"
    ],
    answer: 1
  },
  {
    id: "w8_q4",
    type: "matching",
    prompt: "Six evidence tags hang on Dr. Rook's precinct board. Match each research bias or statistical measure to its exact meaning:",
    pairs: [
      { left: "Halo Effect", right: "Tendency for an early impression of a person to influence later ratings (positively or negatively)" },
      { left: "Observer Bias", right: "Tendency of researchers to see, hear, and remember what they want to" },
      { left: "Placebo", right: "Control treatment giving subjects the same attention as the experimental group to reduce Hawthorne/Rosenthal effects" },
      { left: "Biserial Correlation", right: "Correlation coefficient used when one variable is continuous and the other is dichotomous" },
      { left: "Spearman Rho", right: "Rank-order correlation used when variable values are reported in ranks rather than continuous scores" },
      { left: "Heteroscedasticity", right: "Fan-like distribution where one end of scores has more variability than the other" }
    ]
  },
  {
    id: "w8_q5",
    type: "mcq",
    prompt: "File 48: A twelve-year-old erupts in four to five severe verbal storms per week at home and school for a full year, smoldering with chronic irritability between outbursts. Which DSM-5-TR diagnosis fits?",
    options: [
      "Bipolar I disorder",
      "Disruptive mood dysregulation disorder (DMDD)",
      "Borderline personality disorder",
      "Generalized anxiety disorder"
    ],
    answer: 1
  },
  {
    id: "w8_q6",
    type: "mcq",
    prompt: "A file records PTSD first, followed three years later by severe Major Depressive Disorder with no substance use involved. How are two co-existing psychiatric diagnoses properly labeled?",
    options: ["Co-occurring disorders", "Comorbid diagnoses", "Dual diagnosis", "Rule-out diagnoses"],
    answer: 1
  },
  {
    id: "w8_q7",
    type: "mcq",
    prompt: "Before opening a manualized treatment protocol in evidence-based practice, what must come first—and what does program fidelity demand?",
    options: [
      "Begin with a comprehensive assessment (formal assessments + clinical interviews) to establish a diagnosis; fidelity means adhering to the manual’s step-by-step modules",
      "Select the manualized treatment first, then diagnose afterward; fidelity means modifying modules freely",
      "Conduct a summative program evaluation first; fidelity means client confidentiality",
      "Skip assessment and rely on unstructured intuition"
    ],
    answer: 0
  },
  {
    id: "w8_q8",
    type: "mcq",
    prompt: "A researcher tests whether therapist gender (2 levels) and training model (3 levels) interact to shift two outcomes at once—client self-esteem and locus of control. Which statistical engine handles both dependent variables together?",
    options: ["One-way ANOVA", "Factorial ANOVA", "MANOVA (Multivariate Analysis of Variance)", "Chi-square"],
    answer: 2
  },
  {
    id: "w8_q9",
    type: "mcq",
    prompt: "Three of these threats distort what happens inside the lab; one only threatens whether results survive outside the Institute's walls. Which threatens external validity alone?",
    options: ["Ecological validity", "Instrumentation", "Selection of subjects", "Experimenter bias"],
    answer: 0
  },
  {
    id: "w8_q10",
    type: "mcq",
    prompt: "Tightening the alarm threshold from alpha = .05 to .01 guards against false positives (Type I), yet casts a longer shadow elsewhere. What happens to Type II error and statistical power?",
    options: [
      "Type II error decreases; statistical power increases",
      "Type II error increases; statistical power may decrease",
      "Both Type I and Type II errors drop to zero",
      "Type II error stays unchanged; only sample size affects it",
      "Statistical power doubles automatically"
    ],
    answer: 1
  },
  {
    id: "w8_q11",
    type: "mcq",
    prompt: "Why does a Solomon four-group design split subjects into two pretested groups and two un-pretested groups behind the glass?",
    options: [
      "To eliminate the need for random assignment",
      "To test whether the pretest itself sensitizes participants or interacts with the treatment",
      "To convert nominal data into interval data",
      "To replace qualitative focus groups"
    ],
    answer: 1
  },
  {
    id: "w8_q12",
    type: "matching",
    prompt: "Seven measurement rulers and evaluation tags lie inside File 00. Match each statistical or evaluation term to its definition:",
    pairs: [
      { left: "Nominal Scale", right: "Numbers represent categories or qualities only (e.g., gender)" },
      { left: "Interval Scale", right: "Equal units between numbers, but no true zero (e.g., standardized test scores, Fahrenheit)" },
      { left: "Ratio Scale", right: "Scale with equal units AND a true zero, allowing ratio comparisons (e.g., weight)" },
      { left: "Chi-Square", right: "Nonparametric test comparing observed vs. expected frequencies for nominal/categorical data" },
      { left: "Wilcoxon Signed-Rank Test", right: "Nonparametric test for two correlated/matched samples when scores are not normally distributed" },
      { left: "Formative Evaluation", right: "Ongoing \"process\" evaluation measuring how well a technique or program part is working" },
      { left: "Summative Evaluation", right: "End-of-cycle \"product\" evaluation determining whether overall program goals were met" }
    ]
  },
  {
    id: "w8_q13",
    type: "mcq",
    prompt: "A twenty-eight-year-old carries uncontrollable worry for a full year alongside restlessness, fatigue, and a blank mind. Under DSM-5-TR Criterion C for Generalized Anxiety Disorder, how many associated symptoms are required for an adult versus a child?",
    options: [
      "1 for adults; 1 for children",
      "3 for adults; 1 for children",
      "4 for adults; 2 for children",
      "6 for adults; 3 for children"
    ],
    answer: 1
  },
  {
    id: "w8_q14",
    type: "mcq",
    prompt: "A subject who once met criteria for Major Depressive Disorder has walked under an unbroken gray cloud for over two years with no manic or hypomanic peaks. Name the diagnosis.",
    options: [
      "Adjustment disorder",
      "Bipolar II disorder",
      "Persistent depressive disorder",
      "Disruptive mood dysregulation disorder"
    ],
    answer: 2
  }
];

/* ---- adapter (Claude): places her questions as extra rounds ----
   DSM questions -> Case File rooms (Wing 8). Research/statistics questions -> the Institute's
   research rooms (Wing 1), where those topics live. matching -> one round per pair. */
(function(){
  const Q={};SV_QUESTIONS_WING8.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    /* Case Files (DSM) */
    interviewroom:[mcq(Q.w8_q7)],
    lineup:       [mcq(Q.w8_q6)],
    planelineup:  [mcq(Q.w8_q5)],
    durationhall: [mcq(Q.w8_q13),mcq(Q.w8_q14)],
    /* Institute research rooms */
    power:   [mcq(Q.w8_q1),mcq(Q.w8_q10)],
    bridge:  [mcq(Q.w8_q2)],
    jfile:   [mcq(Q.w8_q3),mcq(Q.w8_q11)],
    watched: [pair(Q.w8_q4,0),pair(Q.w8_q4,1)],
    wheel:   [pair(Q.w8_q4,2),mcq(Q.w8_q9)],
    corr:    [pair(Q.w8_q4,3),pair(Q.w8_q4,4)],
    core:    [pair(Q.w8_q4,5)],
    court:   [mcq(Q.w8_q8),pair(Q.w8_q12,3)],
    sorting: [pair(Q.w8_q12,0),pair(Q.w8_q12,2)],
    normline:[pair(Q.w8_q12,1)],
    sea:     [pair(Q.w8_q12,4)],
    streams: [pair(Q.w8_q12,5),pair(Q.w8_q12,6)]
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room],false);
})();
