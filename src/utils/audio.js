// audio.js — ElevenLabs audio engine with queue management & overlap prevention
// Voice: Alice (Xb7hH8MSUJpSbSDYk0k2) via ElevenLabs eleven_multilingual_v2

import { audioMap } from './audioMap.js';

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';
const API_KEY  = import.meta.env.VITE_ELEVENLABS_API_KEY;

/* ── Per-style voice settings ─────────────────────────────── */
const VOICE_SETTINGS = {
  celebration:  { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement:{ stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:     { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:     { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:     { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:    { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:  { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

/* ── Segment helper constructors ──────────────────────────── */
export const say       = (text) => ({ text, style: 'statement'   });
export const ask       = (text) => ({ text, style: 'question'    });
export const cheer     = (text) => ({ text, style: 'encouragement'});
export const emphasize = (text) => ({ text, style: 'emphasis'    });
export const think     = (text) => ({ text, style: 'thinking'    });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

/* ── Audio enabled flag — controlled from App via setAudioEnabled() ── */
let _audioEnabled = true;

export function setAudioEnabled(enabled) {
  _audioEnabled = enabled;
  if (!enabled) stopNarration();
}

export function isAudioEnabled() {
  return _audioEnabled;
}

/* ── Queue state — a Symbol prevents stale queues from playing ─ */
let currentQueueSym = null;
let currentAudio    = null;

/* ── Fetch audio URL — static map first, then ElevenLabs API ── */
const audioCache = new Map(); // text+style → objectURL

async function getAudioUrl(text, style = 'statement') {
  const key = `${style}::${text}`;
  if (audioCache.has(key)) return audioCache.get(key);

  // 1. Check pre-generated static map
  if (audioMap[text]) {
    audioCache.set(key, audioMap[text]);
    return audioMap[text];
  }

  // 2. Dynamic ElevenLabs fetch
  if (!API_KEY) {
    console.warn('[audio] No ElevenLabs API key — skipping TTS');
    return null;
  }
  try {
    const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method : 'POST',
        headers: {
          'xi-api-key'  : API_KEY,
          'Content-Type': 'application/json',
          'Accept'      : 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id      : MODEL_ID,
          voice_settings: settings,
        }),
      }
    );
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}`);
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    audioCache.set(key, url);
    return url;
  } catch (err) {
    console.error('[audio] TTS fetch failed:', err);
    return null;
  }
}

/* ── Stop all narration immediately ──────────────────────── */
export function stopNarration() {
  currentQueueSym = null; // invalidate any running queue
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/* ── Play an array of segments sequentially ─────────────── */
export async function narrate(segments) {
  stopNarration(); // always stop previous before starting

  if (!_audioEnabled) return; // muted — skip all narration
  if (!segments || segments.length === 0) return;
  // if (!API_KEY && Object.keys(audioMap).length === 0) return; // removed to allow fallback

  const mySym = Symbol();
  currentQueueSym = mySym;

  for (let i = 0; i < segments.length; i++) {
    if (currentQueueSym !== mySym) return; // queue was superseded — abort

    const { text, style } = segments[i];

    // Eagerly preload next segment while this one loads
    if (i + 1 < segments.length) {
      getAudioUrl(segments[i + 1].text, segments[i + 1].style); // fire-and-forget
    }

    const url = await getAudioUrl(text, style);
    if (!url) {
      // Fallback to Web Speech API
      if (currentQueueSym !== mySym) return;
      await new Promise((resolve) => {
        if (!window.speechSynthesis) return resolve();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate  = 1.1;
        utterance.pitch = 1.2;
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(v =>
          v.name.toLowerCase().includes('female') ||
          v.name.toLowerCase().includes('samantha') ||
          v.name.toLowerCase().includes('google uk english female') ||
          v.name.toLowerCase().includes('zira')
        ) || voices.find(v => v.lang.startsWith('en')) || null;
        if (preferred) utterance.voice = preferred;
        
        utterance.onend = resolve;
        utterance.onerror = resolve;
        window.speechSynthesis.speak(utterance);
      });
      continue;
    }
    
    if (currentQueueSym !== mySym) return; // aborted while fetching

    await new Promise((resolve) => {
      const audio = new Audio(url);
      currentAudio = audio;
      audio.onended  = resolve;
      audio.onerror  = resolve; // don't block queue on error
      audio.play().catch(resolve);
    });
  }

  if (currentQueueSym === mySym) {
    currentAudio = null;
  }
}

/* ── Instant Web Speech API feedback (no API key needed) ──── */
// Used for short correct/wrong answer voice in Play Phase.
export function speakFeedback(text) {
  if (!_audioEnabled) return; // muted
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel(); // stop any current speech
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate  = 1.1;
  utterance.pitch = 1.2;
  utterance.volume = 1.0;

  // Prefer a female English voice if available
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v =>
    v.name.toLowerCase().includes('female') ||
    v.name.toLowerCase().includes('samantha') ||
    v.name.toLowerCase().includes('google uk english female') ||
    v.name.toLowerCase().includes('zira')
  ) || voices.find(v => v.lang.startsWith('en')) || null;
  if (preferred) utterance.voice = preferred;

  window.speechSynthesis.speak(utterance);
}
