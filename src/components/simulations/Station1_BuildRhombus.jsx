// Station1_MirrorMagic.jsx — Mirror Magic
// Learning objective: Discover lines of symmetry by dragging a mirror line across shapes.

import { useState, useEffect, useRef, useCallback } from 'react';

/* ─── keyframes ─── */
const SID = 'mirror-magic-styles';
if (typeof document !== 'undefined' && !document.getElementById(SID)) {
  const s = document.createElement('style');
  s.id = SID;
  s.textContent = `
    @keyframes mm-float    { 0%,100%{transform:translateY(0)}  50%{transform:translateY(-6px)} }
    @keyframes mm-bounce   { 0%{transform:scale(1)} 40%{transform:scale(1.28)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
    @keyframes mm-pulse    { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes mm-jiggle   { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
    @keyframes mm-confetti { 0%{transform:translateY(0) rotate(0) scale(1);opacity:1} 100%{transform:translateY(-120px) rotate(540deg) scale(0.2);opacity:0} }
    @keyframes mm-glow     { 0%,100%{filter:drop-shadow(0 0 4px #a78bfa)} 50%{filter:drop-shadow(0 0 14px #a78bfa)} }
    @keyframes mm-enter    { from{opacity:0;transform:scale(0.85)} to{opacity:1;transform:scale(1)} }
    @keyframes mm-line-appear { from{opacity:0;stroke-dashoffset:400} to{opacity:1;stroke-dashoffset:0} }
  `;
  document.head.appendChild(s);
}

/* ─── Confetti particle ─── */
function Confetti({ x, y, color }) {
  const angle = Math.random() * 360;
  return (
    <div style={{
      position: 'absolute',
      left: x, top: y,
      width: 8, height: 8,
      borderRadius: Math.random() > 0.5 ? '50%' : 2,
      background: color,
      animation: 'mm-confetti 0.9s ease-out forwards',
      transform: `rotate(${angle}deg)`,
      pointerEvents: 'none',
      zIndex: 30,
    }} />
  );
}

/* ─── Robot mascot ─── */
function MascotRobot({ pose = 'idle' }) {
  const anims = {
    idle:  'mm-float 2.5s ease-in-out infinite',
    think: 'mm-pulse 1s ease-in-out infinite',
    win:   'mm-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1) 3',
    lose:  'mm-jiggle 0.5s ease-in-out 2',
  };
  return (
    <div style={{ animation: anims[pose] || anims.idle, display: 'inline-block', fontSize: 0 }}>
      <svg width="72" height="72" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="50" rx="10" fill="#1e293b" stroke="#a78bfa" strokeWidth="4" />
        <rect x="35" y="45" width="30" height="15" rx="5" fill="#0f172a" />
        {pose === 'win' ? (<>
          <path d="M40 50 Q45 45 50 50" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path d="M50 50 Q55 45 60 50" fill="none" stroke="#4ade80" strokeWidth="3" />
        </>) : pose === 'lose' ? (<>
          <circle cx="42" cy="52" r="3" fill="#f87171" />
          <circle cx="58" cy="52" r="3" fill="#f87171" />
          <line x1="45" y1="58" x2="55" y2="58" stroke="#f87171" strokeWidth="2" />
        </>) : (<>
          <circle cx="42" cy="52" r="3" fill="#a78bfa" />
          <circle cx="58" cy="52" r="3" fill="#a78bfa" />
          <line x1="45" y1="56" x2="55" y2="56" stroke="#a78bfa" strokeWidth="2" />
        </>)}
        <circle cx="50" cy="15" r="5" fill={pose === 'win' ? '#4ade80' : '#a78bfa'} />
        <line x1="50" y1="20" x2="50" y2="30" stroke="#a78bfa" strokeWidth="3" />
      </svg>
    </div>
  );
}

/* ─── Shape SVG paths (centred in 200×200 viewBox) ─── */
const SHAPES = [
  {
    id: 'heart',
    name: 'Heart',
    emoji: '❤️',
    path: 'M100 160 C60 130 20 110 20 75 C20 50 40 30 65 30 C80 30 95 40 100 55 C105 40 120 30 135 30 C160 30 180 50 180 75 C180 110 140 130 100 160Z',
    lines: [{ type: 'vertical', x1: 100, y1: 20, x2: 100, y2: 170, label: '1 Vertical' }],
    totalLines: 1,
    hint: 'A heart has just ONE line of symmetry — a vertical line right down the middle!',
  },
  {
    id: 'rectangle',
    name: 'Rectangle',
    emoji: '▬',
    path: 'M30 65 L170 65 L170 135 L30 135 Z',
    lines: [
      { type: 'vertical',   x1: 100, y1: 45,  x2: 100, y2: 155, label: 'Vertical' },
      { type: 'horizontal', x1: 15,  y1: 100, x2: 185, y2: 100, label: 'Horizontal' },
    ],
    totalLines: 2,
    hint: 'A rectangle has 2 lines of symmetry — one vertical and one horizontal!',
  },
  {
    id: 'equilateral_triangle',
    name: 'Equilateral Triangle',
    emoji: '△',
    path: 'M100 25 L178 165 L22 165 Z',
    lines: [
      { type: 'v1', x1: 100, y1: 15, x2: 100, y2: 175, label: 'Line 1' },
      { type: 'v2', x1: 16, y1: 155, x2: 155, y2: 82, label: 'Line 2' },
      { type: 'v3', x1: 185, y1: 155, x2: 45, y2: 82, label: 'Line 3' },
    ],
    totalLines: 3,
    hint: 'An equilateral triangle has 3 lines of symmetry — one from each vertex to the opposite side midpoint!',
  },
  {
    id: 'square',
    name: 'Square',
    emoji: '■',
    path: 'M35 35 L165 35 L165 165 L35 165 Z',
    lines: [
      { type: 'v',  x1: 100, y1: 20, x2: 100, y2: 180, label: 'Vertical' },
      { type: 'h',  x1: 20,  y1: 100, x2: 180, y2: 100, label: 'Horizontal' },
      { type: 'd1', x1: 25,  y1: 25, x2: 175, y2: 175, label: 'Diagonal 1' },
      { type: 'd2', x1: 175, y1: 25, x2: 25, y2: 175, label: 'Diagonal 2' },
    ],
    totalLines: 4,
    hint: 'A square has 4 lines of symmetry — vertical, horizontal, and both diagonals!',
  },
];

