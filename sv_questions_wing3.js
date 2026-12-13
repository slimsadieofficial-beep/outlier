/* Her Wing 3 questions (exact), then the adapter. */
const SV_QUESTIONS_WING3 = [
  {
    id: "w3_q1",
    type: "mcq",
    prompt: "Stanley Strong mapped three lenses through which a counselor earns therapeutic influence in the room. Which triad sits on his ledger?",
    options: [
      "Empathy, respect, and genuineness",
      "Expertness, attractiveness, and trustworthiness",
      "Attending, inquiry, and reflection",
      "Concreteness, immediacy, and confrontation"
    ],
    answer: 1
  },
  {
    id: "w3_q2",
    type: "mcq",
    prompt: "In Adler's family constellation, which sibling moves as if running a perpetual race against the pace-setter ahead of them—often succeeding where the firstborn stumbles?",
    options: ["Oldest child", "Second child", "Middle child", "Youngest child", "Only child"],
    answer: 1
  },
  {
    id: "w3_q3",
    type: "mcq",
    prompt: "Which experiential family pioneer stepped boldly into the family circle, tracked their own gut pulse in real time, and wielded raw symbolism to jolt the room awake?",
    options: ["Nathan Ackerman", "Carl Whitaker", "Salvador Minuchin", "Mara Selvini-Palazzoli"],
    answer: 1
  },
  {
    id: "w3_q4",
    type: "mcq",
    prompt: "When family stress rises in Virginia Satir's theater, four defensive masks appear—and only one unmasked voice speaks cleanly. Which is the sole healthy style?",
    options: ["Super-reasonable", "Placater", "Congruent communicator", "Blamer"],
    answer: 2
  },
  {
    id: "w3_q5",
    type: "matching",
    prompt: "Seven counseling microskills hang etched on Dr. Vane's glass. Match each skill to its exact function in the session:",
    pairs: [
      { left: "Sympathy (vs. Empathy)", right: "Pitying or feeling bad for someone without truly understanding their perspective, which involves judgment" },
      { left: "Congruence", right: "Authenticity and integration where the counselor’s outward responses match their inner experience" },
      { left: "Concreteness", right: "Dealing with issues in specific terms rather than vague generalities" },
      { left: "Immediacy", right: "Dealing with what is happening in the counseling relationship in the present moment" },
      { left: "Confrontation", right: "Identifying and presenting discrepancies between a client’s verbal and nonverbal behavior or between perceptions" },
      { left: "Restatement", right: "Repeating what the client stated with emphasis on the cognitive message" },
      { left: "Structuring", right: "Defining the nature, limits, goals, and roles of the counseling process" }
    ]
  },
  {
    id: "w3_q6",
    type: "mcq",
    prompt: "In Aaron Beck's cognitive model, how do negative automatic thoughts relate to the fog of depression?",
    options: [
      "Negative automatic thoughts directly cause depression on their own",
      "Depressed individuals experience a negative cognitive shift in their internal communication system",
      "Automatic thoughts are identical to Freud’s id impulses",
      "Cognitive therapy yields higher relapse rates than antidepressant medication"
    ],
    answer: 1
  },
  {
    id: "w3_q7",
    type: "mcq",
    prompt: "Which constellation of processes powers Steven Hayes's Acceptance and Commitment Therapy (ACT) when fighting thoughts only locks them tighter?",
    options: [
      "Free association, dream analysis, and transference interpretation",
      "Psychological flexibility, cognitive defusion, values clarification, and committed action",
      "Systematic desensitization, token economies, and reciprocal inhibition",
      "Miracle question, scaling questions, and exception questions"
    ],
    answer: 1
  },
  {
    id: "w3_q8",
    type: "mcq",
    prompt: "Two parents locked in static pull their twelve-year-old son between them to steady the tension. What did Murray Bowen name this three-cornered emotional circuit?",
    options: ["Emotional cutoff", "Triangulation", "Sibling position", "Societal regression"],
    answer: 1
  },
  {
    id: "w3_q9",
    type: "mcq",
    prompt: "Four of these concepts belong to Murray Bowen's multigenerational web; one was forged in Strategic Family Therapy. Which is the intruder?",
    options: [
      "Multigenerational transmission process",
      "Differentiation of self",
      "Family projection process",
      "Therapeutic double bind",
      "Emotional cutoff"
    ],
    answer: 3
  },
  {
    id: "w3_q10",
    type: "mcq",
    prompt: "On Robert Carkhuff's five-point empathy gauge, which mark signals a response interchangeable with both the client's words and underlying feeling?",
    options: ["Level 1", "Level 2", "Level 3", "Level 4", "Level 5"],
    answer: 2
  },
  {
    id: "w3_q11",
    type: "mcq",
    prompt: "A question leaves the Adult chair cleanly, yet a scolding Parent voice answers from across the table and snaps the dialogue shut. Name this transaction.",
    options: ["Complementary transaction", "Crossed transaction", "Ulterior life script", "Paradoxical transaction"],
    answer: 1
  },
  {
    id: "w3_q12",
    type: "matching",
    prompt: "Seven therapeutic doorways stand around Remy's booth. Match each founder or school to its signature mechanism:",
    pairs: [
      { left: "Carl Rogers (Person-Centered)", right: "Unconditional positive regard, congruence, and empathic understanding" },
      { left: "Fritz Perls (Gestalt)", right: "Figure/ground, here-and-now awareness, and the empty-chair technique" },
      { left: "Albert Ellis (REBT)", right: "A-B-C-D-E model disputing irrational beliefs" },
      { left: "William Glasser / Wubbolding (Reality Therapy)", right: "WDEP system (Wants, Doing, Evaluation, Planning) and Choice Theory" },
      { left: "Arnold Lazarus (Multimodal)", right: "BASIC ID (Behaviors, Affect, Sensations, Images, Cognitions, Interpersonal, Drugs/biology)" },
      { left: "White & Epston (Narrative)", right: "Deconstruction, externalizing the problem, and re-authoring" },
      { left: "Jay Haley & Cloe Madanes (Strategic)", right: "Prescribing the symptom and therapeutic double bind" }
    ]
  },
  {
    id: "w3_q13",
    type: "mcq",
    prompt: "In Edgar Schein's consultation room, which model asks the consultee to co-diagnose the problem and help craft the intervention alongside the consultant?",
    options: ["Purchase model", "Doctor-patient model", "Process model", "Behavioral-verbal model"],
    answer: 2
  },
  {
    id: "w3_q14",
    type: "mcq",
    prompt: "Three of these pillars anchor Marsha Linehan's Dialectical Behavior Therapy (DBT); one belongs to Freud's couch. Which does NOT belong?",
    options: ["Mindfulness", "Distress tolerance", "Emotion regulation", "Free association"],
    answer: 3
  }
];

