/* Her Wing 7 questions (exact), then the adapter. */
const SV_QUESTIONS_WING7 = [
  {
    id: "w7_q1",
    type: "mcq",
    prompt: "Under ASGW's four-part stage map, which group follows a structured curriculum to teach skills (like parenting or anger management) before problems take root?",
    options: ["Psychotherapy group", "Counseling/process group", "Psychoeducational group", "Task/work group"],
    answer: 2
  },
  {
    id: "w7_q2",
    type: "mcq",
    prompt: "In a recovery process group, a member challenges the counselor openly—arguing he is too young and has never faced addiction himself. Which response turns the heat back into group work?",
    options: [
      "\"If you don’t like it, you’re free to leave the group.\"",
      "\"All right, I’ll transfer you to someone else.\"",
      "\"That’s a good point. What do others think about this?\"",
      "\"There’s nothing you can do but accept my credentials.\""
    ],
    answer: 2
  },
  {
    id: "w7_q3",
    type: "mcq",
    prompt: "In Gerald Corey's four-act theater, which stage mirrors Tuckman's Storming—where members sit silent, doubt the group's value, and glance anxiously toward the street door?",
    options: ["Orientation (Initial)", "Transition", "Working", "Consolidation (Final)", "Adjourning"],
    answer: 1
  },
  {
    id: "w7_q4",
    type: "matching",
    prompt: "Six stagecraft levers hang in the Ensemble's booth. Match each group leadership skill to its exact intervention:",
    pairs: [
      { left: "Cutting Off", right: "Tactfully stopping a rambling or dominating member to protect the group’s time" },
      { left: "Drawing Out", right: "Inviting a quiet or withdrawn member into the interaction" },
      { left: "Blocking", right: "Stopping harmful or counterproductive group behavior immediately" },
      { left: "Linking", right: "Connecting one member’s experience to another’s to build empathy and cohesion" },
      { left: "Screening", right: "Selecting members likely to benefit from and not harm the group" },
      { left: "Detachment", right: "Keeping the focus of the group on the members rather than on the leader" }
    ]
  },
  {
    id: "w7_q5",
    type: "mcq",
    prompt: "In an open drop-in grief circle where faces shift every week without sign-up lists, why does a skilled leader weave in structured activities?",
    options: [
      "To weed out participants who do not belong",
      "To make the group feel comfortable and welcome through a predictable routine",
      "To convert the group into a closed psychotherapy group",
      "To eliminate the need for group confidentiality rules"
    ],
    answer: 1
  },
  {
    id: "w7_q6",
    type: "mcq",
    prompt: "In a closed outpatient circle, one chair suddenly stands empty after a member relapses and enters inpatient care. How should the counselor begin with the remaining cast?",
    options: [
      "Inform them she is gone and move on immediately",
      "Ask the group how having this member leave makes them feel",
      "Ask if anyone noticed warning signs they failed to report",
      "Share private details from the departed member’s individual chart"
    ],
    answer: 1
  },
  {
    id: "w7_q7",
    type: "mcq",
    prompt: "During an addiction process group led with a coleader, one member grows agitated and hurls hostile judgments at others on stage. What is the safest, most therapeutic move?",
    options: [
      "End the group early and reconvene next week",
      "Ask the agitated member to step out with your coleader for 1-on-1 support while you process the experience with the remaining group",
      "Ignore the outburst to avoid escalating the storming stage",
      "Have the group vote immediately on discharging the member"
    ],
    answer: 1
  },
  {
    id: "w7_q8",
    type: "mcq",
    prompt: "In Tuckman's five-stage sequence, which act brings elbows out—testing boundaries, challenging the director, and forging cohesion once worked through?",
    options: ["Forming", "Storming", "Norming", "Performing", "Adjourning"],
    answer: 1
  },
  {
    id: "w7_q9",
    type: "mcq",
    prompt: "Before raising the curtain on a new counseling group, what vital boundary must the leader state regarding confidentiality in the room?",
    options: [
      "Both the counselor and all group members are legally bound by the ACA Code of Ethics",
      "The counselor is bound to maintain confidentiality, but cannot guarantee that individual group members will keep confidentiality",
      "Confidentiality does not apply in group settings",
      "Members must sign a legally binding non-disclosure contract enforceable by the state board"
    ],
    answer: 1
  },
  {
    id: "w7_q10",
    type: "matching",
    prompt: "Six spotlight cues illuminate the stage. Match each Yalom therapeutic factor or leadership move to its role:",
    pairs: [
      { left: "Universality", right: "Realizing that other members share similar struggles and you are not alone" },
      { left: "Altruism", right: "Members healing by offering comfort, support, and help to one another" },
      { left: "Corrective Recapitulation of the Primary Family Group", right: "Re-experiencing and working through unresolved family dynamics within the group" },
      { left: "Linking", right: "Connecting one member's experience or statement to another member's to build empathy and cohesion" },
      { left: "Blocking", right: "Stopping harmful or counterproductive member behavior immediately to protect the group" },
      { left: "Drawing Out", right: "Inviting a quiet or withdrawn member into the group interaction" }
    ]
  },
  {
    id: "w7_q11",
    type: "mcq",
    prompt: "Several members of a closed recovery group begin meeting in side alleys outside sessions while leaving others behind. Why does this subgrouping threaten the stage?",
    options: [
      "It violates HIPAA's Security Rule",
      "It automatically forces the group back to the forming stage",
      "It can make excluded members feel like outsiders and undermine group safety",
      "It prevents the leader from using structured activities"
    ],
    answer: 2
  },
  {
    id: "w7_q12",
    type: "mcq",
    prompt: "A drop-in grief support group with no fixed start or end date, uniting members around a shared loss through steady ritual, fits which classification?",
    options: ["Open and homogeneous", "Closed and heterogeneous", "Closed process group"],
    answer: 0
  }
];

