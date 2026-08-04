// Station2_ButterflyWingPainter.jsx — Butterfly Wing Painter
// Learning objective: Understanding a line of symmetry as a mirror — building symmetric patterns in real time, then identifying broken symmetry.

import { useState, useEffect, useRef } from 'react';

/* ─── keyframes ─── */
const SID = 'butterfly-painter-styles';
if (typeof document !== 'undefined' && !document.getElementById(SID)) {
  const s = document.createElement('style');
  s.id = SID;
  s.textContent = `
    @keyframes bp-breathe { 0%,100%{transform:scaleY(1)} 50%{transform:scaleY(0.96) scaleX(1.02)} }
    @keyframes bp-flap { 0%,100%{transform:scaleX(1)} 50%{transform:scaleX(0.2)} }
    @keyframes bp-fly { 0%{transform:translateY(0) scale(1)} 20%{transform:translateY(-50px) scale(1.1)} 50%{transform:translateY(-80px) rotate(15deg) scale(1.2)} 80%{transform:translateY(-40px) rotate(-10deg) scale(1.1)} 100%{transform:translateY(0) scale(1) rotate(0)} }
    @keyframes bp-shimmer { 0%{opacity:0.3; stroke-dashoffset: 40} 100%{opacity:0.9; stroke-dashoffset: 0} }
    @keyframes bp-stamp { 0%{transform:scale(2) rotate(-15deg);opacity:0} 100%{transform:scale(1) rotate(0);opacity:1} }
    @keyframes bp-ripple { 0%{r:0; opacity:0.8} 100%{r:40; opacity:0} }
    @keyframes bp-flash-gold { 0%,100%{filter:drop-shadow(0 0 0px gold)} 50%{filter:drop-shadow(0 0 12px gold)} }
    @keyframes bp-wiggle { 0%,100%{transform:rotate(0deg)} 25%{transform:rotate(-5deg)} 75%{transform:rotate(5deg)} }
    @keyframes bp-float-leaf { 0%{transform:translateY(0) rotate(0)} 50%{transform:translateY(15px) rotate(10deg)} 100%{transform:translateY(0) rotate(0)} }
  `;
  document.head.appendChild(s);
}

function MascotRobot({ pose = 'idle' }) {
  const anims = {
    idle:  'bp-float-leaf 2.5s ease-in-out infinite',
    think: 'bp-breathe 1s ease-in-out infinite',
    win:   'bp-flap 0.6s cubic-bezier(0.34,1.56,0.64,1) 3',
    lose:  'bp-wiggle 0.5s ease-in-out 2',
  };
  return (
    <div style={{ animation: anims[pose] || anims.idle, display: 'inline-block', fontSize: 0, transformOrigin: 'bottom' }}>
      <svg width="72" height="72" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="50" rx="10" fill="#1e293b" stroke="#ec4899" strokeWidth="4" />
        <rect x="35" y="45" width="30" height="15" rx="5" fill="#0f172a" />
        {pose === 'win' ? (<>
          <path d="M40 50 Q45 45 50 50" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path d="M50 50 Q55 45 60 50" fill="none" stroke="#4ade80" strokeWidth="3" />
        </>) : pose === 'lose' ? (<>
          <circle cx="42" cy="52" r="3" fill="#f87171" />
          <circle cx="58" cy="52" r="3" fill="#f87171" />
          <line x1="45" y1="58" x2="55" y2="58" stroke="#f87171" strokeWidth="2" />
        </>) : (<>
          <circle cx="42" cy="52" r="3" fill="#ec4899" />
          <circle cx="58" cy="52" r="3" fill="#ec4899" />
          <line x1="45" y1="56" x2="55" y2="56" stroke="#ec4899" strokeWidth="2" />
        </>)}
        <circle cx="50" cy="15" r="5" fill={pose === 'win' ? '#ffd54f' : '#ec4899'} />
        <line x1="50" y1="20" x2="50" y2="30" stroke="#ec4899" strokeWidth="3" />
      </svg>
    </div>
  );
}

/* ─── Butterfly SVG Base ─── */
const BUTTERFLY_PATH_L = "M200 150 C150 50 50 50 50 150 C50 200 120 220 200 250 C120 280 80 320 80 380 C80 430 160 450 200 350 Z";
const BUTTERFLY_PATH_R = "M200 150 C250 50 350 50 350 150 C350 200 280 220 200 250 C280 280 320 320 320 380 C320 430 240 450 200 350 Z";
const CENTER_X = 200;