export default function Station1_MirrorMagic({ onComplete, onCorrect, onWrong }) {
  const [shapeIdx, setShapeIdx] = useState(0);
  const [found, setFound] = useState([]); // indices of found lines
  const [phase, setPhase] = useState('play'); // play | complete
  const [robotPose, setRobotPose] = useState('idle');
  const [confetti, setConfetti] = useState([]);
  const [msg, setMsg] = useState('');
  const [stars, setStars] = useState(0);
  const [mirrorPos, setMirrorPos] = useState(null); // {x1,y1,x2,y2}
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [showAllLines, setShowAllLines] = useState(false);
  const svgRef = useRef(null);

  const shape = SHAPES[shapeIdx];

  useEffect(() => {
    setFound([]);
    setMirrorPos(null);
    setShowAllLines(false);
    setRobotPose('idle');
    setMsg(`Find all ${shape.totalLines} line(s) of symmetry in the ${shape.name}!`);
  }, [shapeIdx]);

  const getSVGPoint = (e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * 200,
      y: ((clientY - rect.top) / rect.height) * 200,
    };
  };

  const handlePointerDown = useCallback((e) => {
    if (phase !== 'play') return;
    e.preventDefault();
    const pt = getSVGPoint(e);
    if (!pt) return;
    setDragging(true);
    setDragStart(pt);
    setMirrorPos({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    setRobotPose('think');
  }, [phase]);

  const handlePointerMove = useCallback((e) => {
    if (!dragging || !dragStart) return;
    e.preventDefault();
    const pt = getSVGPoint(e);
    if (!pt) return;
    setMirrorPos({ x1: dragStart.x, y1: dragStart.y, x2: pt.x, y2: pt.y });
  }, [dragging, dragStart]);

  const handlePointerUp = useCallback(() => {
    if (!dragging || !mirrorPos) return;
    setDragging(false);
    checkLineMatch(mirrorPos);
  }, [dragging, mirrorPos, found, shape]);

  const checkLineMatch = (drawn) => {
    // Calculate angle of drawn line
    const dx = drawn.x2 - drawn.x1;
    const dy = drawn.y2 - drawn.y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 20) { // too short — ignore
      setRobotPose('idle');
      return;
    }
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;

    // Check each symmetry line of the current shape
    for (let i = 0; i < shape.lines.length; i++) {
      if (found.includes(i)) continue;
      const sym = shape.lines[i];
      const sdx = sym.x2 - sym.x1;
      const sdy = sym.y2 - sym.y1;
      const symAngle = Math.atan2(sdy, sdx) * 180 / Math.PI;

      // Allow ±20° tolerance on the angle (and the flipped version)
      const diff = Math.abs(((angle - symAngle) % 180 + 180) % 180);
      const angMatch = diff < 20 || diff > 160;

      // Also check the drawn line passes through the centre region (within 40px)
      const cx = (drawn.x1 + drawn.x2) / 2;
      const cy = (drawn.y1 + drawn.y2) / 2;
      const distFromCenter = Math.sqrt((cx - 100) ** 2 + (cy - 100) ** 2);
      const centreMatch = distFromCenter < 55;

      if (angMatch && centreMatch) {
        const newFound = [...found, i];
        setFound(newFound);
        onCorrect && onCorrect();

        if (newFound.length >= shape.lines.length) {
          // All lines found for this shape!
          setRobotPose('win');
          setMsg(`🎉 All ${shape.totalLines} line(s) found for the ${shape.name}!`);
          spawnConfetti();
          setShowAllLines(true);

          setTimeout(() => {
            setConfetti([]);
            if (shapeIdx < SHAPES.length - 1) {
              setShapeIdx(s => s + 1);
            } else {
              setStars(3);
              setPhase('complete');
              setTimeout(() => onComplete && onComplete(), 2000);
            }
          }, 2200);
        } else {
          setRobotPose('win');
          setMsg(`✅ Found ${newFound.length} of ${shape.totalLines} lines! Keep looking!`);
          setTimeout(() => setRobotPose('idle'), 1200);
        }
        return;
      }
    }

    // No match
    setRobotPose('lose');
    setMsg(`Not quite — that line does not divide the ${shape.name} into two matching halves. Try again!`);
    onWrong && onWrong();
    setTimeout(() => {
      setRobotPose('idle');
      setMsg(`Find all ${shape.totalLines} line(s) of symmetry in the ${shape.name}!`);
      setMirrorPos(null);
    }, 1800);
  };

  const spawnConfetti = () => {
    setConfetti(Array.from({ length: 16 }, (_, i) => ({
      x: 30 + Math.random() * 240,
      y: 20 + Math.random() * 180,
      color: ['#ffd54f','#a78bfa','#4caf50','#f06292','#38bdf8'][i % 5],
      id: i,
    })));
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
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: '1rem', fontWeight: 800, color: '#a78bfa' }}>
            🪞 Mirror Magic — Shape {shapeIdx + 1} / {SHAPES.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600, marginTop: 4 }}>{msg}</div>
        </div>
      </div>

      {/* Shape info strip */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', width: '100%' }}>
        <div style={{ background: 'rgba(167,139,250,0.2)', border: '1px solid #a78bfa', padding: '8px 20px', borderRadius: 999, fontWeight: 800, fontFamily: "'Fredoka',sans-serif", color: 'white', fontSize: '1rem' }}>
          🎯 {shape.name} — {shape.totalLines} line{shape.totalLines > 1 ? 's' : ''} of symmetry
        </div>
        <div style={{ fontSize: '0.82rem', color: '#ffd54f', fontWeight: 700, background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.4)', borderRadius: 12, padding: '8px 14px' }}>
          Found: {found.length} / {shape.lines.length}
        </div>
      </div>

      {/* Hint */}
      <div style={{
        background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.5)',
        borderRadius: 12, padding: '10px 18px', width: '100%',
        fontSize: '0.9rem', color: '#ffd54f', fontWeight: 700, textAlign: 'center'
      }}>
        💡 {shape.hint}
      </div>

      {/* SVG canvas */}
      <div style={{
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 0 20px rgba(167,139,250,0.3)',
        cursor: phase === 'play' ? 'crosshair' : 'default',
        border: '2px solid rgba(167,139,250,0.4)',
        touchAction: 'none',
      }}>
        <svg
          ref={svgRef}
          width={300}
          height={300}
          viewBox="0 0 200 200"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          style={{ display: 'block', maxWidth: '100%', touchAction: 'none' }}
        >
          <defs>
            <filter id="mm-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="mm-symglow">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Background */}
          <rect width={200} height={200} fill="#0f172a" />
          {/* Grid dots */}
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <circle key={`d${r}${c}`} cx={10 + c * 20} cy={10 + r * 20} r={1} fill="rgba(167,139,250,0.15)" />
            ))
          )}

          {/* Shape */}
          <path
            d={shape.path}
            fill="rgba(167,139,250,0.25)"
            stroke="#a78bfa"
            strokeWidth="2.5"
            filter="url(#mm-glow)"
          />

          {/* Already-found symmetry lines */}
          {found.map(idx => {
            const line = shape.lines[idx];
            return (
              <line
                key={`found-${idx}`}
                x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}
                stroke="#ffd54f"
                strokeWidth="3"
                strokeDasharray="8 4"
                filter="url(#mm-symglow)"
                style={{ animation: 'mm-glow 1.5s ease-in-out infinite' }}
              />
            );
          })}

          {/* Show all lines on completion */}
          {showAllLines && shape.lines.map((line, idx) => (
            !found.includes(idx) && (
              <line
                key={`all-${idx}`}
                x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}
                stroke="#4ade80"
                strokeWidth="3"
                strokeDasharray="8 4"
                opacity="0.7"
              />
            )
          ))}

          {/* Live dragging mirror line */}
          {mirrorPos && (
            <line
              x1={mirrorPos.x1} y1={mirrorPos.y1}
              x2={mirrorPos.x2} y2={mirrorPos.y2}
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2.5"
              strokeDasharray="10 5"
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Confetti */}
        {confetti.map(p => <Confetti key={p.id} x={p.x} y={p.y} color={p.color} />)}
      </div>

      {/* Instruction */}
      <div style={{
        background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: 12, padding: '12px 20px', fontSize: '0.95rem', color: 'rgba(255,255,255,0.85)',
        textAlign: 'center', fontWeight: 700, maxWidth: 500,
      }}>
        🖱️ <strong>Click and drag</strong> across the shape to draw a mirror line! Try vertical, horizontal, and diagonal lines.
      </div>

      {/* Stars */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[1,2,3].map(i => (
          <span key={i} style={{ fontSize: '1.6rem', opacity: stars >= i ? 1 : 0.2, transition: 'opacity 0.3s', filter: stars >= i ? 'drop-shadow(0 0 8px #a78bfa)' : 'none' }}>⭐</span>
        ))}
      </div>
    </div>
  );
}
