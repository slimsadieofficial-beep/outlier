/* Her research + exam pack (exact), then the adapter. */
const BTG_RESEARCH_EXAM_PACK = {
  mirrorRiddles: {
    "Solomon Four-Group Design": "Two rooms take the pretest, two step in blind—only then can you tell if the first question taught them the answer.",
    "Mediator vs. Moderator Variable": "One is the middle gear carrying the force from lever to door; the other is the dimmer switch changing how hard that force hits.",
    "Regression Artifact / Statistical Regression": "Pick only the tallest spikes from yesterday's storm, and tomorrow's ruler pulls them halfway back to the floor.",
    "Ecological Validity": "A bridge that holds inside Booth 4's sterile glass can still snap the moment you build it in the rain.",
    "Item Response Theory (IRT)": "Not every rung on the ladder carries the same weight—some test how high you can climb, others expose who is guessing in the dark.",
    "Differential Item Functioning (DIF)": "Two climbers reach the exact same height on the wall, yet one side's footholds are greased by the language on the plaque.",
    "Criterion-Related Validity (Concurrent vs. Predictive)": "One key opens the lock right now in front of the glass; the other key proves whether the door will still open six months down the hall.",
    "Construct Validity (Convergent vs. Discriminant)": "Like-colored beams should merge into one bright stripe, while unrelated shadows must stay cleanly apart.",
    "Standard Error of Estimate (SEE)": "Every forecast line drawn across the scatter plot carries a fog band—the weaker the correlation, the wider the mist.",
    "Factor Analysis": "Forty tangled wires enter the patchbay, yet only three master conduits actually power the wall.",
    "Cronbach's Alpha vs. KR-20": "One checks internal harmony when answers span a sliding scale; the other checks consistency when every switch is strictly pass or fail.",
    "Meta-Analysis": "Stack forty separate case files onto one brass scale—each weighted by its crowd size—to read the single true effect size.",
    "Type I vs. Type II Error Power Balance": "Tighten the alarm until no false shadow ever trips it, and you risk sleeping straight through the real breach.",
    "Likert vs. Semantic Differential Scale": "One asks how strongly you agree with a line on the wall; the other slides a marker between two opposite poles.",
    "Comprehensive Integration (The Exam Room)": "Eight wings, eight lenses, one desk—every red thread you logged on the glass leads back to your own intake file."
  },

  questions: [
    {
      id: "re_q1",
      area: "The Control Room",
      type: "mcq",
      prompt: "Four groups enter the Control Room: two take the baseline pretest, two enter cold. Which threat to internal validity does a Solomon four-group design specifically isolate that a standard pretest-posttest control group design cannot?",
      options: [
        "Pretest sensitization (interaction between testing and the treatment)",
        "Instrumentation decay across raters",
        "Differential attrition in longitudinal panels",
        "Hawthorne reactivity to one-way mirrors"
      ],
      answer: 0
    },
    {
      id: "re_q2",
      area: "The Control Room",
      type: "mcq",
      prompt: "In Booth 4's patchbay, an intervention only reduces panic when a client's social support is low, whereas high social support buffers the effect completely. Which role is social support playing?",
      options: ["Mediating variable", "Moderating variable", "Confounding criterion", "Dependent covariate"],
      answer: 1
    },
    {
      id: "re_q3",
      area: "The Control Room",
      type: "mcq",
      prompt: "When participants cannot be randomly assigned to existing clinical wings, which quasi-experimental design uses multiple pre- and post-observations over time to detect whether an intervention shifts the slope or level of a trend?",
      options: [
        "Interrupted time-series design",
        "Cross-sectional survey design",
        "Posttest-only randomized block design",
        "Correlational panel design"
      ],
      answer: 0
    },
    {
      id: "re_q4",
      area: "The Second Study",
      type: "mcq",
      prompt: "A counselor selects a sample by asking initial interviewees to refer other hidden survivors from the same network until the sample grows. Which nonprobability sampling method is being used?",
      options: ["Stratified random sampling", "Snowball sampling", "Systematic interval sampling", "Cluster probability sampling"],
      answer: 1
    },
    {
      id: "re_q5",
      area: "The Second Study",
      type: "mcq",
      prompt: "In a skewed distribution where a few extreme outliers pull the mean far to the right, which measure of central tendency and spread best resists distortion?",
      options: [
        "Mean and standard deviation",
        "Median and interquartile range (IQR)",
        "Mode and total range",
        "Geometric mean and variance"
      ],
      answer: 1
    },
    {
      id: "re_q6",
      area: "The Second Study",
      type: "matching",
      prompt: "Six research anomalies sit logged on the Second Study's dusk-violet console. Match each threat or concept to its exact mechanism:",
      pairs: [
        { left: "Statistical Regression", right: "Extreme pretest scorers moving closer to the group mean on retesting due to measurement error" },
        { left: "History Threat", right: "An external event occurring between pretest and posttest that alters outcomes alongside treatment" },
        { left: "Maturation Threat", right: "Natural biological or psychological changes in participants over time independent of treatment" },
        { left: "Diffusion of Treatment", right: "Control group participants learning about or adopting elements of the experimental intervention" },
        { left: "Compensatory Rivalry (John Henry Effect)", right: "Control group working harder specifically to outperform the experimental group" },
        { left: "Demand Characteristics", right: "Cues in the research setting that signal the hypothesis and alter participant behavior" }
      ]
    },
    {
      id: "re_q7",
      area: "The Instrument Room",
      type: "mcq",
      prompt: "Dr. Marlowe's new intake scale correlates strongly (r = .78) with an established depression scale, while showing near-zero correlation (r = .06) with a spatial-reasoning test. Which two forms of construct validity are demonstrated?",
      options: [
        "Face validity and content validity",
        "Convergent validity and discriminant validity",
        "Concurrent validity and predictive validity",
        "Internal consistency and split-half reliability"
      ],
      answer: 1
    },
    {
      id: "re_q8",
      area: "The Instrument Room",
      type: "mcq",
      prompt: "Which reliability coefficient is specifically designed for dichotomous (right/wrong, yes/no) test items rather than multi-point Likert items?",
      options: ["Kuder-Richardson Formula 20 (KR-20)", "Pearson product-moment r", "Spearman-Brown prophecy formula", "Cohen's kappa"],
      answer: 0
    },
    {
      id: "re_q9",
      area: "The Instrument Room",
      type: "mcq",
      prompt: "On an assessment with a standard deviation of 15 and reliability of r = .84, the Standard Error of Measurement (SEM) equals 6. If a client scores 100, what is the approximate 95% confidence interval around their true score?",
      options: ["94 to 106", "88 to 112", "85 to 115", "97 to 103"],
      answer: 1
    },
    {
      id: "re_q10",
      area: "The Psychometrician",
      type: "mcq",
      prompt: "In Item Response Theory (IRT), what do the 'a' parameter and 'b' parameter on an item characteristic curve represent?",
      options: [
        "a = item discrimination; b = item difficulty",
        "a = item difficulty; b = pseudo-guessing",
        "a = norm percentile; b = standard error",
        "a = reliability coefficient; b = cut-score bias"
      ],
      answer: 0
    },
    {
      id: "re_q11",
      area: "The Psychometrician",
      type: "mcq",
      prompt: "When two examinees of equal underlying ability from different cultural backgrounds have significantly different probabilities of answering a test item correctly, the item exhibits:",
      options: [
        "Differential Item Functioning (DIF)",
        "Ipsative scoring bias",
        "Ceiling attenuation",
        "Speeded test variance"
      ],
      answer: 0
    },
    {
      id: "re_q12",
      area: "The Psychometrician",
      type: "matching",
      prompt: "Six psychometric ledgers lie open on the oxblood table. Match each test-construction concept to its exact role:",
      pairs: [
        { left: "Table of Specifications", right: "Blueprint grid ensuring content validity by mapping test items across content domains and cognitive levels" },
        { left: "Spearman-Brown Formula", right: "Estimates how reliability changes when a test is lengthened or shortened" },
        { left: "Ipsative Scoring", right: "Forced-choice format comparing a person's traits against themselves rather than a norm group" },
        { left: "Standard Error of Estimate (SEE)", right: "Margin of error when predicting a criterion score Y from a predictor score X" },
        { left: "Factor Analysis", right: "Statistical procedure reducing many observed items into underlying latent dimensions" },
        { left: "Cohen's Kappa", right: "Inter-rater agreement statistic for categorical ratings that corrects for chance agreement" }
      ]
    },
    {
      id: "re_q13",
      area: "The Exam Room",
      type: "mcq",
      prompt: "In the Exam Room, a counselor suspects a 15-year-old client is experiencing acute suicidal intent with a specific plan, while the client begs the counselor not to tell her parents. Balancing autonomy, beneficence, and nonmaleficence, what is the required ethical action?",
      options: [
        "Maintain strict confidentiality to preserve therapeutic trust and adolescent autonomy",
        "Breach confidentiality as needed to protect the client's life, involve guardians/crisis supports, and document rationale",
        "Wait until the next scheduled session to reassess intent before notifying anyone",
        "Obtain a subpoena before contacting the client's emergency contact"
      ],
      answer: 1
    },
    {
      id: "re_q14",
      area: "The Exam Room",
      type: "mcq",
      prompt: "A program evaluator combines effect sizes across 32 randomized counseling studies using standardized mean differences and finds an overall weighted d = 0.68. Which method was used, and how large is the effect?",
      options: [
        "Factor analysis; small effect",
        "Meta-analysis; moderate-to-large effect",
        "Path analysis; negligible effect",
        "Single-subject reversal; clinically insignificant"
      ],
      answer: 1
    },
    {
      id: "re_q15",
      area: "The Exam Room",
      type: "mcq",
      prompt: "During an intake in Booth 4, a bilingual client's symptoms look like disorganized thought in English but reflect culturally normative spiritual expressions when assessed in her primary language using the Cultural Formulation Interview. Which error was narrowly avoided?",
      options: [
        "Pathologizing cultural variations (cultural encapsulation / diagnostic bias)",
        "Type II statistical error",
        "Criterion contamination",
        "Ipsative ceiling effect"
      ],
      answer: 0
    }
  ],

  btgAnchorRooms: [
    {
      id: "btg_controlroom",
      area: "The Control Room",
      bg: "controlroom",
      mechId: "pzValveRoute",
      promptClue: "SOLOMON FOUR-GROUP VALVE: Route steam only through the two un-pretested arms to isolate treatment from testing.",
      pieces: [
        { label: "Pretest Sensitization Check", correct: true },
        { label: "Matched-Pair Attrition", correct: false },
        { label: "Double-Blind Placebo", correct: false },
        { label: "Cross-Sectional Norm", correct: false }
      ],
      questionIds: ["re_q1", "re_q2"],
      redObject: { id: "red_cr_patch", name: "Crimson Patch-Bay Jumper", log: "Booth 4 Note: The control group wasn't behind the glass—they were running the console." },
      echoClip: "Two groups entered blind. Only they know whether the room changed them or the questions did."
    },
    {
      id: "btg_secondstudy",
      area: "The Second Study",
      bg: "mediatorloop",
      mechId: "pzTetherLead",
      promptClue: "MEDIATOR VS. MODERATOR: Snip the false direct wire; route force through the middle gear.",
      pieces: [
        { label: "Mediating Mechanism", correct: true },
        { label: "Spurious Outlier", correct: false },
        { label: "Nominal Covariate", correct: false },
        { label: "Floor Attenuation", correct: false }
      ],
      questionIds: ["re_q4", "re_q5"],
      redObject: { id: "red_ss_spool", name: "Crimson Outlier Spool", log: "Booth 4 Note: Every extreme score on the second study pulled back toward 04:17." },
      echoClip: "Nothing moves from A to C without turning the gear in the middle."
    },
    {
      id: "btg_instrumentroom",
      area: "The Instrument Room",
      bg: "scoresafe",
      mechId: "pzIrisLock",
      promptClue: "CONVERGENT & DISCRIMINANT VAULT: Align the inner ring with matching constructs and lock out unrelated noise.",
      pieces: [
        { label: "Convergent + Discriminant", correct: true },
        { label: "Face + Speeded", correct: false },
        { label: "Ipsative + Nominal", correct: false },
        { label: "Split-Half + Halo", correct: false }
      ],
      questionIds: ["re_q7", "re_q8"],
      redObject: { id: "red_ir_caliper", name: "Crimson Brass Caliper", log: "Booth 4 Note: The instrument never drifted—the norm group was swapped." },
      echoClip: "True constructs gather together; false ones scatter at the door."
    },
    {
      id: "btg_psychometrician",
      area: "The Psychometrician",
      bg: "raterloop",
      mechId: "pzTurningWalkway",
      promptClue: "IRT & DIF BRIDGE: Rotate the walkway until equal-ability climbers cross without biased friction.",
      pieces: [
        { label: "Differential Item Functioning", correct: true },
        { label: "Cronbach Alpha Drift", correct: false },
        { label: "Stanine Rounding", correct: false },
        { label: "Range Restriction", correct: false }
      ],
      questionIds: ["re_q10", "re_q11"],
      redObject: { id: "red_pm_stencil", name: "Crimson Item-Bank Stencil", log: "Booth 4 Note: Item 17 was calibrated to fail anyone who spoke outside the script." },
      echoClip: "Same climb, different footing—spot which rung was tilted."
    },
    {
      id: "btg_examroom",
      area: "The Exam Room",
      bg: "examroom",
      mechId: "pzPrismSplit",
      promptClue: "FINAL SYNTHESIS PRISM: Converge Ethics, Culture, and Research beams onto the File 00 exit.",
      pieces: [
        { label: "Nonmaleficence + CFI + Fidelity", correct: true },
        { label: "Encapsulation + Type I Error", correct: false },
        { label: "Dual Role + Unpiloted Scale", correct: false },
        { label: "Passive Observation Only", correct: false }
      ],
      questionIds: ["re_q13", "re_q15"],
      redObject: { id: "red_er_key", name: "Crimson Master Scantron Key", log: "Booth 4 Final Entry: All five rooms were grading the observer, not the examinee." },
      echoClip: "Eight wings collapse into one pane. Step through."
    }
  ],

  replayRooms: [
    // The Control Room (4 rooms)
    { id: "sv_cr_1", area: "The Control Room", bg: "twinrooms", behavior: "mirrorStep", mechId: "svDualPendulum", pieces: ["Equivalent Forms", "Face Validity", "Nominal Split"], redObject: "Crimson Twin-Gear", memoryGateQuestionId: "re_q1" },
    { id: "sv_cr_2", area: "The Control Room", bg: "patchbay", behavior: "tetherPull", mechId: "svFamilyStrings", pieces: ["Interaction Effect", "Main Effect Only", "Zero Variance"], redObject: "Crimson Patch Cord", memoryGateQuestionId: "re_q2" },
    { id: "sv_cr_3", area: "The Control Room", bg: "fourrooms", behavior: "timeRewind", mechId: "svABAWallLamp", pieces: ["Interrupted Time-Series", "One-Shot Case Study", "Static Group"], redObject: "Crimson Relay Fuse", memoryGateQuestionId: "re_q3" },
    { id: "sv_cr_4", area: "The Control Room", bg: "signaldesk", behavior: "gazeStealth", mechId: "svRedWireSnip", pieces: ["Eliminate Reactivity", "Increase Demand Cues", "Force Attrition"], redObject: "Crimson Tally Counter", memoryGateQuestionId: "re_q1" },

    // The Second Study (4 rooms)
    { id: "sv_ss_1", area: "The Second Study", bg: "datacrime", behavior: "weightDrop", mechId: "svElasticRebound", pieces: ["Regression to the Mean", "Ceiling Attenuation", "Positive Skew"], redObject: "Crimson Plumb Bob", memoryGateQuestionId: "re_q6" },
    { id: "sv_ss_2", area: "The Second Study", bg: "samplingroom", behavior: "conveyorSync", mechId: "svStrataLift", pieces: ["Snowball & Stratified", "Convenience Only", "Biased Quota"], redObject: "Crimson Sample Vial", memoryGateQuestionId: "re_q4" },
    { id: "sv_ss_3", area: "The Second Study", bg: "voshearing", behavior: "cadenceKnock", mechId: "svStillnessChime", pieces: ["Median & IQR", "Mean & SD", "Raw Mode"], redObject: "Crimson Gavel Pin", memoryGateQuestionId: "re_q5" },
    { id: "sv_ss_4", area: "The Second Study", bg: "shaperoom", behavior: "beamMix", mechId: "svErrorBandWalk", pieces: ["Control Diffusion", "Ignore History", "Drop Control Arm"], redObject: "Crimson Lens Wedge", memoryGateQuestionId: "re_q6" },

    // The Instrument Room (4 rooms)
    { id: "sv_ir_1", area: "The Instrument Room", bg: "nightdesk", behavior: "springLaunch", mechId: "svCeilingStop", pieces: ["KR-20 Dichotomous", "Cronbach Likert", "Spearman Rank"], redObject: "Crimson Nib Pen", memoryGateQuestionId: "re_q8" },
    { id: "sv_ir_2", area: "The Instrument Room", bg: "report9", behavior: "shadowTrace", mechId: "svInkPebbles", pieces: ["95% CI: 88 to 112", "68% CI: 94 to 106", "Zero SEM Band"], redObject: "Crimson Blotter Stamp", memoryGateQuestionId: "re_q9" },
    { id: "sv_ir_3", area: "The Instrument Room", bg: "experttest", behavior: "beamMix", mechId: "svTriBeamStair", pieces: ["Convergent r = .78", "Criterion Contamination", "Speeded Variance"], redObject: "Crimson Tuning Fork", memoryGateQuestionId: "re_q7" },
    { id: "sv_ir_4", area: "The Instrument Room", bg: "curvegarden", behavior: "gravityInvert", mechId: "svJitterFunnel", pieces: ["Narrow SEE Band", "Widen Error Band", "Drop Reliability"], redObject: "Crimson Bell Jar", memoryGateQuestionId: "re_q9" },

    // The Psychometrician (4 rooms)
    { id: "sv_pm_1", area: "The Psychometrician", bg: "historyhall", behavior: "mirrorStep", mechId: "svBoothGlare", pieces: ["Cohen's Kappa", "Simple % Agreement", "Raw Variance"], redObject: "Crimson Archive Tag", memoryGateQuestionId: "re_q12" },
    { id: "sv_pm_2", area: "The Psychometrician", bg: "itembank", behavior: "conveyorSync", mechId: "svConveyorRhythm", pieces: ["Table of Specifications", "Unpiloted Pool", "Random Cut Score"], redObject: "Crimson Punch Card", memoryGateQuestionId: "re_q12" },
    { id: "sv_pm_3", area: "The Psychometrician", bg: "courtwall", behavior: "temperatureShift", mechId: "svClusterGlow", pieces: ["IRT a=Discrim, b=Diff", "Ipsative Norming", "Nominal Scaling"], redObject: "Crimson Seal Wax", memoryGateQuestionId: "re_q10" },
    { id: "sv_pm_4", area: "The Psychometrician", bg: "rawdata", behavior: "shadowTrace", mechId: "svHeightCutout", pieces: ["Flag DIF Bias", "Keep Biased Item", "Lower Alpha"], redObject: "Crimson Ledger Ribbon", memoryGateQuestionId: "re_q11" },

    // The Exam Room (4 rooms)
    { id: "sv_er_1", area: "The Exam Room", bg: "examroom", behavior: "tetherPull", mechId: "svRedAlarmBreak", pieces: ["Protect Life / Duty", "Hold Secret at All Cost", "Wait Until Next Week"], redObject: "Crimson Emergency Pencil", memoryGateQuestionId: "re_q13" },
    { id: "sv_er_2", area: "The Exam Room", bg: "examroom", behavior: "weightDrop", mechId: "svElevenLocks", pieces: ["Meta-Analysis d = 0.68", "Single Case N = 1", "Qualitative Memo"], redObject: "Crimson Brass Weight", memoryGateQuestionId: "re_q14" },
    { id: "sv_er_3", area: "The Exam Room", bg: "examroom", behavior: "cadenceKnock", mechId: "svGramophoneBeat", pieces: ["Use CFI in Primary Lang", "Diagnose Thought Disorder", "Ignore Cultural Context"], redObject: "Crimson Hourglass", memoryGateQuestionId: "re_q15" },
    { id: "sv_er_4", area: "The Exam Room", bg: "examroom", behavior: "mirrorStep", mechId: "svMasterBreaker", pieces: ["Integrate All 8 Wings", "Reset File 00", "Lock Booth 4"], redObject: "Crimson Booth 4 Passkey", memoryGateQuestionId: "re_q13" }
  ]
};

