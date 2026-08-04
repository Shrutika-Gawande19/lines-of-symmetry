// Station3_SymmetryArtist.jsx — Symmetry Artist
// Learning objective: Complete the missing half of a symmetrical figure on a grid.

import { useState, useEffect, useRef } from 'react';

/* ─── keyframes ─── */
const SID = 'symmetry-artist-styles';
if (typeof document !== 'undefined' && !document.getElementById(SID)) {
  const s = document.createElement('style');
  s.id = SID;
  s.textContent = `
    @keyframes sa-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
    @keyframes sa-bounce   { 0%{transform:scale(1)} 40%{transform:scale(1.28)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
    @keyframes sa-pulse    { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes sa-jiggle   { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
    @keyframes sa-confetti { 0%{transform:translateY(0) rotate(0) scale(1);opacity:1} 100%{transform:translateY(-120px) rotate(540deg) scale(0.2);opacity:0} }
    @keyframes sa-cellPop  { 0%{transform:scale(0.5)} 60%{transform:scale(1.2)} 100%{transform:scale(1)} }
  `;
  document.head.appendChild(s);
}

function Confetti({ x, y, color }) {
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      width: 8, height: 8,
      borderRadius: Math.random() > 0.5 ? '50%' : 2,
      background: color,
      animation: 'sa-confetti 0.9s ease-out forwards',
      transform: `rotate(${Math.random() * 360}deg)`,
      pointerEvents: 'none', zIndex: 30,
    }} />
  );
}

function MascotRobot({ pose = 'idle' }) {
  const anims = {
    idle:  'sa-float 2.5s ease-in-out infinite',
    think: 'sa-pulse 1s ease-in-out infinite',
    win:   'sa-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1) 3',
    lose:  'sa-jiggle 0.5s ease-in-out 2',
  };
  return (
    <div style={{ animation: anims[pose] || anims.idle, display: 'inline-block', fontSize: 0 }}>
      <svg width="72" height="72" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="50" rx="10" fill="#1e293b" stroke="#f06292" strokeWidth="4" />
        <rect x="35" y="45" width="30" height="15" rx="5" fill="#0f172a" />
        {pose === 'win' ? (<>
          <path d="M40 50 Q45 45 50 50" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path d="M50 50 Q55 45 60 50" fill="none" stroke="#4ade80" strokeWidth="3" />
        </>) : pose === 'lose' ? (<>
          <circle cx="42" cy="52" r="3" fill="#f87171" />
          <circle cx="58" cy="52" r="3" fill="#f87171" />
          <line x1="45" y1="58" x2="55" y2="58" stroke="#f87171" strokeWidth="2" />
        </>) : (<>
          <circle cx="42" cy="52" r="3" fill="#f06292" />
          <circle cx="58" cy="52" r="3" fill="#f06292" />
          <line x1="45" y1="56" x2="55" y2="56" stroke="#f06292" strokeWidth="2" />
        </>)}
        <circle cx="50" cy="15" r="5" fill={pose === 'win' ? '#ffd54f' : '#f06292'} />
        <line x1="50" y1="20" x2="50" y2="30" stroke="#f06292" strokeWidth="3" />
      </svg>
    </div>
  );
}

/* ─── Grid config
   Grid is COLS × ROWS cells
   Line of symmetry is a VERTICAL line between col (COLS/2 - 1) and col (COLS/2)
   Left half: cols 0..(COLS/2-1) — shown (the "given" half)
   Right half: cols COLS/2..(COLS-1) — student fills in
─── */
const COLS = 10;
const ROWS = 8;
const CELL = 36;
const MIRROR_COL = COLS / 2; // 5: the line between col 4 and col 5

