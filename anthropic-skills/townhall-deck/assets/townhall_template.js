const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "LimeChat April 2026 Townhall";

// ── Brand Colors ──────────────────────────────────────
const BG        = "163828";   // Dark forest green (background)
const CREAM     = "F0EAC8";   // Cream for slide headings
const GOLD      = "F0BF2C";   // Gold/amber for accents & asterisks
const LIME      = "BCDF3A";   // Bright lime for cover & section dividers
const CARD_BG   = "F6F1D6";   // Warm cream for content cards
const DARK_TEXT = "182E1E";   // Dark green for card body text
const WHITE     = "FFFFFF";
const TAB_GOLD  = "F5C428";   // Yellow for decorative card tabs
const NUM_GREEN = "1A5A30";   // Number accent on goals cards
const SHADOW_COLOR = "000000";

// ── Helpers ───────────────────────────────────────────
// Fresh shadow object every call (PptxGenJS mutates these)
const mkS = () => ({ type:"outer", blur:10, offset:3, angle:135, color:SHADOW_COLOR, opacity:0.13 });

// LimeChat logo badge (top-right corner)
function logo(s) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x:8.58, y:0.1, w:1.28, h:0.42, rectRadius:0.07,
    fill:{ color:WHITE }, line:{ color:"CCCCCC", width:0.5 }
  });
  s.addText("LimeChat", {
    x:8.58, y:0.1, w:1.28, h:0.42,
    fontSize:10, bold:true, color:"1B3D25", align:"center", valign:"middle"
  });
}

// Slide title (top-left area)
function title(s, text, opts={}) {
  const { color=CREAM, fontSize=36, y=0.33 } = opts;
  s.addText(text, {
    x:0.42, y, w:8.0, h:0.72,
    fontSize, bold:true, color, fontFace:"Arial",
    valign:"middle", margin:0
  });
}

