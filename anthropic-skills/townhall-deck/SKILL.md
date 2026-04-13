---
name: townhall-deck
description: Build a LimeChat company town hall PowerPoint deck from scratch. Use this skill EVERY TIME someone wants to create, generate, or build the company town hall presentation, monthly all-hands deck, or any company-wide presentation slide deck. Trigger when they say "create the town hall deck", "build the all-hands slides", "generate the monthly deck", "make the town hall presentation", "build slides for town hall", or anything referencing a recurring company-wide meeting presentation. This skill guides through a structured 4-step workflow — template analysis, content gathering, outline review, and PPTX generation — producing a polished, on-brand PowerPoint file.
---

# LimeChat Town Hall Deck Builder

This skill produces a company town hall PPTX in LimeChat brand colors using a 4-step workflow. Each step requires human review before proceeding to the next.

**Never skip steps or jump ahead without explicit confirmation from the user.**

---

## Step 1 — Analyze the Template

Ask the user to upload a reference town hall deck (e.g., last month's PPTX or PDF). Read it with:

```bash
python -m markitdown <uploaded-file>
```

Identify and summarize:
- Slide structure and section order
- Visual style (colors, layout patterns, card styles)
- Content categories typically covered
- Any recurring elements (logo placement, section dividers, closing slides)

Tell the user what you found and confirm the structure looks right before moving on.

---

## Step 2 — Gather Content

Ask targeted questions to fill every section of the deck. Don't ask everything at once — group questions by section and keep it conversational. At minimum, collect:

**Company / Quarter context**
- What month and quarter is this deck for?
- Any overarching theme for this townhall?

**Q Priorities** (typically 3)
- What are the 3 key priorities this quarter?
- For each priority: what are the 2–4 wins/updates to highlight?

**What went well / What we improved / What we did differently**
- 3–5 bullets per section (honest, specific, no corporate fluff)

**Forward-looking items**
- Key bets or initiatives for the quarter ahead

**New customers / logos**
- Any new logos to announce? Revenue milestone to share?

**Org changes**
- Structural or team changes to communicate?

**Core values recognition**
- Which core values are being awarded? Who wins each?

**Company challenge / hackathon**
- Any challenge or hackathon to announce? Rules, prizes, format?

**Closing message**
- One punchy closing line (e.g., "Let's build the $10M ARR company.")

Once you have all the content, present a brief summary and ask the user to confirm before proceeding.

---

## Step 3 — Generate a Slide Outline

Present the full slide-by-slide outline as a numbered list with:
- Slide number and title
- 3–5 bullets of content per slide
- Any special layout notes (e.g., "grid layout", "full-bleed cover", "5-column card row")

Wait for the user to review and approve (or request changes) before writing any code.

---

## Step 4 — Generate the PPTX

Read the pptx skill before generating: `/var/folders/8g/wr7sqvfx01l5jmf0b5dr0ttr0000gn/T/claude-hostloop-plugins/8315b387e65f30e0/skills/pptx/SKILL.md`

Then use `pptxgenjs` to generate the deck. Use the reference script in `assets/townhall_template.js` as a starting point — it contains the full LimeChat brand palette, helper functions, and slide structure from a real town hall.

### Brand Colors (LimeChat)

```javascript
const BG        = "163828";   // Dark forest green — slide backgrounds
const CREAM     = "F0EAC8";   // Cream — slide titles and cover text
const GOLD      = "F0BF2C";   // Gold/amber — accent shapes, asterisks
const LIME      = "BCDF3A";   // Bright lime — cover title, section dividers, special callouts
const CARD_BG   = "F6F1D6";   // Warm cream — content card backgrounds
const DARK_TEXT = "182E1E";   // Dark green — card body text
const WHITE     = "FFFFFF";
const TAB_GOLD  = "F5C428";   // Yellow — decorative card tabs
const NUM_GREEN = "1A5A30";   // Number accent on numbered cards
```

### Key Helper Patterns

**Shadow (always use factory — PptxGenJS mutates objects in-place):**
```javascript
const mkS = () => ({ type:"outer", blur:10, offset:3, angle:135, color:"000000", opacity:0.13 });
```

**Logo badge (top-right, every slide):**
```javascript
function logo(s) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x:8.58, y:0.1, w:1.28, h:0.42, rectRadius:0.07,
    fill:{ color:"FFFFFF" }, line:{ color:"CCCCCC", width:0.5 }
  });
  s.addText("LimeChat", {
    x:8.58, y:0.1, w:1.28, h:0.42,
    fontSize:10, bold:true, color:"1B3D25", align:"center", valign:"middle"
  });
}
```

**Slide title:**
```javascript
function title(s, text, opts={}) {
  const { color="F0EAC8", fontSize=36, y=0.33 } = opts;
  s.addText(text, {
    x:0.42, y, w:8.0, h:0.72,
    fontSize, bold:true, color, fontFace:"Arial",
    valign:"middle", margin:0
  });
}
```

**Content card (notepad style with gold tabs):**
```javascript
function card(s, bullets, opts={}) {
  const { x=0.42, y=1.18, w=9.16, h=4.1 } = opts;
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill:{ color:"F6F1D6" }, shadow:mkS() });
  const tW=0.15, tH=0.30, tGap=0.1;
  const tStartX = x + w - (tW*3 + tGap*2) - 0.18;
  [0,1,2].forEach(i => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: tStartX + i*(tW+tGap), y: y-0.07, w:tW, h:tH,
      fill:{ color:"F5C428" }
    });
  });
  const items = bullets.map((b, i) => ({
    text: b,
    options: { bold:true, breakLine: i < bullets.length - 1, paraSpaceAfter: i < bullets.length-1 ? 10 : 0 }
  }));
  s.addText(items, {
    x: x+0.28, y: y+0.42, w: w-0.5, h: h-0.58,
    fontSize:14, color:"182E1E", fontFace:"Arial",
    valign:"top", align:"left"
  });
}
```

### Font Size Rules

The title text box is `w:8.0, h:0.72`. Text overflowing the height wraps visually and overlaps the card below. Use these sizes:

| Title length | fontSize |
|---|---|
| Short (≤ 30 chars) | 36 |
| Medium (31–40 chars) | 30 |
| Long (41+ chars) | 26 |

### Emoji / Unicode Rules

**LibreOffice (used for PDF conversion) does NOT render multi-byte emoji.** These render as empty boxes:
❌ ✅ 🎉 🎯 🏆 👥 💬 ⭐ 🤝 🙌 🚀 — avoid all of these.

Use only these basic Unicode symbols which render reliably:
- ★ (U+2605) — star
- ⚡ (U+26A1) — bolt/energy
- ✓ (U+2713) — checkmark
- ◆ (U+25C6) — diamond
- ● (U+25CF) — circle
- ▶ (U+25B6) — play/arrow
- ◎ (U+25CE) — bullseye

### QA Loop

After generating the PPTX, convert to images and visually inspect:

```bash
# Convert to PDF (use pptx skill soffice.py path)
python /path/to/pptx/scripts/office/soffice.py --headless --convert-to pdf output.pptx

# Render to JPEGs
pdftoppm -jpeg -r 150 output.pdf slide
ls -1 "$PWD"/slide-*.jpg
```

Look for:
- Titles wrapping to 2 lines (reduce fontSize)
- Card tabs overlapping title text
- Emoji/symbols rendering as boxes (replace with basic Unicode)
- Text overflow inside cards
- Slides missing the logo badge

Use a new image prefix (slideV2, slideV3, etc.) for each render pass to avoid stale images. Fix all issues before declaring the deck complete.

### Output

Save the final PPTX to the workspace folder and provide a download link.

```bash
node townhall.js  # generates the PPTX
```
