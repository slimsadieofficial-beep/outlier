/* Her Wing 6 questions (exact), then the adapter. */
const SV_QUESTIONS_WING6 = [
  {
    id: "w6_q1",
    type: "mcq",
    prompt: "Along Donald Super's vocational timetable (roughly ages 18–21), which task narrows a tentative direction into a single specific occupational choice?",
    options: ["Crystallization", "Specification", "Implementation", "Stabilization"],
    answer: 1
  },
  {
    id: "w6_q2",
    type: "mcq",
    prompt: "Ginzberg, Ginsburg, Axelrad, and Herma charted occupational choice across three chronological corridors. Name the three periods in order.",
    options: [
      "Growth, Exploration, and Establishment",
      "Fantasy (birth–11), Tentative (11–17), and Realistic (17+)",
      "Precontemplation, Contemplation, and Action",
      "Circumscription, Compromise, and Congruence"
    ],
    answer: 1
  },
  {
    id: "w6_q3",
    type: "mcq",
    prompt: "In Tiedeman and Miller-Tiedeman's decision-making map, which three phases belong to Implementation/Adjustment, and what name did they give the personal reality at the center of self-development?",
    options: [
      "Exploration, Crystallization, Choice; Self-efficacy",
      "Induction, Reformation, Integration; I-power",
      "Communication, Analysis, Synthesis; True reasoning",
      "Fantasy, Tentative, Realistic; Role salience",
      "Awareness, Exploration, Preparation; Career maturity"
    ],
    answer: 1
  },
  {
    id: "w6_q4",
    type: "matching",
    prompt: "Six career instruments sit beside the 3 a.m. diner jukebox. Match each tool or database to what it measures:",
    pairs: [
      { left: "Strong Interest Inventory (SII)", right: "291-question inventory matching interests to Holland types and occupational groups" },
      { left: "Self-Directed Search (SDS)", right: "Self-scored interest inventory based on Holland’s RIASEC for independent clients" },
      { left: "Career Beliefs Inventory (CBI)", right: "Identifies mental barriers, assumptions, and beliefs blocking career action (Krumboltz)" },
      { left: "O*NET", right: "Free federal database of worker attributes and job characteristics that replaced the Dictionary of Occupational Titles" },
      { left: "DiSC Assessment", right: "Groups workplace personality into Dominance, Influence, Steadiness, and Conscientiousness" },
      { left: "SIGI 3 / DISCOVER", right: "Top-of-the-line computer-assisted career guidance systems with extensive assessments" }
    ]
  },
  {
    id: "w6_q5",
    type: "mcq",
    prompt: "John Crites sorted career problems into three diagnostic lenses inside the booth. Which triad forms Crites's career diagnoses?",
    options: [
      "Differential (what), Dynamic (why), and Decisional (how)",
      "Expressed, Manifested, and Tested",
      "Realistic, Investigative, and Artistic",
      "Growth, Maintenance, and Disengagement"
    ],
    answer: 0
  },
  {
    id: "w6_q6",
    type: "mcq",
    prompt: "Forget what a customer claims at the counter—look at their college major, past shifts, and chosen weekend projects. Which type of interest do those actions reveal?",
    options: [
      "What the client verbally reports wanting to do",
      "Scores on a standardized interest inventory",
      "What the client is studying (college major), previous jobs held, and chosen activities",
      "Their parents’ occupational history"
    ],
    answer: 2
  },
  {
    id: "w6_q7",
    type: "mcq",
    prompt: "Along Linda Gottfredson's narrowing corridor (ages 6–8), which criterion causes children to rule out jobs based on sex-type?",
    options: [
      "Orientation to size and power",
      "Orientation to sex roles",
      "Orientation to social valuation",
      "Orientation to internal, unique self"
    ],
    answer: 1
  },
  {
    id: "w6_q8",
    type: "mcq",
    prompt: "Which pairing accurately matches two career theorists to the learning and developmental pioneers who shaped their blueprints?",
    options: [
      "John Krumboltz is to Albert Bandura as David Tiedeman is to Erik Erikson",
      "Donald Super is to Jean Piaget as Anne Roe is to Lawrence Kohlberg",
      "John Holland is to Abraham Maslow as Frank Parsons is to Carl Rogers",
      "Linda Gottfredson is to B.F. Skinner as Mark Savickas is to Sigmund Freud"
    ],
    answer: 0
  },
  {
    id: "w6_q9",
    type: "mcq",
    prompt: "Two stone pillars support Super's Archway Model—one carved from inner needs and aptitudes, one from the labor market outside. What sits at the apex holding both together?",
    options: ["Career adaptability", "Congruence", "The Self of the individual", "Planned happenstance", "Positive uncertainty"],
    answer: 2
  },
  {
    id: "w6_q10",
    type: "mcq",
    prompt: "A diner regular wants to compare his own preferences directly against workers currently employed in ten specific fields using a normed, self-administered inventory. Which tool fits?",
    options: [
      "Career Beliefs Inventory (CBI)",
      "Strong Interest Inventory (SII)",
      "Kuder Occupational Interest Survey (KOIS)",
      "Myers-Briggs Type Indicator (MBTI)"
    ],
    answer: 2
  },
  {
    id: "w6_q11",
    type: "matching",
    prompt: "Six neon signs glow over the Night Shift counter. Match each career pioneer or model to its core mechanism:",
    pairs: [
      { left: "Frank Parsons", right: "Trait-and-factor matching: self-understanding + occupational knowledge + true reasoning" },
      { left: "John Holland", right: "RIASEC hexagon (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) and congruence" },
      { left: "John Krumboltz", right: "Planned happenstance and the Career Beliefs Inventory" },
      { left: "Anne Roe", right: "Field-by-level classification (6 levels, 8 fields) rooted in early parent-child needs" },
      { left: "H.B. Gelatt", right: "Positive Uncertainty—combining rational and intuitive decision-making" },
      { left: "CIP / CASVE Cycle", right: "Sequential problem-solving: Communication, Analysis, Synthesis, Valuing, Execution" }
    ]
  },
  {
    id: "w6_q12",
    type: "mcq",
    prompt: "Across the kitchen chalk line, 'asymmetry of roles' and the 'identity tension line' describe pressures unique to which group?",
    options: [
      "Displaced homemakers",
      "Retirees entering encore careers",
      "Dual-career couples",
      "Workers experiencing technological job obsolescence"
    ],
    answer: 2
  }
];