/* ---- adapter (Claude): places her questions into Wing 7 replay rooms as extra rounds ----
   mcq -> one round. matching -> one round per pair (definition = question, names = pieces).
   w7_q10's Linking, Blocking and Drawing Out pairs repeat w7_q4 word for word, so only q4's are used. */
(function(){
  const Q={};SV_QUESTIONS_WING7.forEach(q=>Q[q.id]=q);
  const mcq=q=>({q:q.prompt,pieces:q.options.slice(),answer:q.answer});
  const pair=(q,i)=>{const L=q.pairs.map(p=>p.left),n=L.length,ps=[L[i],L[(i+2)%n],L[(i+4)%n],L[(i+5)%n]];
    return{q:'Which is this? '+q.pairs[i].right+'.',pieces:ps,answer:0}};
  const PLAN={
    casting:         [pair(Q.w7_q4,4),mcq(Q.w7_q8)],
    storm:           [mcq(Q.w7_q2),mcq(Q.w7_q3)],
    costumeshop:     [mcq(Q.w7_q1)],
    rolecall:        [pair(Q.w7_q4,0)],
    propsroom:       [pair(Q.w7_q4,1),pair(Q.w7_q4,2)],
    stagelift:       [pair(Q.w7_q4,3),mcq(Q.w7_q11)],
    lightbooth:      [pair(Q.w7_q4,5),mcq(Q.w7_q7)],
    understudy:      [mcq(Q.w7_q5),mcq(Q.w7_q12)],
    ghostlight:      [mcq(Q.w7_q6)],
    'ens1:greenroom':[mcq(Q.w7_q9)],
    curtain:         [pair(Q.w7_q10,0)],
    'ens2:curtain':  [pair(Q.w7_q10,1)],
    psychodrama:     [pair(Q.w7_q10,2)]
  };
  for(const room in PLAN)SVR_ROUNDS(room,PLAN[room],false);
})();
