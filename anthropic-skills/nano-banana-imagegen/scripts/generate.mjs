#!/usr/bin/env node
/**
 * Nano Banana Image Generator — standalone script for Claude skill
 * Uses Google's Gemini API (gemini-3.1-flash-image-preview) for image generation and editing.
 *
 * Usage:
 *   node generate.mjs --prompt "a cat in space" --output /path/to/output/
 *   node generate.mjs --prompt "make the sky purple" --input /path/to/image.png --output /path/to/output/
 *   node generate.mjs --prompt "a logo for a coffee shop" --mode icon --output /path/to/output/
 *   node generate.mjs --prompt "tropical leaves" --mode pattern --output /path/to/output/
 *   node generate.mjs --prompt "a sunset over mountains" --count 3 --styles "watercolor,oil-painting" --output /path/to/output/
 */

import { GoogleGenAI } from '@google/genai';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { join, basename, extname } from 'path';
import { existsSync } from 'fs';

// --- Parse CLI args ---
function parseArgs() {
  const args = process.argv.slice(2);
  const parsed = {
    prompt: '',
    output: process.cwd(),
    input: null,
    mode: 'generate',  // generate | edit | restore | icon | pattern | diagram | story
    count: 1,
    styles: [],
    variations: [],
    model: process.env.NANOBANANA_MODEL || 'gemini-3.1-flash-image-preview',
    format: 'png',
    storyType: 'story',    // story | process | tutorial | timeline
    storyStyle: 'consistent',
    storyTransition: 'smooth',
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--prompt': parsed.prompt = args[++i]; break;
      case '--output': parsed.output = args[++i]; break;
      case '--input': parsed.input = args[++i]; break;
      case '--mode': parsed.mode = args[++i]; break;
      case '--count': parsed.count = parseInt(args[++i], 10); break;
      case '--styles': parsed.styles = args[++i].split(',').map(s => s.trim()); break;
      case '--variations': parsed.variations = args[++i].split(',').map(s => s.trim()); break;
      case '--model': parsed.model = args[++i]; break;
      case '--format': parsed.format = args[++i]; break;
      case '--story-type': parsed.storyType = args[++i]; break;
      case '--story-style': parsed.storyStyle = args[++i]; break;
      case '--story-transition': parsed.storyTransition = args[++i]; break;
    }
  }

  if (!parsed.prompt) {
    console.error('Error: --prompt is required');
    process.exit(1);
  }

  return parsed;
}

// --- Resolve API key ---
function getApiKey() {
  const keys = [
    'NANOBANANA_API_KEY',
    'NANOBANANA_GEMINI_API_KEY',
    'GEMINI_API_KEY',
    'GOOGLE_API_KEY',
  ];
  for (const k of keys) {
    if (process.env[k]) return process.env[k];
  }
  console.error('Error: No API key found. Set GEMINI_API_KEY or NANOBANANA_API_KEY.');
  console.error('Get a free key at: https://aistudio.google.com/apikey');
  process.exit(1);
}

// --- Filename helper ---
function slugify(text, maxLen = 40) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
}

function makeFilename(prompt, format, index) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const slug = slugify(prompt);
  const suffix = index > 0 ? `-${index + 1}` : '';
  return `${slug}${suffix}-${ts}.${format}`;
}

// --- Core generation ---
async function generateImages(ai, args) {
  const prompts = buildPrompts(args);
  const files = [];

  for (let i = 0; i < prompts.length; i++) {
    console.error(`Generating image ${i + 1}/${prompts.length}...`);
    try {
      const response = await ai.models.generateContent({
        model: args.model,
        contents: [{ role: 'user', parts: [{ text: prompts[i] }] }],
      });

      const imageData = extractImage(response);
      if (imageData) {
        const filename = makeFilename(args.prompt, args.format, i);
        const filepath = join(args.output, filename);
        await writeFile(filepath, Buffer.from(imageData, 'base64'));
        files.push(filepath);
        console.error(`  Saved: ${filepath}`);
      } else {
        console.error(`  Warning: No image data in response for variation ${i + 1}`);
      }
    } catch (err) {
      console.error(`  Error on variation ${i + 1}: ${err.message}`);
    }
  }

  return files;
}

