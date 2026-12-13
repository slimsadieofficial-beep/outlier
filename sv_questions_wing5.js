/* Her Wing 5 questions (exact), then the adapter. */
const SV_QUESTIONS_WING5 = [
  {
    id: "w5_q1",
    type: "mcq",
    prompt: "Which 1963 federal act unlocked the asylum gates, shifted care into community mental health centers, and sparked modern counselor licensing standards?",
    options: [
      "Health Insurance Portability and Accountability Act (HIPAA)",
      "Community Mental Health Act of 1963",
      "Workforce Innovation and Opportunity Act (WIOA)",
      "Mental Health Parity and Addiction Equity Act (MHPAEA)"
    ],
    answer: 1
  },
  {
    id: "w5_q2",
    type: "mcq",
    prompt: "After closing a client's file, how long does the NBCC Code of Ethics bar a counselor from stepping into a dual relationship with that former client (unless state law demands even longer)?",
    options: ["6 months", "1 year", "2 years", "10 years"],
    answer: 2
  },
  {
    id: "w5_q3",
    type: "mcq",
    prompt: "When an insurer's pneumatic tube demands documentation for reimbursement, what line separates permitted disclosure from protected privacy?",
    options: [
      "Share the minimum necessary (such as diagnosis and treatment plan objectives), but withhold intimate session process notes",
      "Send full process notes so the insurer can verify session quality",
      "Under the HIPAA Security Rule, no electronic records may ever be sent to insurers",
      "Share only the client’s Social Security number without a diagnosis"
    ],
    answer: 0
  },
  {
    id: "w5_q4",
    type: "matching",
    prompt: "Six chapters of the 2014 ACA Code of Ethics lie open on the hearing table. Match each section to the ground it guards:",
    pairs: [
      { left: "Section A", right: "The Counseling Relationship" },
      { left: "Section B", right: "Confidentiality and Privacy" },
      { left: "Section C", right: "Professional Responsibility" },
      { left: "Section E", right: "Evaluation, Assessment, and Interpretation" },
      { left: "Section F", right: "Supervision, Training, and Teaching" },
      { left: "Section G", right: "Research and Publication" }
    ]
  },
  {
    id: "w5_q5",
    type: "mcq",
    prompt: "A client collapses mid-session and paramedics rush the booth without signed release forms on file. What may the counselor ethically disclose to save their life?",
    options: [
      "Nothing at all under any circumstances",
      "The client’s full childhood trauma history and therapy goals",
      "Only what is needed for medical care: the client’s name, how they collapsed, and any relevant physical conditions",
      "Every diagnosis in the client’s chart plus family history"
    ],
    answer: 2
  },
  {
    id: "w5_q6",
    type: "mcq",
    prompt: "In what year was CACREP founded to accredit counseling programs across the field?",
    options: ["1963", "1981", "1996"],
    answer: 1
  },
  {
    id: "w5_q7",
    type: "mcq",
    prompt: "A counselor forces a competent adult client to see a psychiatrist before continuing therapy, overriding her informed choice 'for her own good.' Which Kitchener principle is subordinated, and to which?",
    options: [
      "Autonomy is overridden by the counselor's view of beneficence",
      "Nonmaleficence is overridden by justice",
      "Fidelity is overridden by veracity",
      "Justice is overridden by autonomy",
      "Beneficence is overridden by nonmaleficence"
    ],
    answer: 0
  },
  {
    id: "w5_q8",
    type: "mcq",
    prompt: "Which federal shield guards federally funded substance-use treatment programs so strictly that staff cannot even confirm a person is a client without specific consent?",
    options: [
      "Mental Health Parity and Addiction Equity Act (MHPAEA)",
      "Health Insurance Portability and Accountability Act (HIPAA) Security Rule",
      "42 CFR Part 2",
      "Community Mental Health Act of 1963"
    ],
    answer: 2
  },
  {
    id: "w5_q9",
    type: "mcq",
    prompt: "An opposing divorce attorney's letter lands on your desk demanding an adult client's records without a judge's signature. What is your first move?",
    options: [
      "Fax the records immediately to avoid legal penalties",
      "Write back asking the attorney why they need the records",
      "Consult with a supervisor or legal representative and document the consultation before taking action",
      "Release only the diagnosis and session dates"
    ],
    answer: 2
  },
  {
    id: "w5_q10",
    type: "mcq",
    prompt: "When the outer guardian bolt turns, who requires the smaller interior latch known as assent?",
    options: [
      "With minor clients or individuals unable to provide legal consent",
      "With court-mandated adult clients",
      "With clients receiving distance counseling"
    ],
    answer: 0
  },
  {
    id: "w5_q11",
    type: "matching",
    prompt: "Six brass plaques gleam inside the Ethics Board vault. Match each ethical or supervisory term to its exact meaning:",
    pairs: [
      { left: "Privileged Communication", right: "Legal protection, held by the client, that shields confidential communications from disclosure in court" },
      { left: "Bernard's Discrimination Model", right: "Three supervision skill foci (intervention, conceptualization, personalization) and three supervisor roles (teacher, counselor, consultant)" },
      { left: "Stoltenberg's IDM Level 2", right: "Supervisee stage characterized by conflict/fluctuation between dependence and autonomy" },
      { left: "Veracity", right: "The practice of complete truthfulness with clients and families" },
      { left: "Fidelity", right: "Honoring promises and commitments made to a client" },
      { left: "Licensure vs. Certification", right: "State legal credential required to practice vs. non-governmental recognition (e.g., NCC)" }
    ]
  },
  {
    id: "w5_q12",
    type: "mcq",
    prompt: "Which chapter of the 2014 ACA Code of Ethics governs the glowing glass of distance counseling, technology, and social media?",
    options: ["Section B", "Section D", "Section F", "Section H"],
    answer: 3
  }
];

/* ---- adapter (Claude): places her questions into Wing 5 replay rooms as extra rounds ----
   mcq -> one round. matching -> one round per pair (definition = question, names = pieces). */
(function(){
  const Q={};SV_QUESTIONS_WING5.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    greenroom:{replace:1,r:[mcq(Q.w5_q5),pair(Q.w5_q4,1),pair(Q.w5_q11,0)]},
    tapes:    {replace:1,r:[mcq(Q.w5_q10),mcq(Q.w5_q8),pair(Q.w5_q4,5)]},
    statues:  {replace:1,r:[mcq(Q.w5_q7),pair(Q.w5_q11,3),pair(Q.w5_q11,4)]},
    hearing:  {replace:1,r:[mcq(Q.w5_q1),mcq(Q.w5_q6),pair(Q.w5_q11,5)]},
    afterparty:{r:[mcq(Q.w5_q2)]},
    records:  {r:[mcq(Q.w5_q3),mcq(Q.w5_q9)]},
    rooftop:  {r:[pair(Q.w5_q4,0)]},
    gala:     {r:[pair(Q.w5_q4,2)]},
    presses:  {r:[pair(Q.w5_q4,3)]},
    vvault:   {r:[pair(Q.w5_q4,4),pair(Q.w5_q11,2)]},
    fogstairs:{r:[pair(Q.w5_q11,1)]},
    videocall:{r:[mcq(Q.w5_q12)]}
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room].r,!!PLAN[room].replace);
})();
