/* Her Night Shift riddles (exact), then the adapter. */
const MIRROR_RIDDLES_NIGHT_SHIFT = {
  "Parsons’s Trait-and-Factor Theory": "Slide the prism between who you are and what the diner needs; where the two shadows meet, a bridge appears.",
  "Holland’s RIASEC Differentiation & Consistency": "Six stations hiss on the jukebox at once—mute the opposites until two neighbors ring clear enough to climb.",
  "Holland’s Congruence": "When the shape of the worker matches the shape of the booth, the gear stops grinding.",
  "Anne Roe’s Career Theory": "Adjust the diner thermostat—cold, smothering, or warm—and watch which counter the silhouettes drift toward.",
  "Super’s Life-Space Rainbow": "Five neon arches share one fuse box; crank one role to full bright and the rest of the ceiling goes dark.",
  "Super’s Archway Model": "Two stone pillars hold up the diner's sign—one carved from what's inside your chest, one from the labor market outside—and 'You' is the keystone.",
  "Career Adaptability (Super)": "The old timetable called it 'growing up,' until workers in their fifties proved the route bends without an age limit.",
  "Super’s Disengagement Stage": "The late-shift sign used to say 'Decline,' before they repainted it to mean simply stepping off the line.",
  "Super’s Nine Life Roles & Four Theaters": "Nine hats hanging on the coatrack, worn across four different stages—from the kitchen table to the factory floor.",
  "Social Cognitive Career Theory / Outcome Expectations": "The railcar has plenty of steam, yet it sits idle because someone painted a brick wall on the glass ahead.",
  "Krumboltz’s Planned Happenstance": "The best job on the board wasn't posted—it walked in during a rainstorm and spilled coffee on your map.",
  "Gottfredson’s Circumscription & Compromise": "First you measure who's biggest, then who wears the apron, then what the neighborhood respects—before you ever ask what you want.",
  "Schein’s Career Anchors": "Drop the heavy iron anchor off the raft so the rising flood stops you right at the vent.",
  "Savickas’s Career Construction": "Three film reels show disconnected shifts; slide them together until one life story crosses the wall.",
  "Aptitude vs. Interest vs. Work Value": "You’ve got the hands to build it, the curiosity to try it, and the paycheck you refuse to trade—sort which is which.",
  "Bandura’s Self-Efficacy / Mastery Experiences": "Each small landing you stick makes the next gap look a foot shorter.",
  "CIP / CASVE Cycle": "Name the gap, break down the parts, weigh the options, choose, and act—the diner’s five-step order ticket.",
  "Gelatt’s Positive Uncertainty": "Keep half your brain on the ledger and half on your gut—fog on the highway doesn't mean you shouldn't drive.",
  "Undecided (State) vs. Indecisiveness (Trait)": "One customer just needs the menu; the other has read every menu in town and still can't order.",
  "Hidden Job Market (~80% unadvertised)": "Four out of five tables in this city aren't on the printed directory—you only hear about them from the regulars.",
  "Compensatory vs. Spillover Theory of Leisure": "Do you spend your Sunday painting to escape the ledger, or do you bring the ledger home for fun?",
  "Identity Tension Line (Dual-Career Couples)": "Cross the chalk line on the kitchen floor—trade the wrench for the broom—and watch who flinches first."
};

/* ---- adapter (Claude): her riddles, by Night Shift / career room ---- */
(function(){const R=MIRROR_RIDDLES_NIGHT_SHIFT,PLAN={
 "parsonsdesk": [
  "Parsons’s Trait-and-Factor Theory"
 ],
 "riasec": [
  "Holland’s RIASEC Differentiation & Consistency"
 ],
 "zodiacdome": [
  "Holland’s Congruence"
 ],
 "spices": [
  "Anne Roe’s Career Theory",
  "Gelatt’s Positive Uncertainty"
 ],
 "rainbow": [
  "Super’s Life-Space Rainbow",
  "Super’s Nine Life Roles & Four Theaters"
 ],
 "quiltloop": [
  "Super’s Archway Model",
  "Compensatory vs. Spillover Theory of Leisure"
 ],
 "sunrise": [
  "Career Adaptability (Super)",
  "Super’s Disengagement Stage"
 ],
 "deliveryrun": [
  "Social Cognitive Career Theory / Outcome Expectations",
  "Bandura’s Self-Efficacy / Mastery Experiences"
 ],
 "clawmachine": [
  "Krumboltz’s Planned Happenstance"
 ],
 "careerfile": [
  "Gottfredson’s Circumscription & Compromise"
 ],
 "seesaw": [
  "Schein’s Career Anchors"
 ],
 "jukebox": [
  "Savickas’s Career Construction"
 ],
 "dishpit": [
  "Aptitude vs. Interest vs. Work Value"
 ],
 "pyramid": [
  "CIP / CASVE Cycle",
  "Undecided (State) vs. Indecisiveness (Trait)"
 ],
 "corkboard": [
  "Hidden Job Market (~80% unadvertised)"
 ],
 "loadingdock": [
  "Identity Tension Line (Dual-Career Couples)"
 ]
};
 const out={};for(const room in PLAN)out[room]=PLAN[room].map(k=>R[k]).filter(Boolean);SVR_RIDDLES(out)})();