/* ===== adapter (Claude): wires her pack into the game. Phone system untouched. ===== */
(function(){
const P=BTG_RESEARCH_EXAM_PACK,Q={};P.questions.forEach(q=>Q[q.id]=q);
const pairGate=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length;return{q:'Which is this? '+q.pairs[i].right+'.',o:[L[i],L[(i+2)%n],L[(i+4)%n]],w:q.pairs[i].left+'.'}};
const mcqGate=q=>({q:q.prompt,o:[q.options[q.answer]].concat(q.options.filter((x,i)=>i!==q.answer))});
const GATE_PAIR={sv_ss_1:0,sv_ss_4:3,sv_pm_1:5,sv_pm_2:0};   // matching questions used as gates: which pair

/* ---- 1. Mirror riddles, by room ---- */
const RID={controlroom:['Solomon Four-Group Design'],mediatorloop:['Mediator vs. Moderator Variable'],datacrime:['Regression Artifact / Statistical Regression'],
 surveyhall:['Ecological Validity'],itembank:['Item Response Theory (IRT)'],rawdata:['Differential Item Functioning (DIF)'],scoresafe:['Criterion-Related Validity (Concurrent vs. Predictive)'],
 experttest:['Construct Validity (Convergent vs. Discriminant)'],curvegarden:['Standard Error of Estimate (SEE)'],patchbay:['Factor Analysis'],nightdesk:["Cronbach's Alpha vs. KR-20"],
 fxresearch:['Meta-Analysis'],signaldesk:['Type I vs. Type II Error Power Balance'],raterloop:['Likert vs. Semantic Differential Scale'],fxcounsel:['Comprehensive Integration (The Exam Room)']};
const out={};for(const r in RID)out[r]=RID[r].map(k=>P.mirrorRiddles[k]).filter(Boolean);SVR_RIDDLES(out);

/* ---- 2. Replay rooms: her behavior, mechId, pieces (first = right), red object and gate.
   Claude wrote the question each set of pieces answers, and the why lines. ---- */
const EXAMROOM={sv_er_1:'fxethics',sv_er_2:'fxresearch',sv_er_3:'fxculture',sv_er_4:'fxcounsel'};
const T={
 sv_cr_1:["Two versions of one test, built from the same blueprint, correlate at .88 in the same group. Which reliability?",["That's how a test looks, not reliability.","Not a reliability method."],"Equivalent (alternate) forms: two versions with the same content, correlated."],
 sv_cr_2:["In a two-way ANOVA, therapy helps women but not men. What did the study find?",["A main effect alone would hold for both groups.","There's plenty of variance here."],"An interaction: one factor's effect depends on the level of the other."],
 sv_cr_3:["Weekly panic ratings for 10 weeks before and 10 weeks after a program, with no control group. Which design?",["That's a single measurement after treatment.","That compares two intact groups once, after treatment."],"Interrupted time-series: many observations before and after, watching for a change in level or slope."],
 sv_cr_4:["Why do researchers hide the recorder and use unobtrusive measures?",["Demand cues are what they're trying to remove.","Dropout is a threat, not a goal."],"Unobtrusive measures reduce reactivity: people changing because they know they're watched."],
 sv_ss_1:["Clients picked for extreme anxiety scores improve on retest with no treatment. Why?",["That's scores bunching at the top of a test.","That's a distribution's shape, not change over time."],"Regression to the mean: extreme scores drift toward the average on retest."],
 sv_ss_2:["A study of hidden survivors grows by referral, then balances each age band at random. Which methods?",["Referral plus deliberate balancing is more than convenience.","Quota fills set numbers without chance; this balances with chance."],"Snowball sampling reaches hidden networks; stratifying keeps each band represented."],
 sv_ss_3:["A few huge outliers stretch the data. Which pair best describes center and spread?",["Both are pulled by outliers.","The mode says little about spread."],"The median and the IQR resist outliers."],
 sv_ss_4:["Control-group clients keep hearing about the new technique from treated friends. What should the researcher do?",["History is an outside event; this is treatment leaking.","Without a control group there's nothing to compare."],"Diffusion of treatment: keep the groups apart so the control group stays untreated."],
 sv_ir_1:["A test scored only right or wrong needs an internal consistency estimate. Which?",["Alpha suits multi-point items like Likert scales.","That's a rank-order correlation."],"KR-20 is internal consistency for dichotomous items; alpha extends it to multi-point items."],
 sv_ir_2:["The SEM is 6 and the score is 100. Which band gives about 95% confidence?",["True for 68%, but you need 95%.","Every score carries error."],"95% is about ±2 SEM: 100 ± 12 = 88 to 112."],
 sv_ir_3:["A new scale correlates .78 with an established measure of the same trait. What does that number show?",["That's when the criterion is shaped by knowing the predictor.","That's about time limits."],"A strong correlation with the same construct is convergent validity."],
 sv_ir_4:["As the predictor-criterion correlation rises, what happens to prediction error?",["Error widens as the correlation weakens.","That isn't how it works."],"SEE = SDy × √(1 − r²): a higher correlation means a narrower band."],
 sv_pm_1:["Two raters sort clients into categories. Which statistic corrects their agreement for chance?",["That doesn't correct for chance.","Not an agreement index."],"Cohen's kappa: chance-corrected agreement for categorical ratings."],
 sv_pm_2:["Before writing items, the builder maps content areas against thinking levels. What's the tool?",["Items get piloted later; this is the blueprint.","Cut scores are set on purpose, later."],"A table of specifications supports content validity."],
 sv_pm_3:["On an item characteristic curve, what do the a and b parameters mean?",["That compares a person with herself.","That's a scale of measurement."],"IRT: a = discrimination (slope), b = difficulty (location), c = guessing."],
 sv_pm_4:["Equal-ability examinees from two groups pass an item at very different rates. What should the developer do?",["That keeps an unfair item.","Alpha isn't the problem here."],"Differential item functioning: flag the item, then review or remove it."],
 sv_er_1:["A teen client has a suicide plan and begs you not to tell her parents. What comes first?",["Confidentiality yields to danger to life.","The risk is now."],"Protect life: break confidentiality as needed, involve guardians and crisis supports, and document."],
 sv_er_2:["Thirty-two studies' effect sizes are pooled into one weighted estimate. What is it?",["That's one participant.","No numbers are pooled there."],"Meta-analysis combines effect sizes; d = 0.68 is moderate to large (0.2 small, 0.5 medium, 0.8 large)."],
 sv_er_3:["A bilingual client's speech sounds disorganized in English. What comes first?",["That risks pathologizing culture.","Culture shapes how distress shows."],"Assess in her primary language with the Cultural Formulation Interview before diagnosing."],
 sv_er_4:["The last case blends ethics, culture, assessment and theory. How do you answer it?",["Starting over erases what you've learned.","Shutting the door doesn't answer the case."],"Integration: real cases draw on all eight areas at once."]
};
const TAIL=['still warm.','left exactly where you would find it.','tagged with today\'s date.','humming faintly at 4:17.','set down as if someone just stepped away.'];
const add={};
P.replayRooms.forEach((r,i)=>{const t=T[r.id];if(!t)return;const key=EXAMROOM[r.id]||r.bg;
  const gq=Q[r.memoryGateQuestionId];let gate=null;if(gq)gate=gq.type==='matching'?pairGate(gq,GATE_PAIR[r.id]||0):mcqGate(gq);
  add[key]={mechId:r.mechId,behavior:r.behavior,q:t[0],
    pieces:r.pieces.map((p,j)=>j===0?{t:p,ok:1}:{t:p,why:t[1][j-1]||''}),w:t[2],
    redObject:r.redObject+', '+TAIL[i%TAIL.length],memoryGate:gate}});
SVR_ADD(add);

/* ---- 3. Behind the Glass: her echo lines, red objects and questions for 5 chapters.
   Each chapter keeps its existing mechanic (twice-each rule). index.html merges this into BTG. ---- */
const BW={re_q1:"Solomon four-group: comparing pretested and unpretested groups shows whether the pretest itself changed the outcome.",
 re_q2:"A moderator changes how strong an effect is (here, for whom it works). A mediator explains how it works.",
 re_q7:"Convergent: high correlation with the same construct. Discriminant: low correlation with unrelated ones.",
 re_q8:"KR-20 is for dichotomous items; Cronbach's alpha handles multi-point items.",
 re_q10:"IRT: a = discrimination (slope), b = difficulty (location), c = guessing.",
 re_q11:"DIF: examinees of equal ability answer an item differently by group. Flag and review it.",
 re_q13:"Life comes first: breach as needed, involve guardians and crisis supports, and document why.",
 re_q15:"Assessing in her primary language with the CFI kept a cultural expression from being pathologized."};
const mc=(id,pre)=>{const q=Q[id];return{q:(pre||'')+q.prompt,o:[q.options[q.answer]].concat(q.options.filter((x,i)=>i!==q.answer)),n:'',w:BW[id]||''}};
const A={};P.btgAnchorRooms.forEach(a=>A[a.area]=a);
const red=a=>({name:a.redObject.name,log:a.redObject.log});
window.SVR_BTG_PATCH={
 rs1:{echo:A['The Control Room'].echoClip,red:red(A['The Control Room']),q:[mc('re_q1'),mc('re_q2')]},
 rs2:{echo:A['The Second Study'].echoClip,red:red(A['The Second Study']),q:[      /* spelling lock: words, not options */
   {q:"Snip the false direct wire and route the force through the middle gear. The variable that explains HOW A leads to C is the...",word:'MEDIATOR',n:'It sits in the middle of the path.',w:"A mediator carries the effect: A works through it to reach C."},
   {q:Q.re_q4.prompt,word:'SNOWBALL',n:'Each interviewee brings in the next.',w:"Snowball sampling: participants refer others from hidden networks. It's nonprobability."},
   {q:Q.re_q5.prompt+' Spell the measure of center.',word:'MEDIAN',n:'The middle score, untouched by the outliers.',w:"In skewed data the median (with the IQR for spread) resists outliers; the mean and SD get pulled."}]},
 as1:{echo:A['The Instrument Room'].echoClip,red:red(A['The Instrument Room']),q:[mc('re_q7'),mc('re_q8')]},
 as2:{echo:A['The Psychometrician'].echoClip,red:red(A['The Psychometrician']),q:[mc('re_q10'),mc('re_q11')]},
 fin:{echo:A['The Exam Room'].echoClip,red:red(A['The Exam Room']),q:[mc('re_q13','OUTER RING: '),mc('re_q15','INNER RING: ')]}
};
})();
