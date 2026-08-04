// Station5_FoldAndSnip.jsx — Fold-and-Snip Paper Lab (Rewritten for reliability)
// Learning objective: Physical folding connection to symmetry line, tactile cutting, and misconception checks.

import { useState, useEffect, useRef } from 'react';

/* ─── keyframes ─── */
const SID = 'fold-snip-styles';
if (typeof document !== 'undefined' && !document.getElementById(SID)) {
  const s = document.createElement('style');
  s.id = SID;
  s.textContent = `
    @keyframes fs-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
    @keyframes fs-bounce   { 0%{transform:scale(1)} 40%{transform:scale(1.28)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
    @keyframes fs-pulse    { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes fs-jiggle   { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
    @keyframes fs-confetti { 0%{transform:translateY(0) rotate(0) scale(1);opacity:1} 100%{transform:translateY(-120px) rotate(540deg) scale(0.2);opacity:0} }
    @keyframes fs-glow-line{ 0%,100%{filter:drop-shadow(0 0 6px #8b5cf6) drop-shadow(0 0 2px #fff)} 50%{filter:drop-shadow(0 0 20px #8b5cf6) drop-shadow(0 0 6px #c4b5fd)} }
    @keyframes fs-snip     { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-15deg) scale(1.1)} }
    @keyframes fs-reveal   { from{opacity:0;transform:scaleX(0)} to{opacity:1;transform:scaleX(1)} }
  `;
  document.head.appendChild(s);
}

function MascotRobot({ pose = 'idle' }) {
  const anims = {
    idle:  'fs-float 2.5s ease-in-out infinite',
    think: 'fs-pulse 1s ease-in-out infinite',
    win:   'fs-bounce 0.6s cubic-bezier(0.34,1.56,0.64,1) 3',
    lose:  'fs-jiggle 0.5s ease-in-out 2',
  };
  return (
    <div style={{ animation: anims[pose] || anims.idle, display: 'inline-block', fontSize: 0 }}>
      <svg width="72" height="72" viewBox="0 0 100 100">
        <rect x="25" y="30" width="50" height="50" rx="10" fill="#1e293b" stroke="#8b5cf6" strokeWidth="4" />
        <rect x="35" y="45" width="30" height="15" rx="5" fill="#0f172a" />
        {pose === 'win' ? (<>
          <path d="M40 50 Q45 45 50 50" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path d="M50 50 Q55 45 60 50" fill="none" stroke="#4ade80" strokeWidth="3" />
        </>) : pose === 'lose' ? (<>
          <circle cx="42" cy="52" r="3" fill="#f87171" />
          <circle cx="58" cy="52" r="3" fill="#f87171" />
          <line x1="45" y1="58" x2="55" y2="58" stroke="#f87171" strokeWidth="2" />
        </>) : (<>
          <circle cx="42" cy="52" r="3" fill="#8b5cf6" />
          <circle cx="58" cy="52" r="3" fill="#8b5cf6" />
          <line x1="45" y1="56" x2="55" y2="56" stroke="#8b5cf6" strokeWidth="2" />
        </>)}
        <circle cx="50" cy="15" r="5" fill={pose === 'win' ? '#ffd54f' : '#8b5cf6'} />
        <line x1="50" y1="20" x2="50" y2="30" stroke="#8b5cf6" strokeWidth="3" />
      </svg>
    </div>
  );
}

function Confetti({ x, y, color }) {
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      width: 10, height: 10,
      background: color,
      animation: 'fs-confetti 1.2s ease-out forwards',
      transform: `rotate(${Math.random() * 360}deg)`,
      pointerEvents: 'none', zIndex: 30,
    }} />
  );
}

/* ─── Config ─── */
const COLORS = [
  { id: 'red', val: '#ef4444' },
  { id: 'blue', val: '#3b82f6' },
  { id: 'green', val: '#10b981' },
  { id: 'yellow', val: '#f59e0b' },
];