// Content card (notepad style) with optional tab decorations
function card(s, bullets, opts={}) {
  const { x=0.42, y=1.18, w=9.16, h=4.1 } = opts;

  // Card background
  s.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h, fill:{ color:CARD_BG }, shadow:mkS()
  });

  // Three decorative tabs at top-right (like sticky note tabs)
  const tW=0.15, tH=0.30, tGap=0.1;
  const tStartX = x + w - (tW*3 + tGap*2) - 0.18;
  [0,1,2].forEach(i => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: tStartX + i*(tW+tGap), y: y-0.07, w:tW, h:tH,
      fill:{ color:TAB_GOLD }
    });
  });

  // Bullet text (bold paragraphs, no bullet markers — matches template style)
  const items = bullets.map((b, i) => ({
    text: b,
    options: { bold:true, breakLine: i < bullets.length - 1, paraSpaceAfter: i < bullets.length-1 ? 10 : 0 }
  }));

  s.addText(items, {
    x: x+0.28, y: y+0.42, w: w-0.5, h: h-0.58,
    fontSize:14, color:DARK_TEXT, fontFace:"Arial",
    valign:"top", align:"left"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 1 — COVER
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);

  // Left asterisk star (gold)
  s.addText("\u2733", { x:0.18, y:1.2, w:0.75, h:0.75, fontSize:44, color:GOLD, bold:true, align:"center" });

  // "The" label
  s.addText("The", { x:0.88, y:1.1, w:2.5, h:0.48, fontSize:21, color:CREAM, fontFace:"Arial" });

  // LIMECHAT
  s.addText("LIMECHAT", {
    x:0.88, y:1.48, w:7.6, h:1.0, fontSize:68, bold:true, color:CREAM, fontFace:"Arial Black"
  });

  // TOWNHALL
  s.addText("TOWNHALL", {
    x:0.88, y:2.42, w:6.6, h:1.0, fontSize:68, bold:true, color:CREAM, fontFace:"Arial Black"
  });

  // Right bottom asterisk
  s.addText("\u2733", { x:7.9, y:2.85, w:0.75, h:0.75, fontSize:44, color:GOLD, bold:true, align:"center" });

  // Divider line
  s.addShape(pres.shapes.LINE, {
    x:0.55, y:3.62, w:8.9, h:0,
    line:{ color:"FFFFFF", width:0.5, transparency:55 }
  });

  // Date line: "April, 2026"
  s.addText([
    { text:"April, ", options:{ color:LIME, bold:true } },
    { text:"2026",    options:{ color:WHITE } }
  ], { x:0.5, y:3.8, w:9, h:0.5, fontSize:20, align:"center" });

  // Tagline
  s.addText("Q1 done. Q2 starts now.", {
    x:0.5, y:4.28, w:9, h:0.42, fontSize:16, color:WHITE, align:"center"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 2 — GROUND RULES
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);

  // Left side text
  s.addText([
    { text:"Hello People of\n", options:{ color:WHITE } },
    { text:"LimeChat!",         options:{ color:LIME  } }
  ], { x:0.5, y:1.1, w:4.0, h:1.8, fontSize:27, bold:true, fontFace:"Arial" });

  s.addText("Let\u2019s start the awesomeness already!", {
    x:0.5, y:2.95, w:3.9, h:0.52, fontSize:13.5, color:WHITE, fontFace:"Arial"
  });

  // Sun shape (decorative – simple yellow circle)
  s.addShape(pres.shapes.OVAL, {
    x:0.7, y:3.55, w:1.1, h:1.1, fill:{ color:GOLD }
  });
  s.addText("\u2605", { x:0.7, y:3.55, w:1.1, h:1.1, fontSize:32, color:"CC8800", align:"center", valign:"middle" });

  // Right card
  s.addShape(pres.shapes.RECTANGLE, {
    x:4.75, y:0.85, w:5.05, h:4.45, fill:{ color:CARD_BG }, shadow:mkS()
  });
  [0,1,2].forEach(i => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: 4.75 + 0.2 + i*0.25, y:0.78, w:0.15, h:0.3, fill:{ color:TAB_GOLD }
    });
  });

  s.addText("Ground Rules", {
    x:5.0, y:1.1, w:4.5, h:0.52, fontSize:19, bold:true, color:DARK_TEXT, fontFace:"Arial"
  });

  const rules = [
    "Keep your mic off during the meeting",
    "Ask your questions by raising your hand",
    "Questions will be addressed in Q\u0026A after the meeting",
    "Slides will be shared after the session ends",
    "Each town hall will be recorded by the presenter"
  ];
  s.addText(rules.map((r,i) => ({
    text:r, options:{ bullet:true, breakLine: i < rules.length-1, paraSpaceAfter:7 }
  })), { x:5.0, y:1.7, w:4.55, h:3.3, fontSize:12.5, color:DARK_TEXT, fontFace:"Arial" });
}

