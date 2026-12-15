/* Her Behind-the-Glass phone messages (exact; her two halves joined at btg_msg_n10). Wired in index.html: btgPhone(). */
const BTG_PHONE_DATA = {
  contacts: [
    { id: "dispatch", name: "Booth 4 Dispatch", subtitle: "Shift Control / Telemetry" },
    { id: "unknown_417", name: "4:17", subtitle: "Unregistered / Misrouted Signal" },
    { id: "note_to_self", name: "Note to Self", subtitle: "Personal Shift Log" },
    { id: "sam", name: "Sam", subtitle: "Outside Line" }
  ],

  messages: [
    // --- 1. BOOTH 4 DISPATCH / SHIFT CONTROL ---
    {
      id: "btg_msg_d1",
      contact: "dispatch",
      wing: 1,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Shift 04 logged. For program continuity: keep the observation side dark, clear the frost, and tag the red object before you move to the next wing."
    },
    {
      id: "btg_msg_d2",
      contact: "dispatch",
      wing: 1,
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: Minor baseline variance in Booth 4. Nothing punitive. Please confirm the observer is seated behind the tinted pane — not standing on the norm curve."
    },
    {
      id: "btg_msg_d3",
      contact: "dispatch",
      wing: 2,
      trigger: "red_object",
      tier: "AMB",
      text: "Booth 4 Dispatch: Your galvanic skin response spiked in Wing 2. We'd call that boundary drift. Gentle reminder: you are calibrating the Dollhouse... not living in it."
    },
    {
      id: "btg_msg_d4",
      contact: "dispatch",
      wing: 3,
      trigger: "wing_enter",
      tier: "OUT",
      text: "Booth 4 Dispatch: Please refrain from tapping the partition during Remy’s 3 a.m. session. Subject reactivity skews the baseline, and we’d hate to note it in your file."
    },
    {
      id: "btg_msg_d5",
      contact: "dispatch",
      wing: 3,
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: Audio from the 3 a.m. line is bleeding into the booth. If the empty chair addresses you by name, mute your headset. That’s procedure, not concern."
    },
    {
      id: "btg_msg_d6",
      contact: "dispatch",
      wing: 4,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Ministry sensors flagged an unregistered silhouette inside the booth. Keep your badge turned inward toward the dark. We’ll reconcile the headcount later."
    },
    {
      id: "btg_msg_d7",
      contact: "dispatch",
      wing: 4,
      trigger: "red_object",
      tier: "OUT",
      text: "Booth 4 Dispatch: Red object #14 was logged from inside Booth 4, not the floor below. Please re-verify your intake badge... at your earliest convenience."
    },
    {
      id: "btg_msg_d8",
      contact: "dispatch",
      wing: 5,
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: Hearing transcript #09 is sealed under Section B, for everyone’s protection. Do not reply to inquiries from Dr. Vale’s office."
    },
    {
      id: "btg_msg_d9",
      contact: "dispatch",
      wing: 6,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Unauthorized backlight in Wing 6. Step away from the dimmer — you’re absorbing residual affect. Emotional regulation is part of your shift."
    },
    {
      id: "btg_msg_d10",
      contact: "dispatch",
      wing: 7,
      trigger: "red_object",
      tier: "AMB",
      text: "Booth 4 Dispatch: Spotlight glare has crossed the observation threshold. You are no longer logging group cohesion... you are participating in it. Please step back."
    },
    {
      id: "btg_msg_d11",
      contact: "dispatch",
      area: "The Control Room",
      trigger: "room_clear",
      tier: "OUT",
      text: "Booth 4 Dispatch: The Solomon four-group design requires two un-pretested arms. Stop feeding answers through the patchbay to the subjects below. This is a design-integrity matter."
    },
    {
      id: "btg_msg_d12",
      contact: "dispatch",
      wing: 8,
      trigger: "red_object",
      tier: "AMB",
      text: "Booth 4 Dispatch: File 00 is sealed for your protection. Please do not invert the master breaker. Curiosity is noted — not rewarded.",
      replies: [
        { label: "[Clinical] Acknowledged. Returning to standard protocol.", response: "Booth 4 Dispatch: Protocol lock confirmed. Remain seated until 04:18." },
        { label: "[Personal] Why does File 00 have my handwriting on it?", response: "Booth 4 Dispatch: [SIGNAL INTERRUPTED — UNAUTHORIZED QUERY]" }
      ]
    },
    {
      id: "btg_msg_d13",
      contact: "dispatch",
      area: "The Exam Room",
      trigger: "wing_enter",
      tier: "AMB",
      text: "Booth 4 Dispatch: Final evaluation complete. Thank you for your cooperation. Remain in Booth 4 until Shift Control unlocks the outer door.",
      replies: [
        { label: "[Clinical] Standing by for shift relief.", response: "Booth 4 Dispatch: Relief team delayed. Keep your eyes off the ceiling glass." },
        { label: "[Defiant] The outer door has been bolted from the inside since 4:17.", response: "Booth 4 Dispatch: [NO CARRIER]" }
      ]
    },

    // --- 2. THE UNKNOWN ONES ("4:17" & MISROUTED LEAKS) ---
    {
      id: "btg_msg_u1",
      contact: "unknown_417",
      wing: 1,
      trigger: "mirror_complete",
      tier: "OUT",
      text: "4:17: You keep wiping the dust off my side of the mirror. Did you ever notice it only collects on yours?"
    },
    {
      id: "btg_msg_u2",
      contact: "unknown_417",
      wing: 1,
      trigger: "room_clear",
      tier: "OUT",
      text: "4:17: You graded June’s pulse on the screen, Archivist. Did you check whose wrist the sensor is strapped to?"
    },
    {
      id: "btg_msg_u3",
      contact: "unknown_417",
      wing: 1,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Nursery-02): Gray—the dollhouse wallpaper just shifted to cyan on its own. Tell Marlowe to stop running tests on our floor."
    },
    {
      id: "btg_msg_u4",
      contact: "unknown_417",
      wing: 2,
      trigger: "mirror_complete",
      tier: "OUT",
      text: "4:17: Every time you mark a topic \"Not quite,\" the room gets a little colder in here."
    },
    {
      id: "btg_msg_u5",
      contact: "unknown_417",
      wing: 2,
      trigger: "room_clear",
      tier: "OUT",
      text: "4:17: You left the Dollhouse lamp on again. The silhouette in the corner remembers your footsteps."
    },
    {
      id: "btg_msg_u6",
      contact: "unknown_417",
      wing: 2,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Ext. 304): Remy—if you’re still awake on the 3 a.m. line, don’t answer the door. The second chair isn’t empty tonight."
    },
    {
      id: "btg_msg_u7",
      contact: "unknown_417",
      wing: 3,
      trigger: "mirror_complete",
      tier: "AMB",
      text: "4:17: Dr. Vane pulled up a second chair for you. Why are you still pretending there’s glass between us?"
    },
    {
      id: "btg_msg_u8",
      contact: "unknown_417",
      wing: 3,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Diner-06): Cole—the 3 a.m. jukebox is playing the reel-to-reel tape from Dr. Vane’s office. Track 4 isn't on the menu."
    },
    {
      id: "btg_msg_u9",
      contact: "unknown_417",
      wing: 4,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Gala-09): Who unredacted the Booth 4 trials from the Ethics packet? Vale is asking for names."
    },
    {
      id: "btg_msg_u10",
      contact: "unknown_417",
      wing: 5,
      trigger: "mirror_complete",
      tier: "OUT",
      text: "4:17: Five weights hang that chandelier, and you’re standing right underneath the heaviest one."
    },
    {
      id: "btg_msg_u11",
      contact: "unknown_417",
      wing: 5,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Stage-07): Mara—there’s someone sitting in the dark booth behind the velvet curtain with a red clipboard. Is that part of Act Two?"
    },
    {
      id: "btg_msg_u12",
      contact: "unknown_417",
      wing: 6,
      trigger: "memory_gate",
      tier: "OUT",
      text: "Unknown (Precinct-00): Hale—the witness clock stopped at 4:17 in all eight rooms. Stop looking at the floor and look at the ceiling glass."
    },
    {
      id: "btg_msg_u13",
      contact: "unknown_417",
      wing: 7,
      trigger: "mirror_complete",
      tier: "AMB",
      text: "4:17: I’m not one of the eight subjects, Archivist. I’m the version of you that stayed behind when the booth door clicked shut."
    },
    {
      id: "btg_msg_u14",
      contact: "unknown_417",
      area: "The Instrument Room",
      trigger: "mirror_complete",
      tier: "AMB",
      text: "4:17: Every ruler in this room was carved to your exact height—and you still keep hitting your head on the ceiling."
    },
    {
      id: "btg_msg_u15",
      contact: "unknown_417",
      wing: 8,
      trigger: "room_clear",
      tier: "OUT",
      text: "4:17: Seven cases closed, one still open on your desk. Look at the intake photo in File 00 before Dr. Rook shreds it."
    },
    {
      id: "btg_msg_u16",
      contact: "unknown_417",
      wing: 8,
      trigger: "red_object",
      tier: "AMB",
      text: "4:17: Clock’s at 4:16. Flip the breaker before it rolls over."
    },
    {
      id: "btg_msg_u17",
      contact: "unknown_417",
      area: "The Exam Room",
      trigger: "red_object",
      tier: "AMB",
      text: "Unknown (Booth-04-Archive): Intake #00: June / Remy / Mira / Sloane / Cole / Juno / Hale — composite profile active. Do not wake the subject."
    },

    // --- 3. THE "NOTE TO SELF" THREAD (SILENT BADGE-ONLY LOGS) ---
    {
      id: "btg_msg_n1",
      contact: "note_to_self",
      wing: 1,
      trigger: "wing_enter",
      tier: "OUTBACK",
      text: "Note to Self [Pre-Shift Timestamp]: Raw to z: subtract mean, divide by SD. Don’t forget to check June’s baseline before the 4:17 reset."
    },
    {
      id: "btg_msg_n2",
      contact: "note_to_self",
      wing: 1,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Test-retest only works if the room stays the same. Something in Booth 4 keeps changing between shifts."
    },
    {
      id: "btg_msg_n3",
      contact: "note_to_self",
      wing: 2,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Object permanence check: just because you turn off the booth lamp doesn't mean the things on the other side stop watching you."
    },
    {
      id: "btg_msg_n4",
      contact: "note_to_self",
      wing: 3,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Transference note: if you catch yourself flinching at Dr. Vane’s voice, check whose name is on your own badge."
    },
    {
      id: "btg_msg_n5",
      contact: "note_to_self",
      wing: 4,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: The Glass Ministry doesn’t actually look at faces. They only look at what fits the frame."
    },
    {
      id: "btg_msg_n6",
      contact: "note_to_self",
      wing: 5,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Assent isn’t consent. If someone locked the door from the outside, the signature doesn’t count."
    },
    {
      id: "btg_msg_n7",
      contact: "note_to_self",
      wing: 6,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Super’s rainbow only works if you don’t burn out every fuse on one role. How many hours have you been clocked into Booth 4?"
    },
    {
      id: "btg_msg_n8",
      contact: "note_to_self",
      wing: 7,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Stop calling it \"observation.\" You’ve been sitting in the balcony with the house lights down for three days."
    },
    {
      id: "btg_msg_n9",
      contact: "note_to_self",
      area: "The Control Room",
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Hawthorne effect reminder: people act differently when they know the glass is backlit. Check which side of the mirror the light is on."
    },
    {
      id: "btg_msg_n10",
      contact: "note_to_self",
      area: "The Psychometrician",
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: Differential Item Functioning: if an item fails everyone except the person who wrote the key, the test isn't measuring ability—it's a trap."
    },
    {
      id: "btg_msg_n11",
      contact: "note_to_self",
      wing: 8,
      trigger: "mirror_complete",
      tier: "OUTBACK",
      text: "Note to Self: Dissociative fugue symptoms: sudden travel, lost time, unfamiliar badge on your coat. Check your pockets before talking to Dr. Rook."
    },
    {
      id: "btg_msg_n12",
      contact: "note_to_self",
      wing: 8,
      trigger: "red_object",
      tier: "OUTBACK",
      text: "Note to Self: If you wake up in Booth 4 and don’t remember walking in—do NOT trust Dispatch. Look at the red objects in reverse order."
    },
    {
      id: "btg_msg_n13",
      contact: "note_to_self",
      area: "The Exam Room",
      trigger: "memory_gate",
      tier: "OUTBACK",
      text: "Note to Self: Look at the first letter of every red object you tagged. You didn't collect them for the Institute—you left them to find your way out."
    },

    // --- 4. SAM (THE OUTSIDE ANCHOR) ---
    {
      id: "btg_msg_s1",
      contact: "sam",
      wing: 1,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Left soup on the stove if you get back late. Good luck with the final practice exam—don’t stay at the lab past midnight."
    },
    {
      id: "btg_msg_s2",
      contact: "sam",
      wing: 2,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Still cramming developmental stages? You texted me \"object permanence\" at 2 a.m. with no context lol.",
      replies: [
        { label: "[Brush off] Sorry, brain is fried. Just finishing a shift.", response: "Sam: Okay, just don't pull an all-nighter again." },
        { label: "[Slip] Did I? I don’t remember sending that.", response: "Sam: ...are you messing with me or are you actually exhausted?" }
      ]
    },
    {
      id: "btg_msg_s3",
      contact: "sam",
      wing: 3,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Hey, you left your CPCE flashcards on the kitchen table. Want me to drop them off at the front desk or are you already done?",
      replies: [
        { label: "[Reassure] Keep them there—I’ve got everything I need in front of me.", response: "Sam: Sounds good, text me when you're heading out." },
        { label: "[Confused] I brought my flashcards with me. They’re right here on the console.", response: "Sam: Wait what? I’m literally looking at them on our table right now." }
      ]
    },
    {
      id: "btg_msg_s4",
      contact: "sam",
      wing: 4,
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Hey—your phone’s been going straight to a weird dial tone all afternoon. Are you still at the building on 4th Street?"
    },
    {
      id: "btg_msg_s5",
      contact: "sam",
      wing: 5,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Sam: It’s been two days. Your advisor said your exam isn’t until next week, so what shift are you actually covering?"
    },
    {
      id: "btg_msg_s6",
      contact: "sam",
      wing: 6,
      trigger: "room_clear",
      tier: "AMB",
      text: "Sam: I drove past 4th Street after work. The lobby is dark and there’s no \"Booth 4\" on the directory. Call me back, please."
    },
    {
      id: "btg_msg_s7",
      contact: "sam",
      area: "The Instrument Room",
      trigger: "room_clear",
      tier: "OUT",
      text: "Sam: Just checking in—your location pin on my phone hasn't moved from that corner of 4th Street since yesterday evening. Everything okay?"
    },
    {
      id: "btg_msg_s8",
      contact: "sam",
      wing: 7,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Sam: I got a weird call from your number at 4:17—just breathing and static. Tell me where you are.",
      replies: [
        { label: "[Clinical] I’m fine. Just wrapping up an ethics review. Go to sleep.", response: "Sam: That doesn't even sound like you. Pick up when I call." },
        { label: "[Honest] I’m still inside. If I don’t come out tonight, look for File 00.", response: "Sam: What is File 00?! Stay right there, I’m coming down to 4th Street." }
      ]
    },
    {
      id: "btg_msg_s9",
      contact: "sam",
      wing: 8,
      trigger: "wing_enter",
      tier: "AMB",
      text: "Sam: I talked to the security guard downstairs. He said nobody’s signed into the fourth-floor observation rooms in three years. Please text me back right now."
    },
    {
      id: "btg_msg_s10",
      contact: "sam",
      area: "The Exam Room",
      trigger: "room_clear",
      tier: "AMB",
      text: "Sam: I’m standing outside the 4th Street doors. I can see a faint red light flickering on the fourth floor. Tell me how to get up there.",
      replies: [
        { label: "[Protect] Go home, Sam. Don’t come inside the building.", response: "Sam: I’m not leaving until you walk out of those doors." },
        { label: "[Guide] Wait by the glass. I’m flipping the master breaker now.", response: "Sam: Hurry—the lights in the stairwell just went out!" }
      ]
    }
  ]
};