/* ---- adapter (Claude): places her questions into Wing 6 replay rooms as extra rounds ----
   mcq -> one round. matching -> one round per pair (definition = question, names = pieces). */
(function(){
  const Q={};SV_QUESTIONS_WING6.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    rainbow:    [mcq(Q.w6_q1)],
    sunrise:    [mcq(Q.w6_q2)],
    pyramid:    [mcq(Q.w6_q3),pair(Q.w6_q11,4)],
    zodiacdome: [pair(Q.w6_q4,0),mcq(Q.w6_q10)],
    riasec:     [pair(Q.w6_q4,1),pair(Q.w6_q11,1)],
    clawmachine:[pair(Q.w6_q4,2),pair(Q.w6_q11,2)],
    corkboard:  [pair(Q.w6_q4,3)],
    mbtiwire:   [pair(Q.w6_q4,4)],
    dishpit:    [pair(Q.w6_q4,5),mcq(Q.w6_q5)],
    careerfile: [mcq(Q.w6_q6),mcq(Q.w6_q7)],
    deliveryrun:[mcq(Q.w6_q8)],
    quiltloop:  [mcq(Q.w6_q9)],
    parsonsdesk:[pair(Q.w6_q11,0)],
    spices:     [pair(Q.w6_q11,3)],
    seesaw:     [pair(Q.w6_q11,5)],
    loadingdock:[mcq(Q.w6_q12)]
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room],false);
})();
