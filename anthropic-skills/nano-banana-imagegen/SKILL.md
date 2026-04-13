---
name: nano-banana-imagegen
description: "AI image generation using Google's Gemini API via Nano Banana. Use this skill EVERY TIME the user wants to generate, create, edit, or restore images using AI. Trigger when they say 'generate an image', 'create a picture of', 'make me an image', 'draw', 'design a visual', 'edit this image', 'restore this photo', 'make an icon', 'create a pattern', 'generate a diagram', 'image for my LinkedIn post', 'thumbnail for', 'banner image', 'social media graphic', or any variation of wanting AI-generated visuals. Also trigger when they provide a prompt that is clearly meant to produce an image, like 'a cat wearing a spacesuit on Mars' or 'minimalist logo for a coffee brand'. Even if they don't say 'image' explicitly — if the intent is visual content creation, use this skill."
---

# Nano Banana Image Generator

Generate, edit, and restore images using Google's Gemini 3.1 Flash Image Preview model (Nano Banana). This skill wraps a standalone Node.js script that calls the Gemini API directly — no Gemini CLI session needed.

## Prerequisites

The user needs a **Gemini API key** set as an environment variable. The script checks these in order:
1. `NANOBANANA_API_KEY`
2. `NANOBANANA_GEMINI_API_KEY`
3. `GEMINI_API_KEY`
4. `GOOGLE_API_KEY`

If no key is found, tell the user to get a free one from https://aistudio.google.com/apikey and set it:
```bash
export GEMINI_API_KEY="your-key-here"
```

## First-time setup

The script depends on `@google/genai`. On first use, install dependencies:
```bash
cd <skill-path>/scripts && npm install
```
This only needs to happen once per environment. If you get a "Cannot find module" error, run the install.

## How to use

The script is at `scripts/generate.mjs` relative to this skill's directory. Run it via Node.js with the appropriate flags.

### Basic image generation

```bash
node <skill-path>/scripts/generate.mjs \
  --prompt "your image description" \
  --output /path/to/save/images/
```

The script outputs JSON to stdout with `{ success, files, count, model, mode }`. Parse this to get the file paths.

### All modes

| Mode | Flag | Description |
|------|------|-------------|
| **generate** | `--mode generate` (default) | Text-to-image generation |
| **edit** | `--mode edit --input /path/to/image.png` | Edit an existing image with a text prompt |
| **restore** | `--mode restore --input /path/to/image.png` | Enhance/restore a damaged or low-quality image |
| **icon** | `--mode icon` | Generate clean, scalable icon designs |
| **pattern** | `--mode pattern` | Generate seamless repeating patterns |
| **diagram** | `--mode diagram` | Generate professional diagrams with labels |
| **story** | `--mode story --count 4` | Generate a sequence of images telling a story |

### Key flags

| Flag | Type | Description |
|------|------|-------------|
| `--prompt` | string (required) | The image description or edit instruction |
| `--output` | path (required) | Directory to save generated images |
| `--input` | path | Source image for edit/restore modes |
| `--count` | number | Number of images to generate (1-8, default 1) |
| `--styles` | comma-separated | Artistic styles: `watercolor,oil-painting,sketch,pixel-art,anime,vintage,modern,abstract,minimalist,photorealistic` |
| `--variations` | comma-separated | Variation types: `lighting,angle,color-palette,composition,mood,season,time-of-day` |
| `--model` | string | Override model (default: `gemini-3.1-flash-image-preview`) |
| `--format` | string | Output format: `png` (default), `jpg`, `webp` |
| `--story-type` | string | For story mode: `story`, `process`, `tutorial`, `timeline` |

## Workflow

When the user asks for image generation, follow this sequence:

1. **Interpret the request** — understand what visual they want. If it's vague, ask one clarifying question (subject, style, use case).

2. **Construct the prompt** — Gemini's image model responds well to detailed, descriptive prompts. Enrich the user's request with relevant details:
   - Subject and composition ("a golden retriever sitting in a field of sunflowers, centered")
   - Style and medium ("photorealistic", "watercolor illustration", "flat vector design")
   - Lighting and mood ("warm golden hour lighting", "dramatic contrast")
   - For icons: specify "minimal, flat design, single color background, scalable"
   - For LinkedIn/social: add dimensions context ("landscape format, clean background, professional")

3. **Run the script** — execute via Bash:
   ```bash
   GEMINI_API_KEY="$GEMINI_API_KEY" node <skill-path>/scripts/generate.mjs \
     --prompt "the enriched prompt" \
     --output /sessions/<session>/mnt/outputs/ \
     --count 1
   ```
   Always save output to the workspace outputs directory so the user can access the files.

4. **Present results** — parse the JSON output, then show the user the generated image(s) using `computer://` links:
   ```
   [View your image](computer:///sessions/<session>/mnt/outputs/filename.png)
   ```
   If the Read tool can display images, also read the file to show an inline preview.

5. **Iterate if needed** — if the user wants changes, either:
   - Regenerate with a refined prompt
   - Use `--mode edit --input /path/to/previous.png` to modify the existing image

## Prompt Engineering Tips

The Gemini image model works best with:

- **Specific, descriptive prompts** — "a serene Japanese zen garden with raked sand patterns, a single cherry blossom tree, morning mist, soft natural lighting" beats "a garden"
- **Style keywords** — explicitly state the visual style: photorealistic, illustration, watercolor, 3D render, flat vector, isometric, hand-drawn sketch
- **Composition guidance** — mention framing: close-up, wide shot, bird's eye view, centered, rule of thirds
- **Negative context** — you can say "without text" or "no people" to exclude elements
- **For text in images** — the model can render text but it's not always perfect. Keep text short and prominent.

## Error Handling

- If the API key is missing, the script exits with a clear error. Guide the user to https://aistudio.google.com/apikey
- If generation fails (quota, safety filter, etc.), the script logs the error to stderr and returns `{ success: false }`. Relay the error to the user.
- For edit/restore: if the input file doesn't exist, the script exits with an error. Verify the path before running.

## Examples

### LinkedIn post visual
```bash
node <skill-path>/scripts/generate.mjs \
  --prompt "modern minimalist illustration of AI agents handling customer conversations on WhatsApp, clean blue and white color scheme, professional, no text" \
  --output /sessions/<session>/mnt/outputs/
```

### Multiple style variations
```bash
node <skill-path>/scripts/generate.mjs \
  --prompt "a futuristic cityscape at sunset" \
  --styles "photorealistic,watercolor,pixel-art" \
  --count 3 \
  --output /sessions/<session>/mnt/outputs/
```

### Edit an existing image
```bash
node <skill-path>/scripts/generate.mjs \
  --mode edit \
  --prompt "change the sky to a dramatic purple sunset" \
  --input /path/to/original.png \
  --output /sessions/<session>/mnt/outputs/
```

### Generate a story sequence
```bash
node <skill-path>/scripts/generate.mjs \
  --mode story \
  --prompt "a customer journey from first WhatsApp message to successful order delivery" \
  --count 4 \
  --story-type process \
  --output /sessions/<session>/mnt/outputs/
```
