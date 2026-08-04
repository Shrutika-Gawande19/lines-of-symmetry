// WonderPhase.jsx — Matches reference design from elasped-time.vercel.app
// Layout: floating ? bubble → gold mascot icon → glassmorphism card with emojis + big question → CTA button
// Background: scattered sparkle ✦ shapes on dark navy

import { useState, useEffect, useRef, useCallback } from 'react';
import { narrate, stopNarration } from '../../utils/audio';
import { wonderNarration } from '../../utils/narration';

/* ─── Keyframes injected once ─── */
const STYLE_ID = 'wonder-v3-styles';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
    @keyframes wv3-floatQ {
      0%,100% { transform: translateY(0px) scale(1); }
      50%      { transform: translateY(-14px) scale(1.03); }
    }
    @keyframes wv3-floatIcon {
      0%,100% { transform: translateY(0px); }
      50%      { transform: translateY(-8px); }
    }
    @keyframes wv3-ripple {
      0%   { transform: translate(-50%,-50%) scale(1);   opacity: 0.55; }
      100% { transform: translate(-50%,-50%) scale(2.6); opacity: 0; }
    }
    @keyframes wv3-fadeUp {
      from { opacity: 0; transform: translateY(32px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes wv3-popIn {
      0%  { opacity: 0; transform: scale(0.4); }
      70% { transform: scale(1.08); }
      100%{ opacity: 1; transform: scale(1); }
    }
    @keyframes wv3-sparkleFloat {
      0%,100% { transform: translateY(0px) rotate(0deg); opacity: 0.35; }
      33%     { transform: translateY(-18px) rotate(15deg); opacity: 0.7; }
      66%     { transform: translateY(-8px) rotate(-10deg); opacity: 0.5; }
    }
    @keyframes wv3-cardGlow {
      0%,100% { box-shadow: 0 20px 80px rgba(99,67,200,0.3); }
      50%     { box-shadow: 0 28px 100px rgba(99,67,200,0.55); }
    }
    @keyframes wv3-btnPulse {
      0%,100% { box-shadow: 0 6px 28px rgba(120,80,255,0.5); transform: scale(1); }
      50%     { box-shadow: 0 10px 40px rgba(120,80,255,0.8); transform: scale(1.02); }
    }
    @keyframes wv3-emojiFloat {
      0%,100% { transform: translateY(0) rotate(-3deg); }
      50%     { transform: translateY(-7px) rotate(3deg); }
    }
    @keyframes wv3-shimmer {
      0%   { opacity: 0.3; }
      50%  { opacity: 0.7; }
      100% { opacity: 0.3; }
    }

    .wv3-float-q    { animation: wv3-floatQ 3.5s ease-in-out infinite; }
    .wv3-float-icon { animation: wv3-floatIcon 3s ease-in-out infinite; }
    .wv3-card-glow  { animation: wv3-cardGlow 3s ease-in-out infinite; }
    .wv3-btn-pulse  { animation: wv3-btnPulse 2.5s ease-in-out infinite; }

    .wv3-s1 { animation: wv3-popIn  0.6s cubic-bezier(0.34,1.56,0.64,1) both; animation-delay: 0.0s; }
    .wv3-s2 { animation: wv3-popIn  0.6s cubic-bezier(0.34,1.56,0.64,1) both; animation-delay: 0.18s; }
    .wv3-s3 { animation: wv3-fadeUp 0.55s ease both; animation-delay: 0.36s; }
    .wv3-s4 { animation: wv3-fadeUp 0.55s ease both; animation-delay: 0.52s; }
  `;
  document.head.appendChild(s);
}

/* ─── Floating sparkle background ─── */
const SPARKLE_POSITIONS = [
  { x: 6, y: 8, size: 20, delay: 0.0, dur: 4.2 },
  { x: 88, y: 12, size: 16, delay: 0.8, dur: 3.8 },
  { x: 15, y: 35, size: 12, delay: 1.5, dur: 5.0 },
  { x: 92, y: 40, size: 22, delay: 0.3, dur: 4.5 },
  { x: 4, y: 62, size: 14, delay: 2.0, dur: 3.5 },
  { x: 95, y: 68, size: 18, delay: 1.1, dur: 4.8 },
  { x: 20, y: 82, size: 10, delay: 0.6, dur: 4.0 },
  { x: 80, y: 85, size: 16, delay: 1.8, dur: 3.6 },
  { x: 45, y: 5, size: 12, delay: 0.4, dur: 5.2 },
  { x: 55, y: 92, size: 20, delay: 1.3, dur: 4.1 },
  { x: 70, y: 22, size: 14, delay: 2.2, dur: 3.9 },
  { x: 30, y: 55, size: 18, delay: 0.9, dur: 4.6 },
  { x: 10, y: 15, size: 10, delay: 1.6, dur: 5.1 },
  { x: 85, y: 55, size: 12, delay: 0.2, dur: 4.3 },
  { x: 60, y: 75, size: 16, delay: 1.0, dur: 3.7 },
  { x: 35, y: 90, size: 10, delay: 2.4, dur: 4.4 },
];

function FloatingSparkles() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {SPARKLE_POSITIONS.map((sp, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${sp.x}%`,
            top: `${sp.y}%`,
            fontSize: sp.size,
            color: 'rgba(180,160,255,0.6)',
            animation: `wv3-sparkleFloat ${sp.dur}s ease-in-out ${sp.delay}s infinite`,
            userSelect: 'none',
          }}
        >
          ✦
        </div>
      ))}
    </div>
  );
}