/* ─── STAMPS ─── */
const STAMP_TYPES = [
  { id: 'dot', icon: '🔴', render: (c) => <circle cx="0" cy="0" r="15" fill={c} /> },
  { id: 'star', icon: '⭐', render: (c) => <polygon points="0,-18 5,-5 18,-5 8,4 12,18 0,10 -12,18 -8,4 -18,-5 -5,-5" fill={c} /> },
  { id: 'heart', icon: '❤️', render: (c) => <path d="M0 6 C-15 -10 -20 10 0 22 C20 10 15 -10 0 6Z" fill={c} transform="translate(0,-12)" /> },
  { id: 'stripe', icon: '➖', render: (c) => <rect x="-15" y="-5" width="30" height="10" rx="4" fill={c} /> },
];

const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

const ROUNDS = [
  { mode: 'build', requiredStamps: 6, lineType: 'vertical' },
  { mode: 'spot', targetStamps: 4, mistakes: 1, lineType: 'vertical' },
  { mode: 'spot', targetStamps: 6, mistakes: 2, lineType: 'vertical' },
  { mode: 'spot', targetStamps: 5, mistakes: 2, lineType: 'diagonal' },
];

export default function Station2_ButterflyWingPainter({ onComplete, onCorrect, onWrong }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [stamps, setStamps] = useState([]); // {id, type, color, x, y, isRight, isMistake, fixed}
  const [activeTool, setActiveTool] = useState(STAMP_TYPES[0].id);
  const [activeColor, setActiveColor] = useState(COLORS[0]);
  const [robotPose, setRobotPose] = useState('idle');
  const [msg, setMsg] = useState('');
  const [phase, setPhase] = useState('play'); // play, fly, complete
  const [ripples, setRipples] = useState([]);
  const [stars, setStars] = useState(0);
  const svgRef = useRef(null);

  // Timeout and completion guard refs
  const timer1Ref = useRef(null);
  const timer2Ref = useRef(null);
  const completedRef = useRef(false);

  // Clean up all timers when component unmounts
  useEffect(() => {
    return () => {
      clearTimeout(timer1Ref.current);
      clearTimeout(timer2Ref.current);
    };
  }, []);

  const round = ROUNDS[roundIdx];

  useEffect(() => {
    setRobotPose('idle');
    setPhase('play');
    setRipples([]);

    if (!round) return;

    if (round.mode === 'build') {
      setStamps([]);
      setMsg('Paint on the left wing! Watch the mirror magic happen.');
    } else {
      generateSpotLevel(round);
      setMsg("This butterfly's symmetry is broken! Tap the stamps that don't match.");
    }
  }, [roundIdx]);

  const generateSpotLevel = (r) => {
    let newStamps = [];
    const usedPos = [];
    for (let i = 0; i < r.targetStamps; i++) {
      let x = 70 + Math.random() * 110;
      let y = 100 + Math.random() * 250;
      // keep in rough wing shape
      if (y > 220 && x < 100) x += 40;
      
      const type = STAMP_TYPES[Math.floor(Math.random() * STAMP_TYPES.length)].id;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      
      const lStamp = { id: `l_${i}`, type, color, x, y, isRight: false };
      const rStamp = { id: `r_${i}`, type, color, x: 400 - x, y, isRight: true, isMistake: false };
      newStamps.push(lStamp, rStamp);
    }

    // inject mistakes on the right wing
    let mistakesAdded = 0;
    while (mistakesAdded < r.mistakes) {
      const idx = Math.floor(Math.random() * r.targetStamps) * 2 + 1; // right wing indices
      if (!newStamps[idx].isMistake) {
        newStamps[idx].isMistake = true;
        const errType = Math.random();
        if (errType < 0.33) {
          // wrong color
          const diffColor = COLORS.find(c => c !== newStamps[idx].color) || COLORS[0];
          newStamps[idx].color = diffColor;
        } else if (errType < 0.66) {
          // wrong type
          const diffType = STAMP_TYPES.find(t => t.id !== newStamps[idx].type).id || STAMP_TYPES[0].id;
          newStamps[idx].type = diffType;
        } else {
          // shifted pos
          newStamps[idx].x += 25;
          newStamps[idx].y -= 25;
        }
        mistakesAdded++;
      }
    }
    setStamps(newStamps);
  };

  const handleSvgClick = (e) => {
    if (phase !== 'play') return;
    if (round?.mode !== 'build') return;

    const svg = svgRef.current;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());

    const { x, y } = svgP;

    // only allow paint on LEFT wing area
    if (x < 50 || x >= CENTER_X || y < 50 || y > 450) return;

    const newId = Date.now();
    const lStamp = { id: `l_${newId}`, type: activeTool, color: activeColor, x, y, isRight: false };
    
    // add left
    setStamps(prev => [...prev, lStamp]);

    // ripple on mirror line
    setRipples(prev => [...prev, { id: newId, y }]);

    // add right with delay
    setTimeout(() => {
      const rStamp = { id: `r_${newId}`, type: activeTool, color: activeColor, x: 400 - x, y, isRight: true };
      setStamps(prev => [...prev, rStamp]);
      
      // check build completion
      setStamps(latest => {
        const leftCount = latest.filter(s => !s.isRight).length;
        if (round && leftCount >= round.requiredStamps && phase === 'play') {
          handleRoundComplete();
        }
        return latest;
      });
    }, 200);
  };

  const handleMistakeTap = (e, stamp) => {
    e.stopPropagation();
    if (phase !== 'play' || round?.mode !== 'spot') return;

    if (stamp.isMistake && !stamp.fixed) {
      // correct tap! Fix it
      setStamps(prev => prev.map(s => {
        if (s.id === stamp.id) {
          // find the matching left stamp and copy properties
          const matchLeft = prev.find(l => l.id.replace('l_', '') === s.id.replace('r_', ''));
          return { ...s, type: matchLeft.type, color: matchLeft.color, x: 400 - matchLeft.x, y: matchLeft.y, fixed: true };
        }
        return s;
      }));
      setRobotPose('win');
      setMsg("Great catch! It's mirrored perfectly now.");
      setTimeout(() => setRobotPose('idle'), 1500);

      // check if all mistakes fixed
      setStamps(latest => {
        const remaining = latest.filter(s => s.isMistake && !s.fixed).length;
        if (remaining === 0) {
          handleRoundComplete();
        }
        return latest;
      });
    } else if (stamp.isRight && !stamp.isMistake) {
      setRobotPose('lose');
      setMsg("That one already matches the other side!");
      setTimeout(() => setRobotPose('idle'), 1500);
    }
  };

  const handleRoundComplete = () => {
    if (completedRef.current || phase === 'fly' || phase === 'complete') return;
    setPhase('fly');
    setRobotPose('win');
    setMsg("Beautiful symmetry! Watch it fly!");
    onCorrect && onCorrect();
    
    clearTimeout(timer1Ref.current);
    timer1Ref.current = setTimeout(() => {
      setPhase('play');
      if (roundIdx < ROUNDS.length - 1) {
        setRoundIdx(r => r + 1);
      } else {
        setStars(3);
        setPhase('complete');
        clearTimeout(timer2Ref.current);
        timer2Ref.current = setTimeout(() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete && onComplete();
          }
        }, 2000);
      }
    }, 4500); // Wait for fly animation
  };

  const isDiagonal = round?.lineType === 'diagonal';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, userSelect: 'none' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
        <MascotRobot pose={robotPose} />
        <div style={{
          flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16, padding: '12px 16px',
        }}>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: '1rem', fontWeight: 800, color: '#ec4899' }}>
            🦋 Butterfly Painter — Round {roundIdx + 1} / {ROUNDS.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600, marginTop: 4 }}>{msg}</div>
        </div>
      </div>

      {/* Toolbar (Build Mode only) */}
      {round?.mode === 'build' && (
        <div style={{ display: 'flex', gap: 16, background: 'rgba(0,0,0,0.2)', padding: '10px 20px', borderRadius: 999 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {STAMP_TYPES.map(t => (
              <button key={t.id} onClick={() => setActiveTool(t.id)} style={{
                background: activeTool === t.id ? 'rgba(236,72,153,0.3)' : 'rgba(255,255,255,0.1)',
                border: activeTool === t.id ? '2px solid #ec4899' : '2px solid transparent',
                borderRadius: '50%', width: 44, height: 44, fontSize: '1.2rem',
                cursor: 'pointer', transition: 'all 0.2s',
              }}>
                {t.icon}
              </button>
            ))}
          </div>
          <div style={{ width: 2, background: 'rgba(255,255,255,0.1)' }} />
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setActiveColor(c)} style={{
                background: c,
                border: activeColor === c ? '3px solid white' : '3px solid transparent',
                borderRadius: '50%', width: 32, height: 32,
                cursor: 'pointer', transition: 'all 0.2s', marginTop: 6,
              }} />
            ))}
          </div>
        </div>
      )}

      {/* Progress (Build Mode) */}
      {round?.mode === 'build' && round?.requiredStamps && (
        <div style={{ width: 300, height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 999 }}>
          <div style={{ width: `${Math.min(100, (stamps.filter(s => !s.isRight).length / round.requiredStamps) * 100)}%`, height: '100%', background: '#ec4899', borderRadius: 999, transition: 'width 0.3s' }} />
        </div>
      )}

      {/* Canvas */}
      <div style={{
        position: 'relative', width: 400, height: 500,
        background: 'linear-gradient(to bottom, #1e293b, #0f172a)',
        borderRadius: 24, border: '2px solid rgba(236,72,153,0.3)',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}>
        {/* Parallax Garden Background elements */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(circle at 50% 100%, #10b981 0%, transparent 60%)' }} />
        
        <svg
          ref={svgRef}
          width="400" height="500" viewBox="0 0 400 500"
          onClick={handleSvgClick}
          style={{ 
            cursor: round?.mode === 'build' ? 'crosshair' : 'default',
            animation: phase === 'fly' ? 'bp-fly 4.5s ease-in-out' : 'bp-breathe 4s ease-in-out infinite',
            transformOrigin: '50% 50%',
          }}
        >
          <defs>
            <filter id="bp-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Butterfly Body Wrapper for diagonal rotation */}
          <g transform={isDiagonal ? "rotate(45 200 250)" : "rotate(0)"} style={{ transition: 'transform 1s ease-in-out' }}>
            
            {/* Left Wing */}
            <path d={BUTTERFLY_PATH_L} fill="#334155" stroke="#ec4899" strokeWidth="4" />
            {/* Right Wing */}
            <path d={BUTTERFLY_PATH_R} fill="#334155" stroke="#ec4899" strokeWidth="4" />
            {/* Body */}
            <rect x="194" y="120" width="12" height="180" rx="6" fill="#1e293b" stroke="#ec4899" strokeWidth="2" />
            {/* Antennae */}
            <path d="M196 120 Q 180 80 170 90" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
            <path d="M204 120 Q 220 80 230 90" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />

            {/* Mirror Line */}
            <line 
              x1="200" y1="20" x2="200" y2="480" 
              stroke="#60a5fa" strokeWidth="4" strokeDasharray="10 10" 
              opacity="0.8"
              style={{ animation: 'bp-shimmer 1.5s linear infinite' }}
              filter="url(#bp-glow)"
            />

            {/* Ripples on mirror line */}
            {ripples.map(r => (
              <circle key={`rip_${r.id}`} cx="200" cy={r.y} r="0" fill="none" stroke="#60a5fa" strokeWidth="3" style={{ animation: 'bp-ripple 0.8s ease-out forwards' }} />
            ))}

            {/* Stamps */}
            {stamps.map(s => {
              const ToolRender = STAMP_TYPES.find(t => t.id === s.type).render;
              const isFixed = s.fixed;
              return (
                <g 
                  key={s.id} 
                  transform={`translate(${s.x}, ${s.y})`}
                  style={{ 
                    animation: isFixed ? 'bp-flash-gold 0.8s ease' : 'bp-stamp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
                    cursor: (round.mode === 'spot' && s.isRight) ? 'pointer' : 'default'
                  }}
                  onClick={(e) => handleMistakeTap(e, s)}
                >
                  {ToolRender(s.color)}
                  {/* Highlight bounding box for mistaken stamps to make them clickable */}
                  {round.mode === 'spot' && s.isRight && (
                    <circle cx="0" cy="0" r="25" fill="transparent" />
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Stars */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[1,2,3].map(i => (
          <span key={i} style={{ fontSize: '1.6rem', opacity: stars >= i ? 1 : 0.2, transition: 'opacity 0.3s', filter: stars >= i ? 'drop-shadow(0 0 8px #ec4899)' : 'none' }}>⭐</span>
        ))}
      </div>
    </div>
  );
}
