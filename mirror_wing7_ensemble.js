/* Her Ensemble riddles (exact), then the adapter. */
const MIRROR_RIDDLES_ENSEMBLE = {
  "Group Screening & Selection": "Check who’s ready at the stage-door peephole before you let all four onto the catwalk at once.",
  "Tuckman’s Stages of Group Development": "Four silhouettes cross the stage: huddled, shoving, marching in time, and lifting each other over the wall.",
  "Tuckman’s Storming Stage (Corey's Transition)": "Act Two begins with elbows out, testing who gets the center mic and whether the director actually knows the blocking.",
  "Tuckman’s Norming Stage": "The static fades, the cues lock in, and the cast agrees on the tempo without looking at the script.",
  "Tuckman’s Adjourning / Termination": "House lights up, folding chairs stacked—grieving the end of a run that can't be rehearsed again.",
  "Dealing with a Monopolizer": "One giant spotlight blinds the whole stage on a single actor—throw a flat in front of it so the others can be seen.",
  "Subgrouping": "Two corners whisper behind closed velvet; pull both cords at once to bring them back to center stage.",
  "Leadership Skill: Blocking": "Drop the heavy velvet between the sparks and the target without turning off the house lights.",
  "Leadership Skill: Linking": "Drag the floor cable from one lonely footlight to the other until their circles become a single walkway.",
  "Group Cohesiveness (Yalom)": "The invisible thread stitching six chairs into a single circle so nobody drops out of the scene.",
  "Yalom’s Catharsis": "The pressure valve finally blows in Act Two—loud, messy, and clearing the air for the rest of the play.",
  "Yalom’s Universality": "You walk onto the stage thinking your script is the only one in print, then hear six strangers reciting your exact lines.",
  "Yalom’s Altruism": "Handing someone else the spotlight heals the actor who forgot they had anything to give.",
  "Yalom’s Instillation of Hope": "Seeing someone in row three who survived Act One makes you believe you'll make it to intermission.",
  "Yalom’s Corrective Recapitulation of the Primary Family Group": "The cast begins arguing like brothers and mothers—and this time, the stage lets you rewrite the ending.",
  "Yalom’s Imitative Behavior": "Watch how the newcomer borrows the lead actor's posture before finding their own.",
  "Yalom’s Interpersonal Learning": "The stage becomes a mirror with twelve angles—you only learn how you sound by watching how the cast reacts.",
  "ASGW Four Group Types": "One group teaches the script, one processes the room, one fixes the deeper wound, and one just gets the set built.",
  "Limits of Confidentiality in Groups": "Tell the audience of one what stays in the theater—and admit you can’t lock the balcony door behind the cast.",
  "Laissez-Faire Leadership Style (Lewin)": "The director drops the clipboard and sits in the back row, leaving the cast to sink or swim on their own.",
  "Authoritarian vs. Democratic Leadership (Lewin)": "One director barks every mark from the booth; the other puts the blocking up to a cast vote."
};

/* ---- adapter (Claude): her riddles, by Ensemble (group) room ---- */
(function(){const R=MIRROR_RIDDLES_ENSEMBLE,PLAN={
 "casting": [
  "Group Screening & Selection",
  "Tuckman’s Stages of Group Development",
  "Yalom’s Instillation of Hope"
 ],
 "storm": [
  "Tuckman’s Storming Stage (Corey's Transition)",
  "Dealing with a Monopolizer"
 ],
 "stagelift": [
  "Tuckman’s Norming Stage",
  "Subgrouping",
  "Group Cohesiveness (Yalom)"
 ],
 "ghostlight": [
  "Tuckman’s Adjourning / Termination"
 ],
 "propsroom": [
  "Leadership Skill: Blocking",
  "Leadership Skill: Linking"
 ],
 "curtain": [
  "Yalom’s Catharsis",
  "Yalom’s Universality"
 ],
 "rolecall": [
  "Yalom’s Altruism",
  "Yalom’s Imitative Behavior"
 ],
 "psychodrama": [
  "Yalom’s Corrective Recapitulation of the Primary Family Group"
 ],
 "johari": [
  "Yalom’s Interpersonal Learning"
 ],
 "costumeshop": [
  "ASGW Four Group Types"
 ],
 "understudy": [
  "Limits of Confidentiality in Groups"
 ],
 "lightbooth": [
  "Laissez-Faire Leadership Style (Lewin)",
  "Authoritarian vs. Democratic Leadership (Lewin)"
 ]
};
 const out={};for(const room in PLAN)out[room]=PLAN[room].map(k=>R[k]).filter(Boolean);SVR_RIDDLES(out)})();