// ══════════════════════════════════════════════════════
// SLIDE 3 — VISION & MISSION
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);

  // Vertical divider
  s.addShape(pres.shapes.LINE, {
    x:5.0, y:0.35, w:0, h:5.0, line:{ color:WHITE, width:0.5, transparency:60 }
  });

  // Vision left
  s.addShape(pres.shapes.OVAL, { x:0.8, y:0.65, w:1.55, h:1.55, fill:{ color:"1E4830" } });
  s.addText("\u25CE", { x:0.8, y:0.65, w:1.55, h:1.55, fontSize:46, align:"center", valign:"middle", color:CREAM });
  s.addText("Vision", {
    x:0.55, y:2.45, w:4.0, h:0.65, fontSize:42, bold:true, color:LIME, fontFace:"Arial Black"
  });
  s.addText("Driving Exceptional Experiences\nthrough Conversations", {
    x:0.55, y:3.2, w:4.1, h:1.1, fontSize:14.5, color:WHITE, fontFace:"Arial"
  });

  // Mission right
  s.addShape(pres.shapes.OVAL, { x:5.7, y:0.65, w:1.55, h:1.55, fill:{ color:"1E4830" } });
  s.addText("\u2691", { x:5.7, y:0.65, w:1.55, h:1.55, fontSize:46, align:"center", valign:"middle", color:CREAM });
  s.addText("Mission", {
    x:5.5, y:2.45, w:4.0, h:0.65, fontSize:42, bold:true, color:LIME, fontFace:"Arial Black"
  });
  s.addText("Disrupting Communication and Insights\nthrough WhatsApp, AI Chat, and Voice", {
    x:5.5, y:3.2, w:4.1, h:1.4, fontSize:14.5, color:WHITE, fontFace:"Arial"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 4 — Q1 2026 IN REVIEW (intro)
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Q1 2026 in Review");

  const priorities = [
    "Enterprise and\nVoice Growth",
    "Tech Scaling\nand Stability",
    "Re-imagine Your\nRole with AI"
  ];

  const cW=2.82, cH=2.45, startX=0.56, cY=1.75, gap=0.21;
  priorities.forEach((p, i) => {
    const x = startX + i*(cW+gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y:cY, w:cW, h:cH, fill:{ color:CARD_BG }, shadow:mkS() });
    s.addText(`${i+1}.`, { x:x+0.2, y:cY+0.22, w:0.65, h:0.52, fontSize:26, bold:true, color:NUM_GREEN });
    s.addText(p, { x:x+0.2, y:cY+0.82, w:cW-0.3, h:1.3, fontSize:15, bold:true, color:DARK_TEXT });
  });

  s.addText("Let\u2019s see how we did on our key priorities!", {
    x:0.5, y:4.75, w:9, h:0.42, fontSize:16, bold:true, color:GOLD, align:"center"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 5 — PRIORITY 1: ENTERPRISE & VOICE GROWTH
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Priority 1 \u2014 Enterprise & Voice Growth", { fontSize:30 });
  card(s, [
    "Hit our ambitious 400K ARR target \u2014 an all-time high!",
    "200K from chat + 200K from voice \u2014 voice is already contributing 50% of revenue",
    "Closed strong enterprise logos and built a 1M+ pipeline for Q2",
    "Enterprise sales cycles speeding up \u2014 live bot-building workshops are converting faster",
    "Enterprise onboarding velocity improving with the bot builder end-to-end"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 6 — PRIORITY 2: TECH SCALING & STABILITY
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Priority 2 \u2014 Tech Scaling & Stability", { fontSize:30 });
  card(s, [
    "Good burn reduction \u2014 from BSP shifts, USD gains, and mmlite migrations",
    "Closed Q1 with all-time high collections",
    "Runwal onboarded in 2 months \u2014 our first end-to-end bot builder client, and they\u2019re super happy",
    "Onboarding speed improving across the board with bot builder adoption"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 7 — PRIORITY 3: RE-IMAGINE YOUR ROLE WITH AI
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Priority 3 \u2014 Re-imagine Your Role with AI", { fontSize:26 });
  card(s, [
    "Show & tell sessions to speed up enterprise deals \u2014 building live bots in front of clients is winning",
    "AI used to generate decks, business cases and proposals at speed",
    "Bot builder adopted throughout the onboarding process",
    "Team is shipping AI workflows across GTM \u2014 this is just the start"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 8 — WHAT WE DID DIFFERENTLY
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "What We Did Differently");
  card(s, [
    "Show & tell workshops to convert enterprise deals faster",
    "Using AI to generate decks, business cases and proposals",
    "Adopted the bot builder end-to-end in the onboarding process",
    "Building live bots in front of clients \u2014 speeding up both sales and implementation",
    "Enterprise sales cycles shortening meaningfully quarter over quarter"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 9 — NEW LOGOS WON
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "New Logos Won!", { color:GOLD });

  const logos = [
    "Snitch", "Sleep Company", "ICICI Prudential", "Policybazaar",
    "Lectrix EV", "Home Essentials", "Culture Circle"
  ];

  const lW=2.05, lH=0.88, lGap=0.18;
  // Row 1: first 4
  logos.slice(0,4).forEach((name,i) => {
    const x = 0.42 + i*(lW+lGap);
    s.addShape(pres.shapes.RECTANGLE, { x, y:1.42, w:lW, h:lH, fill:{ color:WHITE }, shadow:mkS(), line:{ color:"E0E0E0", width:0.5 } });
    s.addText(name, { x, y:1.42, w:lW, h:lH, fontSize:12, bold:true, color:"2A2A2A", align:"center", valign:"middle" });
  });

  // Row 2: last 3 (centered)
  const r2Total = 3*lW + 2*lGap;
  const r2X = (10 - r2Total) / 2;
  logos.slice(4).forEach((name,i) => {
    const x = r2X + i*(lW+lGap);
    s.addShape(pres.shapes.RECTANGLE, { x, y:2.5, w:lW, h:lH, fill:{ color:WHITE }, shadow:mkS(), line:{ color:"E0E0E0", width:0.5 } });
    s.addText(name, { x, y:2.5, w:lW, h:lH, fontSize:12, bold:true, color:"2A2A2A", align:"center", valign:"middle" });
  });

  // Caption
  s.addText("Across BFSI, D2C, Real Estate, EV, Education and more", {
    x:0.5, y:3.65, w:9, h:0.38, fontSize:13, color:CREAM, align:"center", italic:true
  });

  // Stat callout
  s.addText("Voice = 50% of new revenue   |   1M+ pipeline for Q2", {
    x:0.5, y:4.2, w:9, h:0.48, fontSize:15, bold:true, color:GOLD, align:"center"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 10 — WHAT DIDN'T GO WELL
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "What Didn\u2019t Go Well");
  card(s, [
    "Poor bot response quality + CRM issues in March \u2014 led to bad experiences and some churn",
    "Mid-market sales were slower than planned",
    "Some enterprise deals slipped to Q2",
    "Mid-market onboardings running delayed \u2014 seeing churn and poor experiences",
    "Testing and audit regularity needs to improve",
    "AI adoption internally is still inconsistent across teams"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 11 — SECTION DIVIDER
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);

  s.addText([
    { text:"Q2 2026:\n",            options:{ color:LIME,  bold:true } },
    { text:"Time to Accelerate",    options:{ color:LIME,  bold:true } }
  ], { x:0.5, y:1.45, w:9, h:2.5, fontSize:54, fontFace:"Arial Black", align:"center" });
}

// ══════════════════════════════════════════════════════
// SLIDE 12 — Q2 PRIORITIES
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Q2 2026 Priorities");

  const priorities = [
    "Faster Enterprise\n& Voice Growth",
    "AI Workflows\n(90% Automation)",
    "Scale & Quality\nfor 3x Load"
  ];

  const cW=2.82, cH=2.45, startX=0.56, cY=1.75, gap=0.21;
  priorities.forEach((p, i) => {
    const x = startX + i*(cW+gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y:cY, w:cW, h:cH, fill:{ color:CARD_BG }, shadow:mkS() });
    s.addText(`${i+1}.`, { x:x+0.2, y:cY+0.22, w:0.65, h:0.52, fontSize:26, bold:true, color:NUM_GREEN });
    s.addText(p, { x:x+0.2, y:cY+0.82, w:cW-0.3, h:1.3, fontSize:15, bold:true, color:DARK_TEXT });
  });

  s.addText("Preparing LimeChat to become a 10M ARR company", {
    x:0.5, y:4.75, w:9, h:0.42, fontSize:15, bold:true, color:GOLD, align:"center"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 13 — FASTER ENTERPRISE & VOICE GROWTH
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Faster Enterprise & Voice Growth");
  card(s, [
    "Quick demos first \u2014 show a working bot before any long discovery call",
    "More in-person meetings with enterprise stakeholders to build trust faster",
    "Business cases built rapidly with AI \u2014 ROI-first conversations win deals",
    "Faster voice demos \u2014 target: 48 hours from first call to demo-ready voice agent",
    "Expand within existing logos \u2014 more use cases, more BUs, more revenue per account"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 14 — AI WORKFLOWS: 90% AUTOMATION
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "AI Workflows \u2014 90% Automation");
  card(s, [
    "Outreach and follow-ups: fully AI-drafted, human-reviewed before sending",
    "Sales intelligence: AI-generated prospect research, insights, and talking points",
    "Decks, business cases, proposals: AI builds the first draft in minutes",
    "Demo building: AI-assisted bot configuration directly from requirement docs",
    "Testing \u0026 audits: AI-run QA across bots, voice, CRM, and marketing campaigns",
    "Goal: every repetitive workflow has an AI agent running it by end of Q2"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 15 — SCALE & QUALITY: 3x READY
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Scale & Quality: 3x Ready");
  card(s, [
    "Infrastructure designed to handle 3x current load without degradation",
    "Automated tests running continuously across all systems",
    "AI-powered audits on bots, voice agents, CRM integrations, and marketing flows",
    "Quality gates before every customer go-live \u2014 no more production surprises",
    "Zero-downtime onboarding target \u2014 the first-week experience defines retention"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 16 — ORG CHANGES: PODS GOING LIVE
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Org Changes: Pods Going Live This Quarter", { fontSize:26 });
  card(s, [
    "Completing our transition into Enterprise and Mid-Market pods in Q2",
    "Mid-Market Pod: all accounts with < 1M traffic \u2014 owns sales, onboarding, success, FDEs",
    "Enterprise Pod: named logos and accounts > 1M traffic \u2014 dedicated resources throughout",
    "Each pod has its own targets, communication cadence, and ops setup",
    "Faster decisions, clearer accountability, and better customer experiences for both segments"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 17 — HIRING
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "WE ARE HIRING! \u2014 Growth Mode", { color:GOLD });
  card(s, [
    "Sales: Enterprise AEs, Mid-Market AEs, SDRs \u2014 scaling our GTM engine",
    "Success: Enterprise and Mid-Market CSMs \u2014 to retain, expand, and delight customers",
    "Rest of scale-up (onboarding, product, tech, ops) \u2192 AI-driven efficiency, not just headcount",
    "Every new hire should be able to do 2x the work of a traditional hire using AI tools",
    "We are preparing LimeChat to operate as a 10M ARR company \u2014 that means hiring for that future now"
  ]);
}

// ══════════════════════════════════════════════════════
// SLIDE 18 — CLAUDE HACKATHON CHALLENGE
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Company Challenge: Claude Hackathon!", { color:LIME, fontSize:26 });

  // Card background
  s.addShape(pres.shapes.RECTANGLE, {
    x:0.42, y:1.18, w:9.16, h:4.1, fill:{ color:CARD_BG }, shadow:mkS()
  });
  [0,1,2].forEach(i => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.42 + 0.18 + i*0.25, y:1.11, w:0.15, h:0.30, fill:{ color:TAB_GOLD }
    });
  });

  // Big heading inside card
  s.addText("Company-Wide Claude Hackathon", {
    x:0.75, y:1.38, w:8.5, h:0.6, fontSize:22, bold:true, color:DARK_TEXT, fontFace:"Arial"
  });
  s.addText("Next Week!", {
    x:0.75, y:1.9, w:3, h:0.48, fontSize:19, bold:true, color:NUM_GREEN
  });

  // Details
  const details = [
    "\u25B6  Teams of 2\u20133 people (cross-functional teams encouraged!)",
    "\u2605  Exciting prizes for the top 2 winning teams",
    "\u25CB  Build AI workflows that make LimeChat 10x faster",
    "\u26A1  Any tool, any use case \u2014 sales, onboarding, product, support",
    "\u25C6  Show your work, share the playbook with the whole company"
  ];
  s.addText(details.map((d,i) => ({
    text:d, options:{ breakLine: i < details.length-1, paraSpaceAfter: i < details.length-1 ? 9 : 0 }
  })), {
    x:0.75, y:2.55, w:8.3, h:2.55, fontSize:14, color:DARK_TEXT, fontFace:"Arial"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 19 — CORE VALUES WINNERS
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);
  title(s, "Core Values Winners!");

  const values = [
    { value:"Striving for\nExcellence",       winner:"Dipti",  icon:"\u2605" },
    { value:"Moving with\nVelocity",           winner:"Javeed", icon:"\u26A1" },
    { value:"Sticking to our\nCommitments",    winner:"Ankita", icon:"\u2713" },
    { value:"Over-\nCommunication",            winner:"",       icon:"\u25C6" },
    { value:"Winning\nTogether",               winner:"",       icon:"\u25CF" }
  ];

  const cW=1.72, cH=3.05, startX=0.32, cY=1.35, gap=0.17;

  values.forEach((v, i) => {
    const x = startX + i*(cW+gap);

    // Card
    s.addShape(pres.shapes.RECTANGLE, { x, y:cY, w:cW, h:cH, fill:{ color:CARD_BG }, shadow:mkS() });

    // Icon circle background
    s.addShape(pres.shapes.OVAL, {
      x: x+(cW-0.72)/2, y:cY+0.2, w:0.72, h:0.72, fill:{ color:"DCF0C8" }
    });
    s.addText(v.icon, {
      x: x+(cW-0.72)/2, y:cY+0.2, w:0.72, h:0.72,
      fontSize:22, align:"center", valign:"middle"
    });

    // Value label
    s.addText(v.value, {
      x:x+0.08, y:cY+1.05, w:cW-0.16, h:0.95,
      fontSize:11, color:DARK_TEXT, align:"center", fontFace:"Arial"
    });

    // Winner name box
    if (v.winner) {
      s.addShape(pres.shapes.RECTANGLE, {
        x:x+0.15, y:cY+2.15, w:cW-0.3, h:0.45,
        fill:{ color:WHITE }, shadow:mkS()
      });
      s.addText(v.winner, {
        x:x+0.15, y:cY+2.15, w:cW-0.3, h:0.45,
        fontSize:12, bold:true, color:DARK_TEXT, align:"center", valign:"middle"
      });
    }

    // Stem line at bottom
    s.addShape(pres.shapes.LINE, {
      x:x+cW/2, y:cY+cH, w:0, h:0.28,
      line:{ color:"5A8A5A", width:1.5 }
    });
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 20 — CLOSING
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);

  s.addText([
    { text:"Let\u2019s build the\n",      options:{ color:GOLD, bold:true } },
    { text:"10M ARR company.",            options:{ color:GOLD, bold:true } }
  ], {
    x:0.5, y:1.55, w:9, h:2.5,
    fontSize:46, fontFace:"Arial Black", align:"center"
  });
}

// ══════════════════════════════════════════════════════
// SLIDE 21 — Q & A
// ══════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color:BG };
  logo(s);

  s.addText("Q and A", {
    x:0.5, y:2.0, w:9, h:1.5,
    fontSize:44, bold:true, color:WHITE, align:"center", fontFace:"Arial"
  });
}

// ── Write file ────────────────────────────────────────
pres.writeFile({ fileName:"/sessions/kind-vigilant-noether/mnt/outputs/LimeChat_April_2026_Townhall.pptx" })
  .then(() => console.log("Done: LimeChat_April_2026_Townhall.pptx"))
  .catch(err => { console.error(err); process.exit(1); });
