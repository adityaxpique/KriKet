// ============================================================================
//  THE KRIKET LEAGUE: everything you need to change lives in this file.
//  The live invite: https://kriket-three.vercel.app/
// ============================================================================
window.INVITE = {
  league: "The Kriket League",
  hashtag: "#KriKet",
  tagline: "The partnership of a lifetime",

  // avatar = standing pose; action = bowling / batting pose used in the opening animation
  p1: { name: "Niket",   avatar: "assets/niket.webp",   action: "assets/niket-bowl.webp",  whatsapp: "918126438877" },
  p2: { name: "Krishna", avatar: "assets/krishna.webp", action: "assets/krishna-bat.webp", whatsapp: "919771882431" },
  music: "assets/music.mp3",             // background music; starts on the guest's first tap. "" to switch off
  together: "assets/couple.webp",        // arm in arm: closing section
  selected: "assets/handshake.webp",     // the handshake: "You've been selected" (RSVP)

  // drawn as sponsor logos (logos.js) at the top, on the boundary boards and in the footer
  sponsors: [
    { name: "Ghai" },
    { name: "Singh" }
  ],

  // the Final (wedding day): used in the hero, scoreboard and countdown
  mainDateISO: "2027-01-31",
  mainDateLabel: "31 Jan 2027",
  ground: "The Wild Crest, Jim Corbett",
  format: "3-Day Test · Unlimited fun",
  siteUrl: "https://kriket-three.vercel.app/",

  // the partnership counter on the scoreboard counts days from here
  partnershipSince: "2023-05-01",
  partnershipLabel: "May 2023",

  // ---- 1st innings: their story as a batting scorecard ----
  // r = the big number in the runs column, unit = the tiny caption under it.
  innings: [
    { when: "May 2023", title: "The First Date", how: "c Sunset b Dalai Hills",
      text: "A sunset at Dalai Hills. Niket opened the batting with 40 straight minutes on cricket and food, in a pair of hideous pink shoes. Krishna stayed at the crease anyway.",
      r: "40", unit: "minutes on cricket & food" },
    { when: "Jun – Oct 2023", title: "The Delhi Tour", how: "lbw (Lied 'Bout Work)",
      text: "Niket suddenly had 'a lot of work in Delhi'. Again. And again. And again. The only work was wooing Krishna. Home still doesn't know.",
      r: "∞", unit: "'work trips' to Delhi" },
    { when: "Nov 2023", title: "Officially Bf–Gf", how: "c Handmade Letters b Gidgidana",
      text: "After a lot of gidgidana, a stack of handmade letters and roughly a million dates, it was finally official.",
      r: "1M", unit: "dates (approx.)" },
    { when: "Feb 2024", title: "Goa, First Trip", how: "not out (somehow)",
      text: "Their first trip together. Nobody got drunk, nobody got lost, nobody got a tattoo. Nobody believes them either.",
      r: "0", unit: "bad decisions (officially)" },
    { when: "May 2025", title: "Proposal No. 1", how: "st Niket b The Beach",
      text: "Niket got down on one knee on a beach. Krishna said yes.",
      r: "1", unit: "knee down" },
    { when: "Jun 2025", title: "Proposal No. 2", how: "c & b Krishna",
      text: "Krishna returned the favour, down on her knees at Landour, Niket's favourite place. Series levelled 1–1.",
      r: "1", unit: "knee down, again" },
    { when: "Aug 2025", title: "ROKAFIED", how: "bowled (Pakdam Rokafied)",
      text: "Pakdam Rokafied. Even the two of them didn't know it was going to happen. Lol.",
      r: "W", unit: "clean bowled" }
  ],
  total: { score: "2 proposals · 1 Roka · 0 regrets", note: "declared, for life" },

  // ---- the series schedule. start/end are 24h India time (for calendars). ----
  events: [
    { name: "Shagun & Engagement", short: "Engagement", hindi: "शगुन · सगाई", dateISO: "2027-01-29", start: 17, end: 24,
      format: "Opening match · Day/Night", startText: "5 PM onwards",
      stumps: "Till the alcohol runs out, or chacha starts the naagin dance. Whichever comes first.",
      kit: "Indo-western, regal & festive" },
    { name: "Haldi", short: "Haldi", hindi: "हल्दी", dateISO: "2027-01-30", start: 10, end: 14,
      format: "Morning session", startText: "10 AM onwards",
      stumps: "Until the haldi runs out, or nobody is left with an untorn kurta.",
      kit: "White, cream or yellow" },
    { name: "Cocktail & Sangeet", short: "Sangeet", hindi: "संगीत", dateISO: "2027-01-30", start: 17, end: 24,
      format: "Day/Night · Nach Baliye edition", startText: "5 PM onwards",
      stumps: "Till the alcohol runs out. (It never will.)",
      kit: "Black tie & glam evening wear" },
    { name: "The Wedding", short: "Wedding", hindi: "विवाह", dateISO: "2027-01-31", start: 12, end: 18,
      format: "The Final", startText: "12 PM",
      stumps: "Till the sunset. Seven pheras, no super over needed.",
      kit: "Soft pastels for a day wedding", main: true }
  ],

  // ---- the ground ----
  venue: "The Wild Crest",
  venueLine: "Jim Corbett, Dhikuli, Uttarakhand",
  mapsUrl: "https://maps.app.goo.gl/4nhfV4xSwmFoSbKNA",

  // ---- dress code: the PDF you made, plus page previews ----
  dressPdf: "assets/dress-code.pdf",
  dressPages: ["assets/kit/page-1.webp", "assets/kit/page-2.webp", "assets/kit/page-3.webp", "assets/kit/page-4.webp", "assets/kit/page-5.webp"],

  // ---- laws of the game (house rules) ----
  laws: [
    { law: "Law 1", title: "Dancing is compulsory", text: "Especially during the powerplay, also known as the baraat." },
    { law: "Law 2", title: "No DRS on the food", text: "The buffet umpire's decision is final. Second helpings are always allowed." },
    { law: "Law 3", title: "Pink shoes are banned", text: "One incident in May 2023 was enough. The selectors are not taking questions." },
    { law: "Law 4", title: "Sledging allowed", text: "Only in the form of embarrassing stories at the Sangeet. Delhi 'work trips' are fair game." }
  ],

  rsvpBy: "31 December 2026"
};