/* ─── Puzzle data ─── */
// leftCells: array of [row, col] that are filled in the LEFT half (given)
// targetRight: the mirror of leftCells on the right side
const PUZZLES = [
  {
    name: 'Arrow Shape',
    emoji: '→',
    color: '#38bdf8',
    colorLight: 'rgba(56,189,248,0.25)',
    hint: 'Mirror each blue cell to the same position on the right side of the line!',
    // Arrow pointing left on the left half (rows 0-7, cols 0-4)
    leftCells: [
      [3,4],[3,3],[3,2],[3,1],[3,0],
      [4,4],[4,3],[4,2],[4,1],[4,0],
      [2,2],[5,2],
      [1,3],[6,3],
    ],
  },
  {
    name: 'Butterfly Wing',
    emoji: '🦋',
    color: '#f06292',
    colorLight: 'rgba(240,98,146,0.25)',
    hint: 'Complete the right wing of the butterfly — it should be a perfect mirror of the left wing!',
    leftCells: [
      [1,3],[1,2],[0,3],
      [2,4],[2,3],[2,2],[2,1],
      [3,4],[3,3],[3,2],
      [4,4],[4,3],[4,2],[4,1],[4,0],
      [5,4],[5,3],[5,2],
      [6,3],[6,2],
    ],
  },
  {
    name: 'House Shape',
    emoji: '🏠',
    color: '#fbbf24',
    colorLight: 'rgba(251,191,36,0.25)',
    hint: 'Build the right side of the house — mirror the left side exactly!',
    leftCells: [
      [1,4],[1,3],
      [2,4],[2,3],[2,2],
      [3,4],[3,3],[3,2],[3,1],
      [4,4],[4,3],[4,2],[4,1],[4,0],
      [5,4],[5,3],[5,2],[5,1],[5,0],
      [6,4],[6,3],[6,2],[6,1],[6,0],
      [7,4],[7,3],[7,2],[7,1],[7,0],
    ],
  },
];

function computeTarget(leftCells) {
  // Mirror over the vertical axis at MIRROR_COL
  // col in left half → mirrored col = (MIRROR_COL - 1 - col) + MIRROR_COL = 2*MIRROR_COL - 1 - col
  return leftCells.map(([r, c]) => [r, 2 * MIRROR_COL - 1 - c]);
}

