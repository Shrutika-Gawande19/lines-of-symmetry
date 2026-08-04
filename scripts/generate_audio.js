// generate_audio.js — Offline pre-generation of all narration MP3s via ElevenLabs.
// Usage: node scripts/generate_audio.js
// Reads VITE_ELEVENLABS_API_KEY from .env.local, saves MP3s to public/assets/audio/,
// then writes the updated audioMap to src/utils/audioMap.js.

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT      = path.resolve(__dirname, '..');

// ── Load .env.local ─────────────────────────────────────────
const envPath = path.join(ROOT, '.env.local');
const env = {};
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [k, ...v] = line.split('=');
    if (k && v.length) env[k.trim()] = v.join('=').trim();
  });
}

const API_KEY  = env.VITE_ELEVENLABS_API_KEY;
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not found in .env.local — aborting.');
  process.exit(1);
}

// ── Voice settings per style ─────────────────────────────────
const VOICE_SETTINGS = {
  celebration:  { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement:{ stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:     { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:     { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:     { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:    { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:  { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

// ── All phrases to pre-generate ──────────────────────────────
// IMPORTANT: These MUST match the strings in src/utils/narration.js exactly.
const PHRASES = [
  // Wonder
  { text: "I wonder… Why does a butterfly look the same on BOTH sides? Why does a snowflake look the same from every direction?", style: 'question' },
  { text: "Look around you. Butterflies, snowflakes, flowers, human faces — what do they all have in common?", style: 'thinking' },
  { text: "Let's discover the magical secrets of LINES OF SYMMETRY — the hidden balance found everywhere in our world!", style: 'statement' },

  // Story Panel 0
  { text: "Maya stepped into the famous Mirror Garden, where everything looked perfectly balanced.", style: 'statement' },
  { text: "Butterflies with matching wings, flowers with petals that mirrored each other, and a sparkling fountain that looked the same on both sides!", style: 'statement' },
  { text: "The gardener smiled and said: 'Welcome, Maya! Everything here is SYMMETRICAL — one side perfectly matches the other!'", style: 'encouragement' },

  // Story Panel 1
  { text: "Maya picked up a piece of paper shaped like a heart. The gardener said: 'Fold it exactly in half!'", style: 'statement' },
  { text: "Maya folded it carefully along the middle — and BOTH HALVES matched perfectly!", style: 'emphasis' },
  { text: "'That fold line,' said the gardener, 'is called the LINE OF SYMMETRY!'", style: 'statement' },

  // Story Panel 2
  { text: "Next, Maya found a rectangle. She asked: 'Can I fold it more than one way?'", style: 'statement' },
  { text: "Maya folded it top to bottom — the halves matched! That was a HORIZONTAL line of symmetry.", style: 'statement' },
  { text: "Then she folded it left to right — they matched again! That was a VERTICAL line of symmetry. The rectangle had TWO lines of symmetry!", style: 'emphasis' },

  // Story Panel 3
  { text: "In the centre of the garden stood a stunning snowflake. Maya counted its lines of symmetry: vertical, horizontal, and four diagonal lines — SIX in total!", style: 'statement' },
  { text: "A regular hexagon also had SIX lines of symmetry!", style: 'emphasis' },
  { text: "The gardener explained: 'Shapes with more sides often have MORE lines of symmetry. A circle has INFINITE lines!'", style: 'statement' },

  // Story Panel 4
  { text: "Maya spotted an arrow shape. She tried folding it — only ONE way worked, giving it exactly ONE line of symmetry!", style: 'statement' },
  { text: "Then she tried folding an irregular blob every which way — no fold created two matching halves!", style: 'statement' },
  { text: "The gardener said: 'Some shapes have just one line, and some have ZERO lines of symmetry — they are called ASYMMETRICAL!'", style: 'emphasis' },

  // Story Panel 5
  { text: "Before leaving the garden, Maya looked around and saw symmetry everywhere!", style: 'statement' },
  { text: "A butterfly's wings, a starfish, the Eiffel Tower, a human face, a maple leaf — symmetry is all around us!", style: 'statement' },
  { text: "The gardener said: 'Now you can spot lines of symmetry in the whole world!' You have mastered Lines of Symmetry!", style: 'celebration' },

  // Simulate Intro
  { text: "Welcome to the Simulate phase! You'll visit 4 exciting stations to practise your symmetry skills.", style: 'statement' },
  { text: "Complete all 4 stations to become a Symmetry Master!", style: 'instruction' },

  // Simulate Stations
  { text: "Station 1 — Mirror Magic.", style: 'instruction' },
  { text: "Drag the mirror line across each shape to find all of its lines of symmetry.", style: 'statement' },
  { text: "A line of symmetry divides the shape into two identical mirror-image halves. Try every direction!", style: 'thinking' },
  
  { text: "Station 2 — Butterfly Wing Painter.", style: 'instruction' },
  { text: "Paint on the butterfly's left wing and watch the right wing instantly mirror your design!", style: 'statement' },
  { text: "Then, fix the broken butterflies by tapping the parts that don't match!", style: 'thinking' },
  
  { text: "Station 3 — Symmetry Artist.", style: 'instruction' },
  { text: "Half of a picture is shown on the grid. Click the empty squares on the right to complete the mirror image!", style: 'statement' },
  { text: "Remember: every point must appear at the same distance on the other side of the line of symmetry!", style: 'emphasis' },
  
  { text: "Station 4 — Line Counter Challenge.", style: 'instruction' },
  { text: "A shape appears on screen. Tap the bubble showing the correct number of lines of symmetry!", style: 'statement' },
  { text: "Remember: scalene triangle has 0, rectangle has 2, square has 4, and a circle has infinite lines of symmetry!", style: 'thinking' },
  { text: "Pop 5 correct answers to complete this station. Good luck!", style: 'statement' },
  
  { text: "Station 5 — Fold-and-Snip Paper Lab.", style: 'instruction' },
  { text: "Choose a paper, fold it down the middle, and snip a shape along the edge.", style: 'statement' },
  { text: "Watch as unfolding reveals a perfect mirrored shape! If you fold it off-center, the symmetry breaks!", style: 'emphasis' },

  // Simulate Feedback
  { text: "Incredible! You mirrored that shape beautifully!", style: 'encouragement' },
  { text: "Perfect! The butterfly's wings match exactly!", style: 'encouragement' },
  { text: "Amazing! You completed the picture flawlessly!", style: 'encouragement' },
  { text: "Spot on! You nailed the lines of symmetry!", style: 'encouragement' },
  { text: "Awesome! A perfect mirrored cut!", style: 'encouragement' },
  { text: "Not quite! Remember: a line of symmetry must divide the shape into two identical mirror-image halves.", style: 'statement' },
  { text: "Try again — you've got this!", style: 'instruction' },

  // Play & Reflect
  { text: "Welcome to the Symmetry Play Worlds! Select a world on the map to start your challenge!", style: 'statement' },
  { text: "Correct! Great job!", style: 'encouragement' },
  { text: "That's incorrect.", style: 'statement' },
  
  { text: "Congratulations on completing the Lines of Symmetry learning module!", style: 'celebration' },
  { text: "You've discovered that a line of symmetry divides a shape into two identical mirror-image halves.", style: 'statement' },
  { text: "Shapes can have zero, one, two, many, or even infinite lines of symmetry.", style: 'statement' },
  { text: "Take a moment to journal what you've learned — you are a true Symmetry Master!", style: 'encouragement' },
];

// ── Helpers ──────────────────────────────────────────────────

const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR, { recursive: true });

function slugify(text) {
  return 'audio_' + text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchTTS(text, style) {
  const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
  const body = JSON.stringify({
    text,
    model_id: MODEL_ID,
    voice_settings: settings,
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.elevenlabs.io',
      path    : `/v1/text-to-speech/${VOICE_ID}`,
      method  : 'POST',
      headers : {
        'xi-api-key'    : API_KEY,
        'Content-Type'  : 'application/json',
        'Accept'        : 'audio/mpeg',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const chunks = [];
    const req = https.request(options, res => {
      if (res.statusCode !== 200) {
        let errBody = '';
        res.on('data', d => errBody += d);
        res.on('end', () => reject(new Error(`HTTP ${res.statusCode}: ${errBody}`)));
        return;
      }
      res.on('data', d => chunks.push(d));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ── Main ─────────────────────────────────────────────────────

async function generate() {
  console.log(`\n🎙️  Generating ${PHRASES.length} audio segments…\n`);
  const mapEntries = [];
  const seen = new Set();

  for (let i = 0; i < PHRASES.length; i++) {
    const { text, style } = PHRASES[i];

    if (seen.has(text)) {
      console.log(`  ⏭  [${i + 1}/${PHRASES.length}] Duplicate — skipping`);
      continue;
    }
    seen.add(text);

    const basename = `${slugify(text)}_${i}`;
    const filename = `${basename}.mp3`;
    const filepath = path.join(AUDIO_DIR, filename);
    const publicPath = `/assets/audio/${filename}`;

    if (fs.existsSync(filepath)) {
      console.log(`  ✅ [${i + 1}/${PHRASES.length}] Exists — ${filename}`);
      mapEntries.push({ text, path: publicPath });
      continue;
    }

    try {
      console.log(`  🎤 [${i + 1}/${PHRASES.length}] [${style}] ${text.slice(0, 60)}…`);
      const buf = await fetchTTS(text, style);
      fs.writeFileSync(filepath, buf);
      console.log(`     ✅ Saved → ${filename}`);
      mapEntries.push({ text, path: publicPath });
    } catch (err) {
      console.error(`     ❌ Failed: ${err.message}`);
    }

    // Rate limit — 500ms between API calls
    if (i < PHRASES.length - 1) await sleep(500);
  }

  // ── Write audioMap.js ───────────────────────────────────────
  const mapContent = `// audioMap.js — Auto-generated by scripts/generate_audio.js
// Maps exact narration text → pre-generated static .mp3 path.
// Run \`node scripts/generate_audio.js\` to regenerate this file.

export const audioMap = {
${mapEntries.map(e => `  ${JSON.stringify(e.text)}: ${JSON.stringify(e.path)},`).join('\n')}
};
`;

  const mapPath = path.join(ROOT, 'src', 'utils', 'audioMap.js');
  fs.writeFileSync(mapPath, mapContent, 'utf8');
  console.log(`\n✅  audioMap.js written with ${mapEntries.length} entries.`);
  console.log(`🏁  Done! Run your dev server to hear the narration.\n`);
}

generate().catch(err => { console.error(err); process.exit(1); });