// --- Edit / Restore ---
async function editImage(ai, args) {
  if (!args.input || !existsSync(args.input)) {
    console.error(`Error: Input image not found: ${args.input}`);
    process.exit(1);
  }

  console.error(`${args.mode === 'restore' ? 'Restoring' : 'Editing'} image: ${args.input}`);
  const imageBuffer = await readFile(args.input);
  const imageBase64 = imageBuffer.toString('base64');
  const ext = extname(args.input).slice(1) || 'png';
  const mimeType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;

  const promptPrefix = args.mode === 'restore'
    ? 'Restore and enhance this image: '
    : '';

  const response = await ai.models.generateContent({
    model: args.model,
    contents: [{
      role: 'user',
      parts: [
        { text: `${promptPrefix}${args.prompt}` },
        { inlineData: { data: imageBase64, mimeType } },
      ],
    }],
  });

  const imageData = extractImage(response);
  if (imageData) {
    const filename = makeFilename(`${args.mode}-${args.prompt}`, args.format, 0);
    const filepath = join(args.output, filename);
    await writeFile(filepath, Buffer.from(imageData, 'base64'));
    console.error(`Saved: ${filepath}`);
    return [filepath];
  }

  console.error('Error: No image data in edit response');
  return [];
}

// --- Story / Sequence ---
async function generateStory(ai, args) {
  const steps = args.count || 4;
  const files = [];

  for (let i = 0; i < steps; i++) {
    const stepNum = i + 1;
    let stepPrompt = `${args.prompt}, step ${stepNum} of ${steps}`;

    switch (args.storyType) {
      case 'story': stepPrompt += `, narrative sequence, ${args.storyStyle} art style`; break;
      case 'process': stepPrompt += ', procedural step, instructional illustration'; break;
      case 'tutorial': stepPrompt += ', tutorial step, educational diagram'; break;
      case 'timeline': stepPrompt += ', chronological progression, timeline visualization'; break;
    }

    if (i > 0) stepPrompt += `, ${args.storyTransition} transition from previous step`;

    console.error(`Generating step ${stepNum}/${steps}...`);
    try {
      const response = await ai.models.generateContent({
        model: args.model,
        contents: [{ role: 'user', parts: [{ text: stepPrompt }] }],
      });

      const imageData = extractImage(response);
      if (imageData) {
        const filename = makeFilename(`step${stepNum}-${args.prompt}`, args.format, 0);
        const filepath = join(args.output, filename);
        await writeFile(filepath, Buffer.from(imageData, 'base64'));
        files.push(filepath);
        console.error(`  Saved step ${stepNum}: ${filepath}`);
      }
    } catch (err) {
      console.error(`  Error on step ${stepNum}: ${err.message}`);
    }
  }

  return files;
}

// --- Icon / Pattern / Diagram ---
function getModePrefix(mode) {
  switch (mode) {
    case 'icon': return 'Clean, scalable icon design: ';
    case 'pattern': return 'Seamless repeating pattern: ';
    case 'diagram': return 'Professional diagram with clear labels: ';
    default: return '';
  }
}

// --- Build prompts with styles/variations ---
function buildPrompts(args) {
  const base = getModePrefix(args.mode) + args.prompt;
  const prompts = [];

  if (args.styles.length > 0) {
    for (const style of args.styles) {
      prompts.push(`${base}, ${style} style`);
    }
  }

  if (args.variations.length > 0) {
    const bases = prompts.length > 0 ? [...prompts] : [base];
    prompts.length = 0;
    for (const b of bases) {
      for (const v of args.variations) {
        prompts.push(`${b}, ${v}`);
      }
    }
  }

  if (prompts.length === 0 && args.count > 1) {
    for (let i = 0; i < args.count; i++) prompts.push(base);
  }

  if (args.count && prompts.length > args.count) {
    prompts.length = args.count;
  }

  return prompts.length > 0 ? prompts : [base];
}

// --- Extract image from API response ---
function extractImage(response) {
  if (!response.candidates?.[0]?.content?.parts) return null;
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData?.data && part.inlineData.data.length > 1000) {
      return part.inlineData.data;
    }
    if (part.text && /^[A-Za-z0-9+/]{1000,}={0,2}$/.test(part.text)) {
      return part.text;
    }
  }
  return null;
}

// --- Main ---
async function main() {
  const args = parseArgs();
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  // Ensure output directory exists
  if (!existsSync(args.output)) {
    await mkdir(args.output, { recursive: true });
  }

  let files;
  if (args.mode === 'edit' || args.mode === 'restore') {
    files = await editImage(ai, args);
  } else if (args.mode === 'story') {
    files = await generateStory(ai, args);
  } else {
    files = await generateImages(ai, args);
  }

  // Output JSON result to stdout for Claude to parse
  const result = {
    success: files.length > 0,
    files,
    count: files.length,
    model: args.model,
    mode: args.mode,
  };

  console.log(JSON.stringify(result, null, 2));

  if (files.length === 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
