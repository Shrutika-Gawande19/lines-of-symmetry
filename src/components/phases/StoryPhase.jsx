// StoryPhase.jsx — Immersive storybook with large text and full-panel illustrations

import { useEffect, useState, useRef, useCallback } from 'react';
import { storyPanels } from '../../data/storyContent';
import { narrate, stopNarration } from '../../utils/audio';
import { getStoryNarration } from '../../utils/narration';

/* ─── Inject styles once ─── */
const STYLE_ID = 'story-phase-v3-styles';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
    @keyframes sp-slideIn  { from { opacity:0; transform:translateX(50px);  } to { opacity:1; transform:translateX(0); } }
    @keyframes sp-fadeUp   { from { opacity:0; transform:translateY(24px);  } to { opacity:1; transform:translateY(0); } }
    @keyframes sp-bubblePop {
      0%  { opacity:0; transform:scale(0.5) translateY(8px); }
      70% { transform:scale(1.08); }
      100%{ opacity:1; transform:scale(1) translateY(0); }
    }
    @keyframes sp-imgReveal {
      from { opacity:0; transform:scale(1.06) translateY(8px); }
      to   { opacity:1; transform:scale(1) translateY(0); }
    }
    @keyframes sp-calloutPulse {
      0%,100% { box-shadow: 0 0 0 0 rgba(255,193,7,0); }
      50%     { box-shadow: 0 0 0 8px rgba(255,193,7,0.12); }
    }
    @keyframes sp-glow {
      0%,100% { text-shadow: 0 0 8px rgba(255,213,79,0.4); }
      50% { text-shadow: 0 0 20px rgba(255,213,79,0.8), 0 0 40px rgba(255,152,0,0.3); }
    }

    .sp3-card {
      background: rgba(15,12,48,0.75);
      backdrop-filter: blur(18px);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 28px;
      overflow: hidden;
      box-shadow: 0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05);
      width: 100%;
    }

    .sp3-body-row {
      display: flex;
      flex-direction: row;
      align-items: stretch;
      min-height: 340px;
    }

    .sp3-img-col {
      flex: 0 0 45%;
      position: relative;
      overflow: hidden;
      background: #0f0c30;
    }
    .sp3-img-col img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      display: block;
      animation: sp-imgReveal 0.7s cubic-bezier(0.34,1.1,0.64,1) both;
    }
    .sp3-chapter-badge {
      position: absolute;
      top: 14px; left: 14px;
      background: rgba(0,0,0,0.7);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 999px;
      padding: 5px 14px;
      font-size: 0.82rem;
      font-weight: 700;
      color: white;
      font-family: 'Fredoka', sans-serif;
      letter-spacing: 0.04em;
      z-index: 4;
    }

    .sp3-text-col {
      flex: 1;
      padding: 28px 32px 24px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 18px;
      border-left: 1px solid rgba(255,255,255,0.07);
    }

    .sp3-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 1.75rem;
      font-weight: 900;
      color: white;
      line-height: 1.2;
      margin: 0;
      animation: sp-fadeUp 0.5s ease both;
      animation-delay: 0.05s;
    }

    .sp3-story-text {
      font-family: 'Nunito', sans-serif;
      font-size: 1.22rem;
      font-weight: 700;
      color: rgba(255,255,255,0.92);
      line-height: 1.65;
      margin: 0;
      animation: sp-fadeUp 0.5s ease both;
      animation-delay: 0.15s;
    }

    .sp3-callout {
      background: linear-gradient(135deg, rgba(255,193,7,0.18), rgba(255,152,0,0.1));
      border: 2px solid rgba(255,193,7,0.5);
      border-radius: 16px;
      padding: 14px 20px;
      font-family: 'Fredoka', sans-serif;
      font-size: 1.18rem;
      font-weight: 800;
      color: #ffd54f;
      line-height: 1.4;
      animation: sp-fadeUp 0.5s ease both, sp-calloutPulse 2.5s ease-in-out 1s infinite;
      animation-delay: 0.25s;
    }

    .sp3-bubble-row {
      display: flex;
      align-items: center;
      gap: 12px;
      animation: sp-bubblePop 0.5s cubic-bezier(0.34,1.56,0.64,1) both;
      animation-delay: 0.35s;
    }
    .sp3-avatar {
      width: 46px; height: 46px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ffc107, #ff9800);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 3px 14px rgba(255,193,7,0.4);
    }
    .sp3-bubble {
      background: white;
      color: #1a1a3e;
      padding: 10px 18px;
      border-radius: 20px;
      font-family: 'Nunito', sans-serif;
      font-weight: 900;
      font-size: 1rem;
      position: relative;
      box-shadow: 0 4px 12px rgba(0,0,0,0.18);
      line-height: 1.4;
    }
    .sp3-bubble::before {
      content: '';
      position: absolute;
      left: -10px; top: 50%;
      transform: translateY(-50%);
      width: 0; height: 0;
      border-top: 9px solid transparent;
      border-bottom: 9px solid transparent;
      border-right: 10px solid white;
    }

    .sp3-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 16px 28px 20px;
      border-top: 1px solid rgba(255,255,255,0.07);
    }
    .sp3-dots {
      display: flex; align-items: center; gap: 7px;
    }
    .sp3-dot {
      width: 9px; height: 9px; border-radius: 50%;
      background: rgba(255,255,255,0.18);
      transition: all 0.3s ease;
    }
    .sp3-dot.done { background: rgba(124,92,191,0.7); width: 11px; height: 11px; }
    .sp3-dot.current { background: #a78bfa; width: 28px; border-radius: 5px; }

    .sp3-btn {
      padding: 10px 24px;
      border-radius: 999px;
      font-family: 'Fredoka', sans-serif;
      font-weight: 800;
      font-size: 1rem;
      cursor: pointer;
      border: none;
      transition: transform 0.15s, box-shadow 0.15s;
    }
    .sp3-btn:hover { transform: scale(1.06); }
    .sp3-btn:active { transform: scale(0.96); }
    .sp3-btn-primary {
      background: linear-gradient(135deg, #7c5cbf, #4a2c8a);
      color: white;
      box-shadow: 0 4px 18px rgba(124,92,191,0.45);
    }
    .sp3-btn-last {
      background: linear-gradient(135deg, #4caf50, #2e7d32);
      color: white;
      box-shadow: 0 4px 18px rgba(76,175,80,0.45);
      font-size: 1.05rem;
    }
    .sp3-btn-outline {
      background: rgba(255,255,255,0.07);
      border: 1.5px solid rgba(255,255,255,0.2);
      color: rgba(255,255,255,0.8);
    }
    .sp3-btn-replay {
      background: rgba(124,92,191,0.18);
      border: 1.5px solid rgba(124,92,191,0.45);
      color: white;
      display: flex; align-items: center; gap: 5px;
    }
    .sp3-btn-replay:hover { background: rgba(124,92,191,0.38); }

    .sp3-progress-bar {
      height: 5px;
      background: rgba(255,255,255,0.08);
      border-radius: 999px;
      overflow: hidden;
      width: 100%;
      margin-bottom: 12px;
    }
    .sp3-progress-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #7c5cbf, #e91e8c, #ffc107);
      transition: width 0.6s cubic-bezier(0.4,0,0.2,1);
    }
  `;
  document.head.appendChild(s);
}

/* ─── Inline mascot SVG ─── */
function MascotHead() {
  return (
    <svg width="28" height="28" viewBox="0 0 90 90" fill="none">
      <rect x="18" y="10" width="54" height="44" rx="14" fill="#5c6bc0" />
      <circle cx="33" cy="30" r="7" fill="white" />
      <circle cx="57" cy="30" r="7" fill="white" />
      <circle cx="35" cy="31" r="4" fill="#1a237e" />
      <circle cx="59" cy="31" r="4" fill="#1a237e" />
      <circle cx="37" cy="29" r="1.5" fill="white" />
      <circle cx="61" cy="29" r="1.5" fill="white" />
      <path d="M34 42 Q45 50 56 42" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <line x1="45" y1="10" x2="45" y2="2" stroke="#ffc107" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="45" cy="1" r="3" fill="#ffc107" />
    </svg>
  );
}

/* ─── SVG fallback for panel 4 (One line vs Zero lines) ─── */
function Panel4Fallback() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 400 340" style={{ background: 'linear-gradient(135deg, #1a0533 0%, #0d1a4a 100%)' }}>
      {/* Arrow shape (left) */}
      <polygon points="60,100 130,60 130,90 200,90 200,130 130,130 130,160" fill="#a78bfa" opacity="0.9" />
      {/* Symmetry line through arrow */}
      <line x1="130" y1="50" x2="130" y2="170" stroke="#ffd54f" strokeWidth="3" strokeDasharray="8,4" />
      {/* Green check */}
      <circle cx="130" cy="195" r="16" fill="#4caf50" />
      <text x="130" y="201" textAnchor="middle" fontSize="16" fill="white" fontWeight="bold">✓</text>
      <text x="130" y="225" textAnchor="middle" fontSize="13" fill="#81c784" fontFamily="Fredoka,sans-serif" fontWeight="700">1 line</text>

      {/* Divider */}
      <line x1="220" y1="40" x2="220" y2="300" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />

      {/* Blob (right) */}
      <ellipse cx="310" cy="110" rx="70" ry="55" fill="#f87171" opacity="0.8" />
      <ellipse cx="330" cy="120" rx="35" ry="50" fill="#ef4444" opacity="0.5" />
      {/* Failed fold lines */}
      <line x1="250" y1="110" x2="370" y2="110" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeDasharray="6,4" />
      <line x1="310" y1="55" x2="310" y2="165" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeDasharray="6,4" />
      <line x1="262" y1="62" x2="358" y2="158" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeDasharray="6,4" />
      {/* Big X */}
      <text x="310" y="200" textAnchor="middle" fontSize="34" fill="#f87171" fontWeight="900">✗</text>
      <text x="310" y="230" textAnchor="middle" fontSize="13" fill="#f87171" fontFamily="Fredoka,sans-serif" fontWeight="700">0 lines</text>

      {/* Labels */}
      <text x="130" y="265" textAnchor="middle" fontSize="15" fill="white" fontFamily="Fredoka,sans-serif" fontWeight="800">Arrow</text>
      <text x="310" y="265" textAnchor="middle" fontSize="15" fill="white" fontFamily="Fredoka,sans-serif" fontWeight="800">Irregular Blob</text>

      {/* Title strip */}
      <rect x="0" y="285" width="400" height="55" fill="rgba(0,0,0,0.3)" />
      <text x="200" y="318" textAnchor="middle" fontSize="16" fill="#ffd54f" fontFamily="Fredoka,sans-serif" fontWeight="900">Symmetric vs Asymmetric ⚠️</text>
    </svg>
  );
}

/* ─── Highlight vocab in body text ─── */
function renderBody(text, highlights = []) {
  if (!highlights.length) return text;
  let result = text;
  highlights.forEach(word => {
    result = result.replace(new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), `|||$1|||`);
  });
  return result.split('|||').map((part, i) => {
    const isHL = highlights.some(h => h.toLowerCase() === part.toLowerCase());
    return isHL
      ? <span key={i} style={{ color: '#ffd54f', fontWeight: 900, animation: 'sp-glow 2s ease-in-out infinite' }}>{part}</span>
      : part;
  });
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════ */
export default function StoryPhase({ panelIndex, onNext, onPrev, onComplete, state }) {
  const panel = storyPanels[panelIndex];
  const isLast = panelIndex === storyPanels.length - 1;
  const [imgError, setImgError] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const prevIndex = useRef(panelIndex);

  useEffect(() => {
    if (prevIndex.current !== panelIndex) {
      setAnimKey(k => k + 1);
      setImgError(false);
      prevIndex.current = panelIndex;
    }
  }, [panelIndex]);

  const progressPct = ((panelIndex + 1) / storyPanels.length) * 100;

  useEffect(() => {
    const delay = panelIndex === 0 ? 400 : 200;
    const t = setTimeout(() => narrate(getStoryNarration(panelIndex)), delay);
    return () => { clearTimeout(t); stopNarration(); };
  }, [panelIndex]);

  const handleReplay = useCallback(() => {
    stopNarration();
    setTimeout(() => narrate(getStoryNarration(panelIndex)), 80);
  }, [panelIndex]);

  // Panel 4 uses SVG fallback since image quota was exhausted
  const useSvgFallback = panelIndex === 4;

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px 16px',
      overflowY: 'auto',
    }}>
      <div style={{ width: '100%', maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 0 }}>

        {/* Progress bar */}
        <div className="sp3-progress-bar">
          <div className="sp3-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Story card */}
        <div className="sp3-card" key={animKey}>

          <div className="sp3-body-row">

            {/* ── Image Column ── */}
            <div className="sp3-img-col">
              {useSvgFallback ? (
                <Panel4Fallback />
              ) : !imgError ? (
                <img
                  key={panel.visual}
                  src={panel.visual}
                  alt={panel.title}
                  onError={() => setImgError(true)}
                />
              ) : (
                <div style={{
                  width: '100%', height: '100%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'linear-gradient(135deg, rgba(124,92,191,0.3), rgba(74,44,138,0.4))',
                  fontSize: '5rem',
                }}>
                  💎
                </div>
              )}

              {/* Chapter badge */}
              <div className="sp3-chapter-badge">
                📖 Chapter {panelIndex + 1} / {storyPanels.length}
              </div>
            </div>

            {/* ── Text Column ── */}
            <div className="sp3-text-col">
              {/* Title */}
              <h2 className="sp3-title" key={`title-${animKey}`}>
                {panel.title}
              </h2>

              {/* Story body */}
              <p className="sp3-story-text" key={`body-${animKey}`}>
                {renderBody(panel.body, panel.highlight)}
              </p>

              {/* Callout */}
              {panel.callout && (
                <div className="sp3-callout" key={`callout-${animKey}`}>
                  ✨ {panel.callout}
                </div>
              )}

              {/* Mascot bubble */}
              <div className="sp3-bubble-row" key={`bubble-${animKey}`}>
                <div className="sp3-avatar">
                  <MascotHead />
                </div>
                <div className="sp3-bubble">
                  {panel.bubble}
                </div>
              </div>
            </div>
          </div>

          {/* ── Navigation ── */}
          <div className="sp3-nav">
            {/* Back + Replay */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {panelIndex > 0 && (
                <button className="sp3-btn sp3-btn-outline" onClick={onPrev} id="story-prev-btn">← Back</button>
              )}
              <button
                id="story-replay-btn"
                onClick={handleReplay}
                disabled={!state.audioEnabled}
                className="sp3-btn sp3-btn-replay"
                style={{ cursor: state.audioEnabled ? 'pointer' : 'not-allowed', opacity: state.audioEnabled ? 1 : 0.45 }}
              >
                🔄 Replay
              </button>
            </div>

            {/* Dots */}
            <div className="sp3-dots">
              {storyPanels.map((_, i) => (
                <div
                  key={i}
                  className={`sp3-dot ${i === panelIndex ? 'current' : i < panelIndex ? 'done' : ''}`}
                />
              ))}
            </div>

            {/* Next / Finish */}
            {isLast ? (
              <button className="sp3-btn sp3-btn-last" onClick={onComplete} id="story-complete-btn">
                Explore! 🚀
              </button>
            ) : (
              <button className="sp3-btn sp3-btn-primary" onClick={onNext} id="story-next-btn">
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
