// narration.js — Narration scripts for each phase of the Lines of Symmetry Grade 5 module.
// IMPORTANT: Text strings here MUST match the on-screen text in UI components exactly.
// Math symbols are spelled out for clearer TTS pronunciation.

import { say, ask, cheer, emphasize, think, celebrate, instruct } from './audio.js';

/* ═══════════════════════════════════════════════════════════
   WONDER PHASE
   ═══════════════════════════════════════════════════════════ */
export function wonderNarration() {
  return [
    ask("I wonder… Why does a butterfly look the same on BOTH sides? Why does a snowflake look the same from every direction?"),
    think("Look around you. Butterflies, snowflakes, flowers, human faces — what do they all have in common?"),
    say("Let's discover the magical secrets of LINES OF SYMMETRY — the hidden balance found everywhere in our world!"),
  ];
}

/* ═══════════════════════════════════════════════════════════
   STORY PHASE — 6 panels
   Each panel has its own narration segments.
   ═══════════════════════════════════════════════════════════ */

export function getStoryNarration(panelIndex) {
  return STORY_NARRATIONS[panelIndex] || [];
}

const STORY_NARRATIONS = [
  // Panel 0 — Maya Visits the Mirror Garden
  [
    say("Maya stepped into the famous Mirror Garden, where everything looked perfectly balanced."),
    say("Butterflies with matching wings, flowers with petals that mirrored each other, and a sparkling fountain that looked the same on both sides!"),
    cheer("The gardener smiled and said: 'Welcome, Maya! Everything here is SYMMETRICAL — one side perfectly matches the other!'"),
  ],

  // Panel 1 — The Magic Fold
  [
    say("Maya picked up a piece of paper shaped like a heart. The gardener said: 'Fold it exactly in half!'"),
    emphasize("Maya folded it carefully along the middle — and BOTH HALVES matched perfectly!"),
    say("'That fold line,' said the gardener, 'is called the LINE OF SYMMETRY!'"),
  ],

  // Panel 2 — Vertical & Horizontal Lines
  [
    say("Next, Maya found a rectangle. She asked: 'Can I fold it more than one way?'"),
    say("Maya folded it top to bottom — the halves matched! That was a HORIZONTAL line of symmetry."),
    emphasize("Then she folded it left to right — they matched again! That was a VERTICAL line of symmetry. The rectangle had TWO lines of symmetry!"),
  ],

  // Panel 3 — Shapes with Many Lines
  [
    say("In the centre of the garden stood a stunning snowflake. Maya counted its lines of symmetry: vertical, horizontal, and four diagonal lines — SIX in total!"),
    emphasize("A regular hexagon also had SIX lines of symmetry!"),
    say("The gardener explained: 'Shapes with more sides often have MORE lines of symmetry. A circle has INFINITE lines!'"),
  ],

  // Panel 4 — Shapes with One or No Lines
  [
    say("Maya spotted an arrow shape. She tried folding it — only ONE way worked, giving it exactly ONE line of symmetry!"),
    say("Then she tried folding an irregular blob every which way — no fold created two matching halves!"),
    emphasize("The gardener said: 'Some shapes have just one line, and some have ZERO lines of symmetry — they are called ASYMMETRICAL!'"),
  ],

  // Panel 5 — Symmetry Everywhere
  [
    say("Before leaving the garden, Maya looked around and saw symmetry everywhere!"),
    say("A butterfly's wings, a starfish, the Eiffel Tower, a human face, a maple leaf — symmetry is all around us!"),
    celebrate("The gardener said: 'Now you can spot lines of symmetry in the whole world!' You have mastered Lines of Symmetry!"),
  ],
];

/* ═══════════════════════════════════════════════════════════
   SIMULATE PHASE — Station introductions
   ═══════════════════════════════════════════════════════════ */

export function simulateWelcomeNarration() {
  return [
    say("Welcome to the Simulate phase! You'll visit 4 exciting stations to practise your symmetry skills."),
    instruct("Complete all 4 stations to become a Symmetry Master!"),
  ];
}

export function station1Narration() {
  return [
    instruct("Station 1 — Mirror Magic."),
    say("Drag the mirror line across each shape to find all of its lines of symmetry."),
    think("A line of symmetry divides the shape into two identical mirror-image halves. Try every direction!"),
  ];
}

export function station2Narration() {
  return [
    instruct("Station 2 — Butterfly Wing Painter."),
    say("Paint on the butterfly's left wing and watch the right wing instantly mirror your design!"),
    think("Then, fix the broken butterflies by tapping the parts that don't match!"),
  ];
}

export function station3Narration() {
  return [
    instruct("Station 3 — Symmetry Artist."),
    say("Half of a picture is shown on the grid. Click the empty squares on the right to complete the mirror image!"),
    emphasize("Remember: every point must appear at the same distance on the other side of the line of symmetry!"),
  ];
}

export function station4Narration() {
  return [
    instruct("Station 4 — Line Counter Challenge."),
    say("A shape appears on screen. Tap the bubble showing the correct number of lines of symmetry!"),
    think("Remember: scalene triangle has 0, rectangle has 2, square has 4, and a circle has infinite lines of symmetry!"),
    say("Pop 5 correct answers to complete this station. Good luck!"),
  ];
}

export function station5Narration() {
  return [
    instruct("Station 5 — Fold-and-Snip Paper Lab."),
    say("Choose a paper, fold it down the middle, and snip a shape along the edge."),
    emphasize("Watch as unfolding reveals a perfect mirrored shape! If you fold it off-center, the symmetry breaks!"),
  ];
}

/* ═══════════════════════════════════════════════════════════
   SIMULATE FEEDBACK
   ═══════════════════════════════════════════════════════════ */
export function correctFeedbackNarration(stationIndex = 0) {
  const feedbacks = [
    cheer("Incredible! You mirrored that shape beautifully!"), // Station 1
    cheer("Perfect! The butterfly's wings match exactly!"),    // Station 2
    cheer("Amazing! You completed the picture flawlessly!"),   // Station 3
    cheer("Spot on! You nailed the lines of symmetry!"),       // Station 4
    cheer("Awesome! A perfect mirrored cut!"),                 // Station 5
  ];
  return [ feedbacks[stationIndex] || feedbacks[0] ];
}

export function wrongFeedbackNarration() {
  return [
    say("Not quite! Remember: a line of symmetry must divide the shape into two identical mirror-image halves."),
    instruct("Try again — you've got this!"),
  ];
}

/* ═══════════════════════════════════════════════════════════
   PLAY PHASE
   ═══════════════════════════════════════════════════════════ */
export function playWorldMapNarration() {
  return [
    say("Welcome to the Symmetry Play Worlds! Select a world on the map to start your challenge!"),
  ];
}

export function playCorrectNarration() {
  return [
    cheer("Correct! Great job!"),
  ];
}

export function playWrongNarration() {
  return [
    say("Oh no, that is incorrect! Try again."),
  ];
}

/* ═══════════════════════════════════════════════════════════
   REFLECT PHASE
   ═══════════════════════════════════════════════════════════ */
export function reflectNarration() {
  return [
    celebrate("Congratulations on completing the Lines of Symmetry learning module!"),
    say("You've discovered that a line of symmetry divides a shape into two identical mirror-image halves."),
    say("Shapes can have zero, one, two, many, or even infinite lines of symmetry."),
    cheer("Take a moment to journal what you've learned — you are a true Symmetry Master!"),
  ];
}