/* ---- adapter (Claude): places her questions into Wing 3 replay rooms as extra rounds ----
   mcq -> one round (answer index = right piece). matching -> one round per pair:
   the definition is the question, the names are the pieces (no basic matching). */
(function(){
  const Q={};SV_QUESTIONS_WING3.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    clinic:     {replace:1,r:[mcq(Q.w3_q10),pair(Q.w3_q5,2),pair(Q.w3_q5,5)]},
    mirrorroom: {replace:1,r:[mcq(Q.w3_q1),pair(Q.w3_q5,3),pair(Q.w3_q5,4)]},
    glass:      {replace:1,r:[pair(Q.w3_q12,0),pair(Q.w3_q5,1),pair(Q.w3_q5,0)]},
    lighthouse: {r:[pair(Q.w3_q5,6)]},
    opera:      {r:[pair(Q.w3_q12,1)]},
    abc:        {r:[pair(Q.w3_q12,2)]},
    station:    {r:[pair(Q.w3_q12,3)]},
    ladder:     {r:[pair(Q.w3_q12,4)]},
    dawn:       {r:[pair(Q.w3_q12,5)]},
    changedials:{r:[pair(Q.w3_q12,6)]},
    carnival:   {r:[mcq(Q.w3_q2)]},
    genogramwall:{r:[mcq(Q.w3_q3)]},
    stancesloop:{r:[mcq(Q.w3_q4)]},
    factory:    {r:[mcq(Q.w3_q6)]},
    skillsloop: {r:[mcq(Q.w3_q7)]},
    cutoffphone:{r:[mcq(Q.w3_q8)]},
    clockwork:  {r:[mcq(Q.w3_q9)]},
    egowire:    {r:[mcq(Q.w3_q11)]},
    rookconsult:{r:[mcq(Q.w3_q13)]},
    crisisline: {r:[mcq(Q.w3_q14)]}
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room].r,!!PLAN[room].replace);
})();