export default function Station3_SymmetryArtist({ onComplete, onCorrect, onWrong }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [filledRight, setFilledRight] = useState(new Set());
  const [robotPose, setRobotPose] = useState('idle');
  const [confetti, setConfetti] = useState([]);
  const [stars, setStars] = useState(0);
  const [msg, setMsg] = useState('');
  const [phase, setPhase] = useState('play');
  const [wrongCells, setWrongCells] = useState(new Set());
  const [completedPuzzles, setCompletedPuzzles] = useState(0);

  // Refs for cleanup and preventing duplicate onComplete calls
  const timer1Ref = useRef(null);
  const timer2Ref = useRef(null);
  const completedRef = useRef(false);

  // Clear all pending timers when the component unmounts
  useEffect(() => {
    return () => {
      clearTimeout(timer1Ref.current);
      clearTimeout(timer2Ref.current);
    };
  }, []);

  const puzzle = PUZZLES[puzzleIdx];
  const targetRight = computeTarget(puzzle.leftCells);
  const targetSet = new Set(targetRight.map(([r, c]) => `${r},${c}`));

  useEffect(() => {
    setFilledRight(new Set());
    setWrongCells(new Set());
    setRobotPose('idle');
    setMsg(`Complete the right half of the ${puzzle.name}! Click the empty cells.`);
  }, [puzzleIdx]);

  const handleCellClick = (row, col) => {
    if (phase !== 'play') return;
    // Only right half is clickable
    if (col < MIRROR_COL) return;
    const key = `${row},${col}`;
    if (filledRight.has(key)) {
      // Toggle off
      const next = new Set(filledRight);
      next.delete(key);
      setFilledRight(next);
      const nextW = new Set(wrongCells);
      nextW.delete(key);
      setWrongCells(nextW);
      return;
    }

    // Check if this is a correct cell
    const isCorrect = targetSet.has(key);
    const next = new Set(filledRight);
    next.add(key);
    setFilledRight(next);

    if (!isCorrect) {
      const nextW = new Set(wrongCells);
      nextW.add(key);
      setWrongCells(nextW);
    }

    // Check completion: all target cells filled AND no wrong cells
    const allFilled = targetRight.every(([r, c]) => next.has(`${r},${c}`));
    const noWrong = [...next].every(k => targetSet.has(k));

    if (allFilled && noWrong) {
      setRobotPose('win');
      setMsg(`🎉 Perfect mirror! The ${puzzle.name} is now symmetrical!`);
      onCorrect && onCorrect();

      setConfetti(Array.from({ length: 18 }, (_, i) => ({
        x: 20 + Math.random() * 360,
        y: 20 + Math.random() * 220,
        color: ['#ffd54f','#f06292','#4ade80','#a78bfa','#38bdf8'][i % 5],
        id: i,
      })));

      const newCount = completedPuzzles + 1;
      setCompletedPuzzles(newCount);

      clearTimeout(timer1Ref.current);
      timer1Ref.current = setTimeout(() => {
        setConfetti([]);
        if (puzzleIdx < PUZZLES.length - 1) {
          setPuzzleIdx(p => p + 1);
        } else {
          setStars(3);
          setPhase('complete');
          clearTimeout(timer2Ref.current);
          timer2Ref.current = setTimeout(() => {
            // Guard: only fire onComplete once
            if (!completedRef.current) {
              completedRef.current = true;
              onComplete && onComplete();
            }
          }, 1500);
        }
      }, 2000);
    }
  };

  const handleCheck = () => {
    const allFilled = targetRight.every(([r, c]) => filledRight.has(`${r},${c}`));
    const noWrong = [...filledRight].every(k => targetSet.has(k));

    if (!allFilled) {
      setMsg(`Not complete yet — ${targetRight.length - [...filledRight].filter(k => targetSet.has(k)).length} more cells needed!`);
      setRobotPose('think');
      setTimeout(() => setRobotPose('idle'), 1500);
    } else if (!noWrong) {
      setRobotPose('lose');
      setMsg('Some cells are wrong (shown in red). Remove them and try again!');
      onWrong && onWrong();
      setTimeout(() => setRobotPose('idle'), 1800);
    }
  };

  const handleReset = () => {
    setFilledRight(new Set());
    setWrongCells(new Set());
    setMsg(`Complete the right half of the ${puzzle.name}! Click the empty cells.`);
    setRobotPose('idle');
  };

  // Render grid
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r},${c}`;
      const isLeft = c < MIRROR_COL;
      const isGiven = isLeft && puzzle.leftCells.some(([lr, lc]) => lr === r && lc === c);
      const isMirrorLine = c === MIRROR_COL;
      const isFilled = filledRight.has(key);
      const isWrong = wrongCells.has(key);
      const isTarget = targetSet.has(key);

      let bg = 'transparent';
      let border = '1px solid rgba(255,255,255,0.07)';

      if (isGiven) {
        bg = puzzle.color;
        border = `1px solid ${puzzle.color}`;
      } else if (isFilled) {
        if (isWrong) {
          bg = 'rgba(248,113,113,0.7)';
          border = '1px solid #f87171';
        } else {
          bg = puzzle.colorLight;
          border = `1px solid ${puzzle.color}`;
        }
      } else if (!isLeft && !isMirrorLine) {
        // Clickable empty cell on the right
        bg = 'rgba(255,255,255,0.03)';
      }

      cells.push(
        <div
          key={key}
          onClick={() => handleCellClick(r, c)}
          style={{
            width: CELL, height: CELL,
            background: bg,
            border,
            cursor: (!isLeft && !isMirrorLine && phase === 'play') ? 'pointer' : 'default',
            transition: 'background 0.15s',
            position: 'relative',
            borderLeft: isMirrorLine ? '3px solid rgba(255,255,255,0.5)' : border,
            animation: (isFilled && !isWrong) ? 'sa-cellPop 0.25s ease' : 'none',
          }}
          onMouseEnter={e => {
            if (!isLeft && !isMirrorLine && !isFilled && phase === 'play') {
              e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            }
          }}
          onMouseLeave={e => {
            if (!isLeft && !isMirrorLine && !isFilled && phase === 'play') {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
            }
          }}
        />
      );
    }
  }

  const filledCorrect = [...filledRight].filter(k => targetSet.has(k)).length;
  const progress = Math.round((filledCorrect / targetRight.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, userSelect: 'none', position: 'relative' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
        <MascotRobot pose={robotPose} />
        <div style={{
          flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16, padding: '12px 16px',
        }}>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: '1rem', fontWeight: 800, color: '#f06292' }}>
            🎨 Symmetry Artist — Puzzle {puzzleIdx + 1} / {PUZZLES.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600, marginTop: 4 }}>{msg}</div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ width: '100%', background: 'rgba(255,255,255,0.1)', borderRadius: 999, height: 8, overflow: 'hidden' }}>
        <div style={{ width: `${progress}%`, height: '100%', background: `linear-gradient(90deg, ${puzzle.color}, #4ade80)`, transition: 'width 0.3s', borderRadius: 999 }} />
      </div>
      <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>
        {filledCorrect} / {targetRight.length} cells correct
      </div>

      {/* Hint */}
      {phase !== 'complete' && (
        <div style={{
          background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.5)',
          borderRadius: 12, padding: '8px 16px', width: '100%',
          fontSize: '0.85rem', color: '#ffd54f', fontWeight: 700, textAlign: 'center'
        }}>
          💡 {puzzle.hint}
        </div>
      )}

      {/* Completion celebration overlay */}
      {phase === 'complete' && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
          padding: '28px 24px',
          background: 'linear-gradient(135deg, rgba(240,98,146,0.2), rgba(74,222,128,0.2))',
          border: '2px solid rgba(240,98,146,0.5)',
          borderRadius: 24, width: '100%',
          animation: 'sa-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1)',
        }}>
          <div style={{ fontSize: '3.5rem' }}>🎨</div>
          <div style={{
            fontFamily: "'Fredoka',sans-serif", fontSize: '1.6rem', fontWeight: 900,
            background: 'linear-gradient(90deg, #f06292, #4ade80, #a78bfa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Symmetry Artist Complete!
          </div>
          <div style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.8)', fontWeight: 700, textAlign: 'center' }}>
            You mastered all 3 mirror puzzles! 🌟
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1,2,3].map(i => (
              <span key={i} style={{ fontSize: '2rem', filter: 'drop-shadow(0 0 8px #f06292)' }}>⭐</span>
            ))}
          </div>
        </div>
      )}

      {/* Grid */}
      <div style={{ position: 'relative' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
          gridTemplateRows: `repeat(${ROWS}, ${CELL}px)`,
          border: '2px solid rgba(255,255,255,0.12)',
          borderRadius: 8,
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          background: '#0f172a',
        }}>
          {cells}
        </div>

        {/* Mirror line label */}
        <div style={{
          position: 'absolute',
          top: -24, left: MIRROR_COL * CELL - 1,
          fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700, fontFamily: "'Fredoka',sans-serif",
          transform: 'translateX(-50%)',
        }}>
          ← Mirror Line →
        </div>

        {confetti.map(p => <Confetti key={p.id} x={p.x} y={p.y} color={p.color} />)}
      </div>

      {/* Controls */}
      {phase !== 'complete' && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={handleCheck}
            style={{
              padding: '10px 24px', borderRadius: 999,
              background: 'linear-gradient(135deg,#f06292,#e91e8c)',
              color: '#fff', fontFamily: "'Fredoka',sans-serif", fontWeight: 800, fontSize: '1rem',
              border: 'none', cursor: 'pointer',
            }}
          >
            ✅ Check My Art!
          </button>
          <button
            onClick={handleReset}
            style={{
              padding: '10px 24px', borderRadius: 999,
              background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)',
              fontFamily: "'Fredoka',sans-serif", fontWeight: 700, fontSize: '0.95rem',
              border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer',
            }}
          >
            🔄 Reset
          </button>
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 16, height: 16, background: puzzle.color, borderRadius: 3 }} />
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>Given (left half)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 16, height: 16, background: puzzle.colorLight, border: `1px solid ${puzzle.color}`, borderRadius: 3 }} />
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>Your correct cells</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 16, height: 16, background: 'rgba(248,113,113,0.7)', borderRadius: 3 }} />
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>Incorrect — remove</span>
        </div>
      </div>

      {/* Stars */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[1,2,3].map(i => (
          <span key={i} style={{ fontSize: '1.6rem', opacity: stars >= i ? 1 : 0.2, transition: 'opacity 0.3s', filter: stars >= i ? 'drop-shadow(0 0 8px #f06292)' : 'none' }}>⭐</span>
        ))}
      </div>
    </div>
  );
}
