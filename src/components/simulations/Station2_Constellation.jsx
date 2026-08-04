// Station2_FoldMatchLab.jsx — Fold & Match Lab
// Learning objective: Fold paper shapes digitally; if both halves overlap, a glowing line appears.

import { useState, useEffect, useRef, useCallback } from 'react';

/* ─── keyframes ─── */
const SID = 'fold-match-styles';
if (typeof document !== 'undefined' && !document.getElementById(SID)) {
  const s = document.createElement('style');
  s.id = SID;
  s.textContent = `
    @keyframes fm-float     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
    @keyframes fm-bounce    { 0%{transform:scale(1)} 40%{transform:scale(1.28)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
    @keyframes fm-pulse     { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes fm-jiggle    { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
    @keyframes fm-confetti  { 0%{transform:translateY(0) rotate(0) scale(1);opacity:1} 100%{transform:translateY(-120px) rotate(540deg) scale(0.2);opacity:0} }
    @keyframes fm-glow-line { 0%,100%{filter:drop-shadow(0 0 6px #4ade80)} 50%{filter:drop-shadow(0 0 18px #4ade80)} }
    @keyframes fm-fold      { 0%{transform:scaleX(1)} 50%{transform:scaleX(0)} 100%{transform:scaleX(1)} }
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
      animation: 'fm-confetti 0.9s ease-out forwards',
      transform: `rotate(${Math.random() * 360}deg)`,
      pointerEvents: 'none', zIndex: 30,
    }} />
  );
}

function MascotRobot({ pose = 'idle' }) {
  const anims = {
    idle:  'fm-float 2.5s ease-in-out infinite',
    think: 'fm-pulse 1s ease-in-out infinite',
    win:   'fm-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1) 3',
    lose:  'fm-jiggle 0.5s ease-in-out 2',
  };
  return (
    <div style={{ animation: anims[pose] || anims.idle, display: 'inline-block', fontSize: 0 }}>
      <svg width="72" height="72" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="50" rx="10" fill="#1e293b" stroke="#4ade80" strokeWidth="4" />
        <rect x="35" y="45" width="30" height="15" rx="5" fill="#0f172a" />
        {pose === 'win' ? (<>
          <path d="M40 50 Q45 45 50 50" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path d="M50 50 Q55 45 60 50" fill="none" stroke="#4ade80" strokeWidth="3" />
        </>) : pose === 'lose' ? (<>
          <circle cx="42" cy="52" r="3" fill="#f87171" />
          <circle cx="58" cy="52" r="3" fill="#f87171" />
          <line x1="45" y1="58" x2="55" y2="58" stroke="#f87171" strokeWidth="2" />
        </>) : (<>
          <circle cx="42" cy="52" r="3" fill="#4ade80" />
          <circle cx="58" cy="52" r="3" fill="#4ade80" />
          <line x1="45" y1="56" x2="55" y2="56" stroke="#4ade80" strokeWidth="2" />
        </>)}
        <circle cx="50" cy="15" r="5" fill={pose === 'win' ? '#ffd54f' : '#4ade80'} />
        <line x1="50" y1="20" x2="50" y2="30" stroke="#4ade80" strokeWidth="3" />
      </svg>
    </div>
  );
}

/* ─── Round configurations ─── */
// Each round: a shape with its symmetry lines to find by dragging
// foldType: 'vertical' | 'horizontal' | 'diagonal-down' | 'diagonal-up'
// We ask the student to click buttons to choose the fold direction

const ROUNDS = [
  {
    shapeName: 'Rectangle',
    shapeEmoji: '▬',
    description: 'Which fold lines create two matching halves? Select ALL correct folds!',
    hint: 'A rectangle folds perfectly left-to-right (vertical) and top-to-bottom (horizontal), but NOT diagonally!',
    foldOptions: [
      { id: 'v', label: '↕ Vertical', correct: true, desc: 'Fold left to right' },
      { id: 'h', label: '↔ Horizontal', correct: true, desc: 'Fold top to bottom' },
      { id: 'd1', label: '↗ Diagonal', correct: false, desc: 'Fold corner to corner' },
    ],
    // SVG path for drawing in 200x200 viewbox
    svgPath: 'M30 65 L170 65 L170 135 L30 135 Z',
    fill: 'rgba(59,130,246,0.3)',
    stroke: '#3b82f6',
    answer: ['v','h'],
  },
  {
    shapeName: 'Equilateral Triangle',
    shapeEmoji: '△',
    description: 'Which fold lines create two matching halves in an equilateral triangle?',
    hint: 'An equilateral triangle has 3 lines of symmetry — one from each vertex down to the opposite side!',
    foldOptions: [
      { id: 'v', label: '↕ Vertical', correct: true, desc: 'From top vertex down' },
      { id: 'h', label: '↔ Horizontal', correct: false, desc: 'Across the middle' },
      { id: 'l1', label: '↙ Left Line', correct: true, desc: 'From bottom-left vertex' },
      { id: 'r1', label: '↘ Right Line', correct: true, desc: 'From bottom-right vertex' },
    ],
    svgPath: 'M100 25 L178 165 L22 165 Z',
    fill: 'rgba(167,139,250,0.3)',
    stroke: '#a78bfa',
    answer: ['v','l1','r1'],
  },
  {
    shapeName: 'Square',
    shapeEmoji: '■',
    description: 'Which fold lines create two matching halves in a square?',
    hint: 'A square has 4 lines of symmetry: vertical, horizontal, and BOTH diagonals!',
    foldOptions: [
      { id: 'v', label: '↕ Vertical', correct: true, desc: 'Left-right fold' },
      { id: 'h', label: '↔ Horizontal', correct: true, desc: 'Top-bottom fold' },
      { id: 'd1', label: '↘ Diagonal 1', correct: true, desc: 'Corner to corner' },
      { id: 'd2', label: '↙ Diagonal 2', correct: true, desc: 'Other corner to corner' },
    ],
    svgPath: 'M35 35 L165 35 L165 165 L35 165 Z',
    fill: 'rgba(251,191,36,0.3)',
    stroke: '#fbbf24',
    answer: ['v','h','d1','d2'],
  },
];

/* ─── Fold line renderer ─── */
function FoldLine({ type, glowing }) {
  const lines = {
    v:  { x1: 100, y1: 10, x2: 100, y2: 190 },
    h:  { x1: 10, y1: 100, x2: 190, y2: 100 },
    d1: { x1: 25, y1: 25, x2: 175, y2: 175 },
    d2: { x1: 175, y1: 25, x2: 25, y2: 175 },
    l1: { x1: 22, y1: 165, x2: 140, y2: 88 },
    r1: { x1: 178, y1: 165, x2: 60, y2: 88 },
  };
  const l = lines[type];
  if (!l) return null;
  return (
    <line
      x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
      stroke={glowing ? '#4ade80' : 'rgba(255,255,255,0.5)'}
      strokeWidth={glowing ? 4 : 2}
      strokeDasharray="10 5"
      style={{ animation: glowing ? 'fm-glow-line 1.5s ease-in-out infinite' : 'none' }}
    />
  );
}

export default function Station2_FoldMatchLab({ onComplete, onCorrect, onWrong }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState([]); // selected fold IDs
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null); // null | 'correct' | 'wrong'
  const [robotPose, setRobotPose] = useState('idle');
  const [confetti, setConfetti] = useState([]);
  const [stars, setStars] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [msg, setMsg] = useState('');
  const [phase, setPhase] = useState('play');

  const round = ROUNDS[roundIdx];

  useEffect(() => {
    setSelected([]);
    setSubmitted(false);
    setResult(null);
    setRobotPose('idle');
    setMsg(round.description);
  }, [roundIdx]);

  const toggleFold = (id) => {
    if (submitted) return;
    setSelected(sel =>
      sel.includes(id) ? sel.filter(s => s !== id) : [...sel, id]
    );
  };

  const handleSubmit = () => {
    if (selected.length === 0) return;
    const correct = round.answer;
    const isCorrect =
      selected.length === correct.length &&
      correct.every(c => selected.includes(c));

    setSubmitted(true);
    setResult(isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      setRobotPose('win');
      setMsg(`🎉 Perfect! The ${round.shapeName} has ${correct.length} line(s) of symmetry!`);
      const newCorrect = totalCorrect + 1;
      setTotalCorrect(newCorrect);
      onCorrect && onCorrect();

      // Confetti
      setConfetti(Array.from({ length: 16 }, (_, i) => ({
        x: 20 + Math.random() * 260,
        y: 20 + Math.random() * 200,
        color: ['#ffd54f','#4ade80','#a78bfa','#f06292','#38bdf8'][i % 5],
        id: i,
      })));

      setTimeout(() => {
        setConfetti([]);
        if (roundIdx < ROUNDS.length - 1) {
          setRoundIdx(r => r + 1);
        } else {
          setStars(newCorrect >= 3 ? 3 : newCorrect >= 2 ? 2 : 1);
          setPhase('complete');
          setTimeout(() => onComplete && onComplete(), 2000);
        }
      }, 2500);
    } else {
      setRobotPose('lose');
      setMsg(`Not quite! Check which folds really match perfectly. ${round.hint}`);
      onWrong && onWrong();
      setTimeout(() => {
        setSubmitted(false);
        setSelected([]);
        setResult(null);
        setRobotPose('idle');
        setMsg(round.description);
      }, 3000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, userSelect: 'none', position: 'relative' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
        <MascotRobot pose={robotPose} />
        <div style={{
          flex: 1,
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16, padding: '12px 16px',
        }}>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: '1rem', fontWeight: 800, color: '#4ade80' }}>
            📄 Fold & Match — Round {roundIdx + 1} / {ROUNDS.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600, marginTop: 4 }}>{msg}</div>
        </div>
      </div>

      {/* Hint */}
      <div style={{
        background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.5)',
        borderRadius: 12, padding: '10px 18px', width: '100%',
        fontSize: '0.88rem', color: '#ffd54f', fontWeight: 700, textAlign: 'center'
      }}>
        💡 {round.hint}
      </div>

      {/* Shape + fold lines SVG */}
      <div style={{ position: 'relative' }}>
        <svg
          width={280}
          height={280}
          viewBox="0 0 200 200"
          style={{ display: 'block', maxWidth: '100%', borderRadius: 12, border: '2px solid rgba(255,255,255,0.1)', background: '#0f172a' }}
        >
          {/* Grid dots */}
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <circle key={`d${r}${c}`} cx={10 + c * 20} cy={10 + r * 20} r={1} fill="rgba(255,255,255,0.08)" />
            ))
          )}
          {/* Shape */}
          <path d={round.svgPath} fill={round.fill} stroke={round.stroke} strokeWidth="3" />

          {/* Selected fold lines */}
          {selected.map(id => (
            <FoldLine key={id} type={id} glowing={submitted && result === 'correct'} />
          ))}

          {/* On wrong: show all correct answers in green */}
          {submitted && result === 'wrong' && round.answer.map(id => (
            <FoldLine key={`ans-${id}`} type={id} glowing />
          ))}
        </svg>
        {confetti.map(p => <Confetti key={p.id} x={p.x} y={p.y} color={p.color} />)}
      </div>

      {/* Fold option buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' }}>
        {round.foldOptions.map(opt => {
          const isSel = selected.includes(opt.id);
          const isCorrectOpt = opt.correct;
          let bg = isSel ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)';
          let border = isSel ? '2px solid #818cf8' : '1.5px solid rgba(255,255,255,0.15)';
          let color = isSel ? 'white' : 'rgba(255,255,255,0.65)';

          if (submitted) {
            if (isSel && isCorrectOpt) { bg = 'rgba(74,222,128,0.3)'; border = '2px solid #4ade80'; color = '#4ade80'; }
            else if (isSel && !isCorrectOpt) { bg = 'rgba(248,113,113,0.3)'; border = '2px solid #f87171'; color = '#f87171'; }
            else if (!isSel && isCorrectOpt) { bg = 'rgba(74,222,128,0.1)'; border = '2px dashed #4ade80'; color = '#4ade80'; }
          }

          return (
            <button
              key={opt.id}
              onClick={() => toggleFold(opt.id)}
              disabled={submitted}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '10px 18px', borderRadius: 14,
                background: bg, border, color,
                fontFamily: "'Fredoka',sans-serif", fontWeight: 800, fontSize: '1rem',
                cursor: submitted ? 'default' : 'pointer',
                transition: 'all 0.2s',
                minWidth: 100,
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>{opt.label}</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.8 }}>{opt.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Submit */}
      {!submitted && (
        <button
          onClick={handleSubmit}
          disabled={selected.length === 0}
          style={{
            padding: '12px 32px', borderRadius: 999,
            background: selected.length > 0 ? 'linear-gradient(135deg,#4ade80,#22c55e)' : 'rgba(255,255,255,0.1)',
            color: selected.length > 0 ? '#000' : 'rgba(255,255,255,0.4)',
            fontFamily: "'Fredoka',sans-serif", fontWeight: 900, fontSize: '1.1rem',
            border: 'none', cursor: selected.length > 0 ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
          }}
        >
          ✅ Check My Folds!
        </button>
      )}

      {/* Stars */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[1,2,3].map(i => (
          <span key={i} style={{ fontSize: '1.6rem', opacity: stars >= i ? 1 : 0.2, transition: 'opacity 0.3s', filter: stars >= i ? 'drop-shadow(0 0 8px #4ade80)' : 'none' }}>⭐</span>
        ))}
      </div>
    </div>
  );
}