// ROUNDS: each has a foldCenter (SVG x) and isLopsided flag
const ROUNDS = [
  { id: 1, type: 'guided',   desc: 'Round 1: Pick a color, fold the paper in half, then auto-cut a heart shape!',         foldCenter: 150, isLopsided: false },
  { id: 2, type: 'freehand', desc: 'Round 2: Fold in half again and cut a different shape — see the mirror!',             foldCenter: 150, isLopsided: false },
  { id: 3, type: 'lopsided', desc: 'Round 3: This time fold OFF-CENTER on purpose. What shape will you get?',             foldCenter: 200, isLopsided: true  },
  { id: 4, type: 'retry',    desc: 'Round 4: Fold exactly in the middle again to make a true line of symmetry!',          foldCenter: 150, isLopsided: false },
];

// Pre-computed cut paths per round (as arrays of {x,y} points)
function generateCutPoints(roundType, foldCenter) {
  const pts = [];
  if (roundType === 'guided') {
    // Heart-like shape: two quadratic bezier arcs from top to bottom of fold
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = (1-t)*(1-t)*foldCenter + 2*(1-t)*t*(foldCenter - 50) + t*t*(foldCenter - 50);
      const y = (1-t)*(1-t)*50 + 2*(1-t)*t*50 + t*t*110;
      pts.push({ x: Math.max(0, x), y });
    }
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const x = (1-t)*(1-t)*(foldCenter - 50) + 2*(1-t)*t*(foldCenter - 50) + t*t*foldCenter;
      const y = (1-t)*(1-t)*110 + 2*(1-t)*t*200 + t*t*260;
      pts.push({ x: Math.max(0, x), y: Math.min(300, y) });
    }
  } else if (roundType === 'freehand') {
    // Rounded triangle
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const angle = (-Math.PI / 2) + (i / steps) * Math.PI;
      const rx = 70, ry = 90;
      pts.push({ x: Math.max(0, foldCenter - rx * Math.cos(angle)), y: 150 + ry * Math.sin(angle) });
    }
  } else {
    // Wavy shape for lopsided / retry
    const steps = 28;
    const radius = 55;
    for (let i = 0; i <= steps; i++) {
      const theta = -Math.PI / 2 + (i / steps) * Math.PI;
      const wave = Math.sin(theta * 3) * 12;
      pts.push({
        x: Math.max(0, foldCenter - radius * Math.cos(theta) + wave),
        y: 150 + radius * Math.sin(theta),
      });
    }
  }
  return pts;
}

