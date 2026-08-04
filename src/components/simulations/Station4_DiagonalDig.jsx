// Station4_LineCounter.jsx — Line Counter Challenge
// Learning objective: Count the exact number of lines of symmetry for each shape.

import { useState, useEffect, useRef } from 'react';

/* ─── keyframes ─── */
const SID = 'line-counter-styles';
if (typeof document !== 'undefined' && !document.getElementById(SID)) {
  const s = document.createElement('style');
  s.id = SID;
  s.textContent = `
    @keyframes lc-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
    @keyframes lc-bounce   { 0%{transform:scale(1)} 40%{transform:scale(1.28)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
    @keyframes lc-pulse    { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes lc-jiggle   { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
    @keyframes lc-confetti { 0%{transform:translateY(0) rotate(0) scale(1);opacity:1} 100%{transform:translateY(-120px) rotate(540deg) scale(0.2);opacity:0} }
    @keyframes lc-pop      { 0%{transform:scale(1)} 30%{transform:scale(1.35)} 60%{transform:scale(0.85)} 100%{transform:scale(1)} }
    @keyframes lc-wrong    { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-8px)} 75%{transform:translateX(8px)} }
    @keyframes lc-enter    { from{opacity:0;transform:scale(0.7) translateY(20px)} to{opacity:1;transform:scale(1) translateY(0)} }
    @keyframes lc-glow     { 0%,100%{filter:brightness(1)} 50%{filter:brightness(1.5)} }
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
      animation: 'lc-confetti 0.9s ease-out forwards',
      transform: `rotate(${Math.random() * 360}deg)`,
      pointerEvents: 'none', zIndex: 30,
    }} />
  );
}

function MascotRobot({ pose = 'idle' }) {
  const anims = {
    idle:  'lc-float 2.5s ease-in-out infinite',
    think: 'lc-pulse 1s ease-in-out infinite',
    win:   'lc-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1) 3',
    lose:  'lc-jiggle 0.5s ease-in-out 2',
  };
  return (
    <div style={{ animation: anims[pose] || anims.idle, display: 'inline-block', fontSize: 0 }}>
      <svg width="72" height="72" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="50" rx="10" fill="#1e293b" stroke="#ff9800" strokeWidth="4" />
        <rect x="35" y="45" width="30" height="15" rx="5" fill="#0f172a" />
        {pose === 'win' ? (<>
          <path d="M40 50 Q45 45 50 50" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path d="M50 50 Q55 45 60 50" fill="none" stroke="#4ade80" strokeWidth="3" />
        </>) : pose === 'lose' ? (<>
          <circle cx="42" cy="52" r="3" fill="#f87171" />
          <circle cx="58" cy="52" r="3" fill="#f87171" />
          <line x1="45" y1="58" x2="55" y2="58" stroke="#f87171" strokeWidth="2" />
        </>) : (<>
          <circle cx="42" cy="52" r="3" fill="#ff9800" />
          <circle cx="58" cy="52" r="3" fill="#ff9800" />
          <line x1="45" y1="56" x2="55" y2="56" stroke="#ff9800" strokeWidth="2" />
        </>)}
        <circle cx="50" cy="15" r="5" fill={pose === 'win' ? '#ffd54f' : '#ff9800'} />
        <line x1="50" y1="20" x2="50" y2="30" stroke="#ff9800" strokeWidth="3" />
      </svg>
    </div>
  );
}

/* ─── Shape SVG + correct answer ─── */
const SHAPE_ROUNDS = [
  {
    name: 'Scalene Triangle',
    emoji: '🔺',
    answer: 0,
    answerLabel: '0 lines',
    explanation: 'A scalene triangle has no lines of symmetry — all sides and angles are different!',
    hint: 'If all sides are different, no fold will ever make both halves match!',
    options: ['0', '1', '2', '3'],
    svgPath: 'M40 160 L100 30 L175 150 Z',
    fill: 'rgba(248,113,113,0.25)',
    stroke: '#f87171',
    color: '#f87171',
  },
  {
    name: 'Isosceles Triangle',
    emoji: '△',
    answer: 1,
    answerLabel: '1 line',
    explanation: 'An isosceles triangle has exactly 1 line of symmetry — from the top vertex down to the base midpoint!',
    hint: 'Two equal sides means ONE fold line — from the top vertex straight down!',
    options: ['0', '1', '2', '3'],
    svgPath: 'M100 25 L170 165 L30 165 Z',
    fill: 'rgba(167,139,250,0.25)',
    stroke: '#a78bfa',
    color: '#a78bfa',
    symmetryLines: [{ x1: 100, y1: 15, x2: 100, y2: 175 }],
  },
  {
    name: 'Rectangle',
    emoji: '▬',
    answer: 2,
    answerLabel: '2 lines',
    explanation: 'A rectangle has 2 lines of symmetry — one vertical and one horizontal!',
    hint: 'Fold top-to-bottom (horizontal line) and left-to-right (vertical line) — both work!',
    options: ['0', '1', '2', '4'],
    svgPath: 'M25 65 L175 65 L175 135 L25 135 Z',
    fill: 'rgba(59,130,246,0.25)',
    stroke: '#3b82f6',
    color: '#3b82f6',
    symmetryLines: [
      { x1: 100, y1: 50, x2: 100, y2: 150 },
      { x1: 15, y1: 100, x2: 185, y2: 100 },
    ],
  },
  {
    name: 'Square',
    emoji: '■',
    answer: 4,
    answerLabel: '4 lines',
    explanation: 'A square has 4 lines of symmetry — vertical, horizontal, and both diagonals!',
    hint: 'A square folds equally in 4 ways: up-down, left-right, and both diagonal corners!',
    options: ['2', '3', '4', '8'],
    svgPath: 'M35 35 L165 35 L165 165 L35 165 Z',
    fill: 'rgba(251,191,36,0.25)',
    stroke: '#fbbf24',
    color: '#fbbf24',
    symmetryLines: [
      { x1: 100, y1: 20, x2: 100, y2: 180 },
      { x1: 20, y1: 100, x2: 180, y2: 100 },
      { x1: 25, y1: 25, x2: 175, y2: 175 },
      { x1: 175, y1: 25, x2: 25, y2: 175 },
    ],
  },
  {
    name: 'Circle',
    emoji: '⭕',
    answer: '∞',
    answerLabel: 'Infinite (∞)',
    explanation: 'A circle has infinite lines of symmetry — every line through its centre works!',
    hint: 'You can fold a circle in half in infinitely many directions — every single fold through the centre matches!',
    options: ['4', '8', '∞', '6'],
    svgPath: null, // use circle element
    isCircle: true,
    fill: 'rgba(74,222,128,0.25)',
    stroke: '#4ade80',
    color: '#4ade80',
  },
];

export default function Station4_LineCounter({ onComplete, onCorrect, onWrong }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [robotPose, setRobotPose] = useState('idle');
  const [confetti, setConfetti] = useState([]);
  const [stars, setStars] = useState(0);
  const [msg, setMsg] = useState('');
  const [phase, setPhase] = useState('play');
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [showLines, setShowLines] = useState(false);
  const timerRef = useRef(null);

  const round = SHAPE_ROUNDS[roundIdx];

  useEffect(() => {
    setSelected(null);
    setAnswered(false);
    setCorrect(false);
    setShowLines(false);
    setRobotPose('idle');
    setMsg(`How many lines of symmetry does the ${round.name} have?`);
    return () => clearTimeout(timerRef.current);
  }, [roundIdx]);

  const handleSelect = (opt) => {
    if (answered) return;
    setSelected(opt);
    const isCorrect = String(opt) === String(round.answer);
    setAnswered(true);
    setCorrect(isCorrect);

    if (isCorrect) {
      setRobotPose('win');
      setShowLines(true);
      setMsg(`🎉 Correct! ${round.answerLabel} — ${round.explanation}`);
      setScore(s => s + 1);
      onCorrect && onCorrect();

      setConfetti(Array.from({ length: 14 }, (_, i) => ({
        x: 10 + Math.random() * 280,
        y: 10 + Math.random() * 200,
        color: ['#ffd54f','#ff9800','#4ade80','#a78bfa','#38bdf8'][i % 5],
        id: i,
      })));

      timerRef.current = setTimeout(() => {
        setConfetti([]);
        if (roundIdx < SHAPE_ROUNDS.length - 1) {
          setRoundIdx(r => r + 1);
        } else {
          const totalScore = score + 1;
          setStars(totalScore >= 5 ? 3 : totalScore >= 3 ? 2 : 1);
          setPhase('complete');
          setTimeout(() => onComplete && onComplete(), 2000);
        }
      }, 2800);
    } else {
      setRobotPose('lose');
      setShowLines(true);
      setMsg(`Not quite! The correct answer is ${round.answerLabel}. ${round.explanation}`);
      onWrong && onWrong();

      timerRef.current = setTimeout(() => {
        setSelected(null);
        setAnswered(false);
        setCorrect(false);
        setShowLines(false);
        setRobotPose('idle');
        setMsg(`How many lines of symmetry does the ${round.name} have?`);
        setConfetti([]);
      }, 3200);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, userSelect: 'none', position: 'relative' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
        <MascotRobot pose={robotPose} />
        <div style={{
          flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16, padding: '12px 16px',
        }}>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: '1rem', fontWeight: 800, color: '#ff9800' }}>
            📊 Line Counter — Shape {roundIdx + 1} / {SHAPE_ROUNDS.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600, marginTop: 4 }}>{msg}</div>
        </div>
      </div>

      {/* Score bar */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', width: '100%' }}>
        {SHAPE_ROUNDS.map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 8, borderRadius: 999,
            background: i < roundIdx ? '#4ade80' : i === roundIdx ? '#ff9800' : 'rgba(255,255,255,0.12)',
            transition: 'background 0.3s',
          }} />
        ))}
        <span style={{ fontSize: '0.8rem', color: '#ffd54f', fontWeight: 800, fontFamily: "'Fredoka',sans-serif", whiteSpace: 'nowrap' }}>
          {score} ✓
        </span>
      </div>

      {/* Hint */}
      <div style={{
        background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.5)',
        borderRadius: 12, padding: '8px 16px', width: '100%',
        fontSize: '0.88rem', color: '#ffd54f', fontWeight: 700, textAlign: 'center'
      }}>
        💡 {round.hint}
      </div>

      {/* Shape display */}
      <div style={{
        position: 'relative',
        background: '#0f172a',
        borderRadius: 16,
        border: `2px solid ${round.color}40`,
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${round.color}30`,
        overflow: 'hidden',
      }}>
        <svg
          width={300}
          height={220}
          viewBox="0 0 200 200"
          style={{ display: 'block' }}
        >
          <defs>
            <filter id="lc-glow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="lc-symglow">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Grid dots */}
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <circle key={`d${r}${c}`} cx={10 + c * 20} cy={10 + r * 20} r={1} fill="rgba(255,255,255,0.06)" />
            ))
          )}

          {/* Shape */}
          {round.isCircle ? (
            <circle cx={100} cy={100} r={75} fill={round.fill} stroke={round.stroke} strokeWidth="3" filter="url(#lc-glow)" />
          ) : (
            <path d={round.svgPath} fill={round.fill} stroke={round.stroke} strokeWidth="3" filter="url(#lc-glow)" />
          )}

          {/* Shape name label */}
          <text
            x={100} y={195}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize={12}
            fontFamily="Fredoka,sans-serif"
            fontWeight="bold"
          >
            {round.name}
          </text>

          {/* Symmetry lines revealed on answer */}
          {showLines && round.symmetryLines && round.symmetryLines.map((l, i) => (
            <line
              key={i}
              x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
              stroke={correct ? '#ffd54f' : '#f87171'}
              strokeWidth="3"
              strokeDasharray="10 5"
              filter="url(#lc-symglow)"
              style={{ animation: 'lc-glow 1.5s ease-in-out infinite' }}
            />
          ))}

          {/* Circle infinity radial lines */}
          {showLines && round.isCircle && [0, 30, 60, 90, 120, 150].map((angle, i) => {
            const rad = angle * Math.PI / 180;
            const x1 = 100 + 75 * Math.cos(rad);
            const y1 = 100 + 75 * Math.sin(rad);
            const x2 = 100 - 75 * Math.cos(rad);
            const y2 = 100 - 75 * Math.sin(rad);
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={correct ? '#ffd54f' : '#f87171'}
                strokeWidth="2"
                strokeDasharray="6 4"
                opacity="0.6"
              />
            );
          })}

          {/* ∞ symbol for circle */}
          {showLines && round.isCircle && (
            <text x={100} y={106} textAnchor="middle" fill="#ffd54f" fontSize={28} fontWeight="bold" fontFamily="serif">∞</text>
          )}
        </svg>
        {confetti.map(p => <Confetti key={p.id} x={p.x} y={p.y} color={p.color} />)}
      </div>

      {/* Answer bubbles */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {round.options.map((opt) => {
          const isSel = selected === opt || String(selected) === String(opt);
          const isCorrectOpt = String(opt) === String(round.answer);
          let bg = 'rgba(255,255,255,0.07)';
          let border = '2px solid rgba(255,255,255,0.15)';
          let color = 'white';
          let anim = 'none';

          if (answered) {
            if (isSel && isCorrectOpt) {
              bg = 'rgba(74,222,128,0.35)'; border = '2px solid #4ade80'; color = '#4ade80';
              anim = 'lc-pop 0.4s ease';
            } else if (isSel && !isCorrectOpt) {
              bg = 'rgba(248,113,113,0.35)'; border = '2px solid #f87171'; color = '#f87171';
              anim = 'lc-wrong 0.4s ease';
            } else if (!isSel && isCorrectOpt) {
              bg = 'rgba(74,222,128,0.15)'; border = '2px dashed #4ade80'; color = '#4ade80';
            }
          }

          return (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              disabled={answered}
              style={{
                width: 72, height: 72, borderRadius: '50%',
                background: bg, border, color,
                fontFamily: "'Fredoka',sans-serif", fontWeight: 900, fontSize: '1.5rem',
                cursor: answered ? 'default' : 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                animation: anim,
              }}
              onMouseEnter={e => {
                if (!answered) { e.currentTarget.style.background = 'rgba(255,152,0,0.25)'; e.currentTarget.style.transform = 'scale(1.1)'; }
              }}
              onMouseLeave={e => {
                if (!answered) { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'scale(1)'; }
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.45)', fontWeight: 700, textAlign: 'center' }}>
        Tap the correct number of lines of symmetry!
      </div>

      {/* Stars */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[1,2,3].map(i => (
          <span key={i} style={{ fontSize: '1.6rem', opacity: stars >= i ? 1 : 0.2, transition: 'opacity 0.3s', filter: stars >= i ? 'drop-shadow(0 0 8px #ff9800)' : 'none' }}>⭐</span>
        ))}
      </div>
    </div>
  );
}
