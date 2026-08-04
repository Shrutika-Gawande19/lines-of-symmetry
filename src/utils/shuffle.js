// shuffle.js — Fisher-Yates shuffle + session question generator

export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Shuffle the entire question bank
export function generateSessionQuestions(bank) {
  return shuffleArray(bank);
}

// Generate 10 questions per world (3 worlds = 30 questions total)
export function partitionIntoWorlds(questions) {
  const worlds = [];
  for (let i = 0; i < 3; i++) {
    worlds.push(questions.slice(i * 10, i * 10 + 10));
  }
  return worlds;
}
