/* Her Mirror District riddles (exact), then the adapter. */
const MIRROR_RIDDLES_MIRROR_DISTRICT = {
  "Proxemics": "Step an inch too close and my shutter slams; step an inch too far and the wire snaps. Every street measures distance differently.",
  "Etic vs. Emic Perspective": "From the security tower, the alley looks like a grid of walls. Come down to eye level and the doors appear.",
  "Acculturation / Integration": "Drop all your weight onto the host’s side of the scale and you vanish; balance both pans to rise.",
  "Cultural Encapsulation": "Look through one gray lens and every exit looks the same—shatter it to see the rest of the spectrum.",
  "Cultural Humility": "The Ministry won’t stamp your passport until you leave it blank—certainty is the only thing that locks the gate.",
  "Hays’s ADDRESSING Model": "Nine keys on the Ministry ring—from the year you were born to the soil your ancestors walked—and none of them fit the same lock.",
  "Intersectionality": "Three colored beams cross in the street; only where they overlap does the doorway turn solid.",
  "Microaggressions": "Paper cuts so small the clerk smiles while handing them out, yet by evening your palms are bleeding.",
  "Microinvalidation (Sue)": "The registry stamps your face 'Compliment,' while erasing the country your accent came from.",
  "Privilege & Systemic Barriers": "The tailwind on the upper catwalk isn’t magic; someone turned on a fan you aren’t allowed to see from below.",
  "Code-Switching": "Two voices speak at once—one for the Ministry checkpoint, one for home. Watch your step between the gates.",
  "Stereotype Threat": "A loud red clock ticks over the balance beam; cover its face and your feet stop shaking.",
  "Prejudice vs. Discrimination": "The judgment sits behind the glass; the locked turnstile is where it touches the street.",
  "MSJCC (Multicultural and Social Justice Counseling Competencies)": "The mirror tilts to show both the booth and the street outside it, asking who holds the pen and who has to march.",
  "Sue & Sue's Tripartite Model (Awareness, Knowledge, Skills)": "Three lenses in the optician's tray: know your own glass, study the city's map, and learn how to hold the tool.",
  "Helms's White Racial Identity: Contact Status": "He walks through the district swearing the glass is clear, never noticing who gets stopped at the checkpoint.",
  "Helms's White Racial Identity: Disintegration": "The first crack in the pane makes him dizzy—either his mirror lied, or the Ministry did.",
  "Helms's White Racial Identity: Reintegration": "Frightened by the crack, he retreats behind the old banner and blames the people outside the glass.",
  "Helms's White Racial Identity: Autonomy": "No longer defensive, he steps into the square ready to share the weight without needing applause.",
  "Cross's Nigrescence Model: Pre-encounter": "She polishes the Ministry's portrait of herself, believing the dominant frame is the only flattering light.",
  "Cross's Nigrescence Model: Encounter": "One slammed door in the district shatters the old frame—she can never unsee the seam.",
  "Cass's Sexual Identity Model: Identity Tolerance to Pride": "She stops whispering 'I'll put up with my reflection' and hangs her own flag in the window.",
  "Cultural Formulation Interview (CFI) / Cultural Concepts of Distress": "Before writing a single label on the chart, ask the traveler how her own village names the fever."
};

/* ---- adapter (Claude): her riddles, by Mirror District room ---- */
(function(){const R=MIRROR_RIDDLES_MIRROR_DISTRICT,k=s=>{if(!R[s])console.warn('[riddles] missing '+s);return R[s]};
 const PLAN={
  guild:['Etic vs. Emic Perspective','Cultural Encapsulation'],
  towers:["Sue & Sue's Tripartite Model (Awareness, Knowledge, Skills)"],
  hofstede:['Proxemics'],
  vacant:['Cultural Humility'],
  spiral:["Cross's Nigrescence Model: Pre-encounter","Cross's Nigrescence Model: Encounter"],
  pool:["Helms's White Racial Identity: Contact Status","Helms's White Racial Identity: Disintegration","Helms's White Racial Identity: Reintegration","Helms's White Racial Identity: Autonomy"],
  harbor:['Acculturation / Integration','Code-Switching'],
  beams:['Intersectionality','Privilege & Systemic Barriers'],
  gallery:['Microaggressions','Microinvalidation (Sue)'],
  names:['Cultural Formulation Interview (CFI) / Cultural Concepts of Distress'],
  compass:['MSJCC (Multicultural and Social Justice Counseling Competencies)'],
  windowstreet:['Hays’s ADDRESSING Model'],
  allportloop:['Prejudice vs. Discrimination'],
  cassdials:["Cass's Sexual Identity Model: Identity Tolerance to Pride"],
  paranoialab:['Stereotype Threat']};
 const out={};for(const room in PLAN)out[room]=PLAN[room].map(k).filter(Boolean);SVR_RIDDLES(out)})();