export default function WonderPhase({ onComplete, state }) {
  const [exiting, setExiting] = useState(false);
  const audioTimer = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => narrate(wonderNarration()), 600);
    return () => { clearTimeout(t); stopNarration(); };
  }, []);

  const handleDiscover = () => {
    if (audioTimer.current) clearTimeout(audioTimer.current);
    stopNarration();
    setExiting(true);
    setTimeout(onComplete, 500);
  };

  const handleReplay = useCallback(() => {
    stopNarration();
    setTimeout(() => narrate(wonderNarration()), 80);
  }, []);

  return (
    <>
      <FloatingSparkles />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          paddingTop: 28,
          paddingBottom: 28,
          width: '100%',
          maxWidth: 560,
          margin: '0 auto',
          opacity: exiting ? 0 : 1,
          transform: exiting ? 'translateY(20px) scale(0.95)' : 'translateY(0) scale(1)',
          transition: 'opacity 0.45s ease, transform 0.45s ease',
        }}
      >

        {/* ── Large ? circle (purple) with ripple rings ── */}
        <div className="wv3-s1 wv3-float-q" style={{ position: 'relative', width: 100, height: 100 }}>
          {/* Ripple rings */}
          {[0, 0.7, 1.4].map((delay, i) => (
            <div key={i} style={{
              position: 'absolute',
              width: 100, height: 100,
              borderRadius: '50%',
              border: `2.5px solid rgba(120,80,255,${0.5 - i * 0.13})`,
              top: '50%', left: '50%',
              animation: `wv3-ripple 2.6s ease-out ${delay}s infinite`,
              pointerEvents: 'none',
            }} />
          ))}
          {/* Main circle */}
          <div style={{
            position: 'absolute', top: 0, left: 0, zIndex: 2,
            width: 100, height: 100, borderRadius: '50%',
            background: 'linear-gradient(145deg, #7c5af6, #4a2caa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 10px 40px rgba(120,80,255,0.65)',
            fontSize: '2.8rem',
            fontWeight: 900,
            color: 'white',
            fontFamily: "'Fredoka', sans-serif",
          }}>
            ?
          </div>
        </div>

        {/* ── Gold icon circle (subject mascot) ── */}
        <div className="wv3-s2 wv3-float-icon" style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, #ffc107, #ff9500)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(255,193,7,0.55)',
          fontSize: '2.2rem',
          marginTop: -8,
        }}>
          🪞
        </div>

        {/* ── Main wonder card ── */}
        <div
          className="wv3-s3 wv3-card-glow"
          style={{
            width: '100%',
            background: 'rgba(40,30,90,0.72)',
            backdropFilter: 'blur(20px)',
            border: '1.5px solid rgba(140,110,255,0.3)',
            borderRadius: 28,
            padding: '36px 32px 30px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle inner glow */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at 50% 0%, rgba(120,80,255,0.14) 0%, transparent 65%)',
            pointerEvents: 'none',
          }} />

          {/* 3 topic emojis */}
          <div style={{
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {[
              { emoji: '🦋', delay: '0.6s' },
              { emoji: '🪞', delay: '0.75s' },
              { emoji: '❓', delay: '0.9s' },
            ].map(({ emoji, delay }, i) => (
              <div
                key={i}
                style={{
                  fontSize: '3rem',
                  animation: `wv3-emojiFloat ${2.8 + i * 0.4}s ease-in-out ${delay} infinite`,
                  filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
                }}
              >
                {emoji}
              </div>
            ))}
          </div>

          {/* Big question text */}
          <p style={{
            fontFamily: "'Fredoka', sans-serif",
            fontSize: 'clamp(1.4rem, 2.8vw, 1.85rem)',
            fontWeight: 800,
            color: 'white',
            margin: 0,
            textAlign: 'center',
            lineHeight: 1.42,
            letterSpacing: '0.01em',
          }}>
            A butterfly's wings look the same on both sides.{' '}
            <span style={{ color: '#c4aaff' }}>
              How does nature create such perfect mirror images?
            </span>
            {' '}
          </p>

          {/* Divider */}
          <div style={{
            width: '80%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(140,110,255,0.4), transparent)',
          }} />

          {/* 5 real-world symmetry icons strip */}
          <div style={{
            display: 'flex',
            gap: 10,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            {[
              { emoji: '🦋', label: 'Butterfly' },
              { emoji: '❄️', label: 'Snowflake' },
              { emoji: '🍁', label: 'Leaf' },
              { emoji: '🌸', label: 'Flower' },
              { emoji: '🏛️', label: 'Building' },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                  animation: `wv3-fadeUp 0.45s ease both`,
                  animationDelay: `${0.7 + i * 0.1}s`,
                }}
              >
                <div
                  style={{
                    width: 50, height: 50,
                    background: 'rgba(120,80,255,0.15)',
                    border: '1.5px solid rgba(140,110,255,0.35)',
                    borderRadius: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2rem',
                    transition: 'transform 0.2s, background 0.2s',
                    cursor: 'default',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.14) translateY(-3px)';
                    e.currentTarget.style.background = 'rgba(140,110,255,0.28)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1) translateY(0)';
                    e.currentTarget.style.background = 'rgba(120,80,255,0.15)';
                  }}
                >
                  {item.emoji}
                </div>
                <span style={{
                  fontSize: '0.9rem',
                  color: 'rgba(200,185,255,0.75)',
                  fontFamily: "'Nunito', sans-serif",
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── CTA Button (matches reference: full-width purple + icon + text + arrow) ── */}
        <div className="wv3-s4" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <button
            id="wonder-discover-btn"
            className="wv3-btn-pulse"
            onClick={handleDiscover}
            style={{
              width: '100%',
              padding: '18px 24px',
              background: 'linear-gradient(135deg, #6b3ff5 0%, #8b5cf6 50%, #7c3aed 100%)',
              border: '1.5px solid rgba(160,130,255,0.4)',
              borderRadius: 18,
              color: 'white',
              fontFamily: "'Fredoka', sans-serif",
              fontWeight: 800,
              fontSize: '1.7rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              letterSpacing: '0.02em',
              transition: 'filter 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.12)'}
            onMouseLeave={e => e.currentTarget.style.filter = 'brightness(1)'}
          >
            <span style={{ fontSize: '1.5rem' }}>📖</span>
            <span>Explore Symmetry Stories</span>
            <span style={{ fontSize: '1.3rem' }}>→</span>
          </button>

          {/* Hint row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

            <p style={{
              fontSize: '0.85rem',
              color: 'rgba(200,185,255,0.35)',
              fontFamily: "'Nunito', sans-serif",
              fontWeight: 600,
              margin: 0,
              animation: 'wv3-shimmer 3s ease-in-out infinite',
            }}>
              Your wonder gets answered in the story 🚀
            </p>
          </div>
        </div>

      </div>
    </>
  );
}