// subPhase: 'choose' | 'folding' | 'folded' | 'cutting' | 'cut' | 'unfolding' | 'unfolded'
export default function Station5_FoldAndSnip({ onComplete, onCorrect, onWrong }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [subPhase, setSubPhase] = useState('choose');
  const [paperColor, setPaperColor] = useState('#ef4444');
  const [robotPose, setRobotPose] = useState('idle');
  const [msg, setMsg] = useState('');
  const [stars, setStars] = useState(0);
  const [foldProgress, setFoldProgress] = useState(0); // 0 = flat, 1 = fully folded
  const [cutPoints, setCutPoints] = useState([]);
  const [cutProgress, setCutProgress] = useState(0);  // 0..1 how many points revealed
  const [unfoldProgress, setUnfoldProgress] = useState(0); // 0..1
  const [confetti, setConfetti] = useState([]);
  const intervalRef = useRef(null);
  const doneRef = useRef(false);

  const round = ROUNDS[roundIdx];

  // Derived geometry — always computed, never null/NaN
  const PAPER_W = 300;
  const PAPER_H = 300;
  const foldCenter = round.foldCenter; // e.g. 150 or 200
  // Rightward width of flap
  const flapW = PAPER_W - foldCenter;
  // How far the right flap has folded over (pixels from foldCenter going left)
  const flapOffset = foldProgress * flapW; // 0 = flat, flapW = fully folded
  // The folded paper's visible left x when fully folded
  const foldedLeftX = foldCenter - flapW;

  useEffect(() => {
    doneRef.current = false;
    setSubPhase('choose');
    setMsg(round.desc);
    setRobotPose('idle');
    setFoldProgress(0);
    setCutPoints([]);
    setCutProgress(0);
    setUnfoldProgress(0);
    setConfetti([]);
    return () => clearInterval(intervalRef.current);
  }, [roundIdx]);

  /* ── Step 1: Pick colour ── */
  const handleColorPick = (color) => {
    setPaperColor(color);
    setSubPhase('folding');
    setMsg(round.isLopsided
      ? 'Watch the paper fold OFF-CENTER! It will fold at 2/3 from the left.'
      : 'Watch the paper fold exactly in half!');
    setRobotPose('think');
    animateFold();
  };

  const animateFold = () => {
    clearInterval(intervalRef.current);
    let prog = 0;
    intervalRef.current = setInterval(() => {
      prog = Math.min(1, prog + 0.04);
      setFoldProgress(prog);
      if (prog >= 1) {
        clearInterval(intervalRef.current);
        setSubPhase('folded');
        setMsg('Paper folded! Now click "✂️ Cut Shape" to snip it.');
        setRobotPose('idle');
      }
    }, 30);
  };

  /* ── Step 2: Cut ── */
  const handleCut = () => {
    if (subPhase !== 'folded') return;
    const allPts = generateCutPoints(round.type, foldCenter);
    setCutPoints(allPts);
    setCutProgress(0);
    setSubPhase('cutting');
    setMsg('Snip snip snip! ✂️');
    setRobotPose('think');
    clearInterval(intervalRef.current);
    let idx = 0;
    intervalRef.current = setInterval(() => {
      idx++;
      const prog = Math.min(1, idx / allPts.length);
      setCutProgress(prog);
      if (prog >= 1) {
        clearInterval(intervalRef.current);
        setSubPhase('cut');
        setMsg('Cutting complete! Click "✨ Unfold Paper" to see the result!');
        setRobotPose('win');
      }
    }, 40);
  };

  /* ── Step 3: Unfold ── */
  const handleUnfold = () => {
    if (subPhase !== 'cut') return;
    setSubPhase('unfolding');
    setMsg('Unfolding...');
    clearInterval(intervalRef.current);
    let prog = 0;
    intervalRef.current = setInterval(() => {
      prog = Math.min(1, prog + 0.04);
      setUnfoldProgress(prog);
      if (prog >= 1) {
        clearInterval(intervalRef.current);
        setSubPhase('unfolded');
        evaluateResult();
      }
    }, 30);
  };

  const evaluateResult = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const currentRoundIdx = roundIdx; // capture at call time

    if (round.isLopsided) {
      setRobotPose('think');
      setMsg('🔍 See that? Because the fold was OFF-CENTER, the shape is asymmetric (lopsided)! The fold line is NOT a line of symmetry.');
      onWrong && onWrong();
      setTimeout(() => {
        if (currentRoundIdx < ROUNDS.length - 1) {
          setRoundIdx(currentRoundIdx + 1);
        }
      }, 5000);
    } else {
      setRobotPose('win');
      setMsg('🎉 Perfect! A perfectly mirrored shape! The fold line IS the line of symmetry!');
      onCorrect && onCorrect();
      triggerConfetti();
      setTimeout(() => {
        if (currentRoundIdx < ROUNDS.length - 1) {
          setRoundIdx(currentRoundIdx + 1);
        } else {
          setStars(3);
          setTimeout(() => onComplete && onComplete(), 2000);
        }
      }, 4000);
    }
  };

  const triggerConfetti = () => {
    setConfetti(Array.from({ length: 20 }, (_, i) => ({
      x: 20 + Math.random() * 260,
      y: 20 + Math.random() * 260,
      color: [paperColor, '#ffd54f', '#ffffff'][i % 3],
      id: i,
    })));
  };

  /* ─── Render SVG Contents ─── */
  const visibleCutPts = cutPoints.slice(0, Math.round(cutProgress * cutPoints.length));

  // Build the cut-out polygon path for the LEFT half:
  // Closes from foldCenter top → along cut points → back to foldCenter bottom
  const buildCutMaskPath = (cx) => {
    if (cutPoints.length < 2) return '';
    const pts = cutPoints;
    return (
      `M ${cx} ${pts[0].y} ` +
      pts.map(p => `L ${p.x} ${p.y}`).join(' ') +
      ` L ${cx} ${pts[pts.length - 1].y} Z`
    );
  };

  // Mirror of the cut path for the RIGHT half:
  // Reflects each cut-point x across foldCenter: mirroredX = 2*foldCenter - p.x
  const buildMirrorCutMaskPath = (cx) => {
    if (cutPoints.length < 2) return '';
    const pts = cutPoints;
    return (
      `M ${cx} ${pts[0].y} ` +
      pts.map(p => `L ${2 * cx - p.x} ${p.y}`).join(' ') +
      ` L ${cx} ${pts[pts.length - 1].y} Z`
    );
  };

  const isUnfoldPhase = subPhase === 'unfolding' || subPhase === 'unfolded';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, userSelect: 'none' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
        <MascotRobot pose={robotPose} />
        <div style={{
          flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16, padding: '12px 16px',
        }}>
          <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: '1rem', fontWeight: 800, color: '#8b5cf6' }}>
            ✂️ Fold-and-Snip Lab — Round {roundIdx + 1} / {ROUNDS.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600, marginTop: 4 }}>{msg}</div>
        </div>
      </div>

      {/* Color Picker */}
      {subPhase === 'choose' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 700 }}>Pick a paper color to start:</div>
          <div style={{ display: 'flex', gap: 12, padding: 12, background: 'rgba(0,0,0,0.2)', borderRadius: 999 }}>
            {COLORS.map(c => (
              <button key={c.id} onClick={() => handleColorPick(c.val)} style={{
                width: 52, height: 52, borderRadius: '50%', background: c.val,
                border: '3px solid rgba(255,255,255,0.3)', cursor: 'pointer',
                transition: 'transform 0.15s, box-shadow 0.15s',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.15)'; e.currentTarget.style.boxShadow = `0 6px 20px ${c.val}88`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)'; }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Canvas */}
      <div style={{
        position: 'relative', width: 340, height: 340,
        background: '#8c705f',
        borderRadius: 16, border: '4px solid #6b5243',
        overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.5) inset',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(0,0,0,0.3) 20px, rgba(0,0,0,0.3) 22px)' }} />

        <svg width="340" height="340" viewBox="-20 -20 340 340" style={{ display: 'block' }}>
          <defs>
            {/* Clip the left half */}
            <clipPath id="leftHalfClip">
              <rect x="0" y="0" width={foldCenter} height={PAPER_H} />
            </clipPath>
            {/* Clip the right half */}
            <clipPath id="rightHalfClip">
              <rect x={foldCenter} y="0" width={flapW} height={PAPER_H} />
            </clipPath>
            {/* Cut-out mask for left half */}
            <mask id="cutMaskLeft">
              <rect x="0" y="0" width={foldCenter} height={PAPER_H} fill="white" />
              {cutPoints.length > 1 && (
                <path d={buildCutMaskPath(foldCenter)} fill="black" />
              )}
            </mask>
          </defs>

          {/* ── PRE-FOLD: flat paper ── */}
          {(subPhase === 'choose') && (
            <rect x="0" y="0" width={PAPER_W} height={PAPER_H} rx="4" fill={paperColor} />
          )}

          {/* ── FOLDING / FOLDED / CUTTING / CUT: paper + flap ── */}
          {(subPhase === 'folding' || subPhase === 'folded' || subPhase === 'cutting' || subPhase === 'cut') && (() => {
            // Left static half
            // Right flap folds over the left: scaleX from 1 → -1 around foldCenter
            const scale = 1 - 2 * foldProgress; // 1 (flat) → -1 (fully folded)
            return (
              <>
                {/* Left half (static) */}
                <rect x="0" y="0" width={foldCenter} height={PAPER_H} rx="4" fill={paperColor} />

                {/* Right flap that folds over */}
                <g transform={`translate(${foldCenter},0) scale(${scale},1) translate(${-foldCenter},0)`}>
                  <rect x={foldCenter} y="0" width={flapW} height={PAPER_H} rx="4"
                    fill={paperColor} style={{ filter: foldProgress > 0.5 ? 'brightness(1.2)' : 'brightness(0.85)' }} />
                </g>

                {/* Cut guide path */}
                {(subPhase === 'folded' || subPhase === 'cutting' || subPhase === 'cut') && foldProgress >= 1 && (
                  <g clipPath="url(#leftHalfClip)">
                    {/* Dashed guide */}
                    {subPhase === 'folded' && round.type === 'guided' && (
                      <path
                        d={`M ${foldCenter} ${cutPoints.length > 0 ? cutPoints[0].y : 60} ` +
                           generateCutPoints('guided', foldCenter).map(p => `L ${p.x} ${p.y}`).join(' ')}
                        fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeDasharray="6 4"
                      />
                    )}
                    {/* Scissor trail */}
                    {visibleCutPts.length > 1 && (
                      <polyline
                        points={visibleCutPts.map(p => `${p.x},${p.y}`).join(' ')}
                        fill="none" stroke="#fff" strokeWidth="4"
                        strokeLinejoin="round" strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 4px rgba(255,255,255,0.6))' }}
                      />
                    )}
                    {/* Scissors emoji at tip */}
                    {(subPhase === 'folded' || subPhase === 'cutting') && (() => {
                      const tip = visibleCutPts.length > 0
                        ? visibleCutPts[visibleCutPts.length - 1]
                        : { x: foldCenter - 10, y: 60 };
                      return (
                        <g transform={`translate(${tip.x},${tip.y})`}
                          style={{ animation: subPhase === 'cutting' ? 'fs-snip 0.3s infinite alternate' : 'fs-float 2s ease-in-out infinite', pointerEvents: 'none' }}>
                          <text x="-14" y="8" fontSize="28" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' }}>✂️</text>
                        </g>
                      );
                    })()}
                  </g>
                )}
              </>
            );
          })()}

          {/* ── UNFOLDING / UNFOLDED ── */}
          {isUnfoldPhase && (() => {
            // unfoldProgress: 0 = fully folded (right side still scaleX=-1)
            //                  1 = fully unfolded (right side scaleX=+1)
            const scale = -1 + 2 * unfoldProgress; // -1 → +1
            const hasCut = cutPoints.length > 1;
            const isFullyOpen = unfoldProgress >= 0.98;

            return (
              <>
                {/* ── LEFT HALF ──
                    Always static. Has the cut-out punched through it.
                    We render paper colour MINUS the cut polygon. */}
                <g clipPath="url(#leftHalfClip)">
                  {
                    hasCut ? (
                      // Paper with hole = filled rect that has an even-odd cut-out
                      <path
                        fillRule="evenodd"
                        fill={paperColor}
                        d={
                          // Outer rectangle (left half)
                          `M 0 0 L ${foldCenter} 0 L ${foldCenter} ${PAPER_H} L 0 ${PAPER_H} Z ` +
                          // Inner cut-out (subtract)
                          buildCutMaskPath(foldCenter)
                        }
                      />
                    ) : (
                      <rect x="0" y="0" width={foldCenter} height={PAPER_H} rx="4" fill={paperColor} />
                    )
                  }
                </g>

                {/* ── RIGHT HALF unfolding ──
                    Animates from scaleX=-1 (folded over left) to scaleX=+1 (flat right).
                    Mirror cut-out appears on this side. */}
                <g transform={`translate(${foldCenter},0) scale(${scale},1) translate(${-foldCenter},0)`}
                   style={{ transformOrigin: `${foldCenter}px 0px` }}>
                  <g clipPath="url(#rightHalfClip)">
                    {
                      hasCut ? (
                        <path
                          fillRule="evenodd"
                          fill={paperColor}
                          style={{ filter: 'brightness(1.08)' }}
                          d={
                            // Outer rectangle (right half)
                            `M ${foldCenter} 0 L ${PAPER_W} 0 L ${PAPER_W} ${PAPER_H} L ${foldCenter} ${PAPER_H} Z ` +
                            // Inner cut-out: mirror of left-side cut, reflected across foldCenter
                            buildMirrorCutMaskPath(foldCenter)
                          }
                        />
                      ) : (
                        <rect x={foldCenter} y="0" width={flapW} height={PAPER_H} rx="4"
                          fill={paperColor} style={{ filter: 'brightness(1.08)' }} />
                      )
                    }
                  </g>
                </g>

                {/* ── Glowing fold / symmetry line ── */}
                {isFullyOpen && !round.isLopsided && (
                  <line
                    x1={foldCenter} y1="-10" x2={foldCenter} y2={PAPER_H + 10}
                    stroke="#8b5cf6" strokeWidth="4" strokeDasharray="10 5"
                    style={{ animation: 'fs-glow-line 1.5s infinite ease-in-out' }}
                  />
                )}

                {/* ── Asymmetric labels for lopsided round ── */}
                {isFullyOpen && round.isLopsided && (
                  <>
                    <rect x="10" y="120" width={foldCenter - 20} height="30" rx="6" fill="rgba(239,68,68,0.75)" />
                    <text x={foldCenter / 2} y="140" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">LEFT SIDE</text>
                    <rect x={foldCenter + 10} y="120" width={flapW - 20} height="30" rx="6" fill="rgba(239,68,68,0.75)" />
                    <text x={foldCenter + flapW / 2} y="140" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">RIGHT SIDE</text>
                  </>
                )}

                {/* ── "Symmetry!" label on full open ── */}
                {isFullyOpen && !round.isLopsided && (
                  <g style={{ animation: 'fs-reveal 0.4s ease both' }}>
                    <rect x={foldCenter - 70} y={PAPER_H - 42} width="140" height="28" rx="8" fill="rgba(139,92,246,0.85)" />
                    <text x={foldCenter} y={PAPER_H - 22} textAnchor="middle" fill="white" fontSize="13" fontWeight="bold"
                      fontFamily="'Fredoka', sans-serif">✨ Line of Symmetry!</text>
                  </g>
                )}
              </>
            );
          })()}
        </svg>

        {confetti.map(p => <Confetti key={p.id} x={p.x} y={p.y} color={p.color} />)}
      </div>

      {/* Action Buttons */}
      <div style={{ minHeight: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        {subPhase === 'folded' && (
          <button onClick={handleCut} style={btnStyle('#10b981', '#059669', 'rgba(16,185,129,0.4)')}>
            ✂️ Cut Shape
          </button>
        )}
        {subPhase === 'cut' && (
          <button onClick={handleUnfold} style={btnStyle('#8b5cf6', '#6d28d9', 'rgba(139,92,246,0.4)')}>
            ✨ Unfold Paper
          </button>
        )}
      </div>

      {/* Stars */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[1, 2, 3].map(i => (
          <span key={i} style={{ fontSize: '1.6rem', opacity: stars >= i ? 1 : 0.2, transition: 'opacity 0.3s', filter: stars >= i ? 'drop-shadow(0 0 8px #8b5cf6)' : 'none' }}>⭐</span>
        ))}
      </div>
    </div>
  );
}

function btnStyle(from, to, shadow) {
  return {
    padding: '13px 36px', borderRadius: 999,
    background: `linear-gradient(135deg, ${from}, ${to})`,
    color: '#fff', fontFamily: "'Fredoka',sans-serif", fontWeight: 900, fontSize: '1.15rem',
    border: 'none', cursor: 'pointer', boxShadow: `0 4px 18px ${shadow}`,
    transition: 'transform 0.15s, box-shadow 0.15s',
    animation: 'fs-bounce 1s ease infinite alternate',
  };
}
