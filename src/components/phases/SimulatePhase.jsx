// SimulatePhase.jsx — Station router for 4 simulation stations (Rectangle Grade 5)

import { useState, useEffect, useRef } from 'react';
import { narrate, stopNarration } from '../../utils/audio';
import {
  station1Narration, station2Narration,
  station3Narration, station4Narration, station5Narration,
  correctFeedbackNarration, wrongFeedbackNarration,
} from '../../utils/narration';
import Station1_BuildRhombus from '../simulations/Station1_BuildRhombus';
import Station2_ButterflyWingPainter from '../simulations/Station2_ButterflyWingPainter';
import Station3_RoadCrossing from '../simulations/Station3_RoadCrossing';
import Station4_DiagonalDig from '../simulations/Station4_DiagonalDig';
import Station5_FoldAndSnip from '../simulations/Station5_FoldAndSnip';

const STATIONS = [
  {
    label: 'Mirror Magic',
    icon: '🪞',
    title: 'Station 1 — Mirror Magic',
    subtitle: 'Drag the mirror line across each shape to discover all of its lines of symmetry!',
    color: '#ef5350',
    colorLight: 'rgba(239,83,80,0.18)',
    colorBorder: 'rgba(239,83,80,0.45)',
  },
  {
    label: 'Butterfly Painter',
    icon: '🦋',
    title: 'Station 2 — Butterfly Wing Painter',
    subtitle: 'Paint symmetrical designs and spot the mistakes!',
    color: '#ec4899',
    colorLight: 'rgba(236,72,153,0.18)',
    colorBorder: 'rgba(236,72,153,0.45)',
  },
  {
    label: 'Symmetry Artist',
    icon: '🎨',
    title: 'Station 3 — Symmetry Artist',
    subtitle: 'Half a figure is shown on the grid. Click cells to complete the perfect mirror image on the other side!',
    color: '#4caf50',
    colorLight: 'rgba(76,175,80,0.18)',
    colorBorder: 'rgba(76,175,80,0.45)',
  },
  {
    label: 'Line Counter',
    icon: '📊',
    title: 'Station 4 — Line Counter Challenge',
    subtitle: 'How many lines of symmetry does each shape have? Tap the correct answer bubble — 5 correct to complete!',
    color: '#ff9800',
    colorLight: 'rgba(255,152,0,0.18)',
    colorBorder: 'rgba(255,152,0,0.45)',
  },
  {
    label: 'Fold-and-Snip',
    icon: '✂️',
    title: 'Station 5 — Fold-and-Snip Paper Lab',
    subtitle: 'Fold the paper and snip along the edge to reveal a perfectly mirrored shape!',
    color: '#8b5cf6',
    colorLight: 'rgba(139,92,246,0.18)',
    colorBorder: 'rgba(139,92,246,0.45)',
  },
];

// ── Mascot ──────────────────────────────────────
function Mascot({ state: mascotState }) {
  const isHappy = mascotState === 'happy' || mascotState === 'celebrate';
  const isTryAgain = mascotState === 'tryagain';
  return (
    <div style={{
      width: 72, height: 72,
      animation: isHappy ? 'mascotBounce 0.5s cubic-bezier(0.34,1.56,0.64,1)' : isTryAgain ? 'mascotWobble 0.5s ease' : 'none',
      transform: mascotState === 'celebrate' ? 'scale(1.3)' : 'scale(1)',
      transition: 'transform 0.3s',
      flexShrink: 0,
    }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect x="15" y="15" width="70" height="70" rx="20" fill="#ffd54f" stroke="#ff9800" strokeWidth="4" />
        {isHappy ? (<>
          <path d="M 30 40 Q 35 30 40 40" fill="none" stroke="#5d4037" strokeWidth="4" strokeLinecap="round" />
          <path d="M 60 40 Q 65 30 70 40" fill="none" stroke="#5d4037" strokeWidth="4" strokeLinecap="round" />
          <path d="M 35 60 Q 50 80 65 60" fill="none" stroke="#5d4037" strokeWidth="4" strokeLinecap="round" />
          <circle cx="25" cy="50" r="6" fill="#ffab91" opacity="0.6" />
          <circle cx="75" cy="50" r="6" fill="#ffab91" opacity="0.6" />
        </>) : isTryAgain ? (<>
          <circle cx="35" cy="40" r="5" fill="#5d4037" />
          <circle cx="65" cy="40" r="5" fill="#5d4037" />
          <path d="M 40 65 Q 50 55 60 65" fill="none" stroke="#5d4037" strokeWidth="4" strokeLinecap="round" />
        </>) : (<>
          <circle cx="35" cy="40" r="5" fill="#5d4037" />
          <circle cx="65" cy="40" r="5" fill="#5d4037" />
          <path d="M 45 60 Q 50 65 55 60" fill="none" stroke="#5d4037" strokeWidth="3" strokeLinecap="round" />
        </>)}
      </svg>
    </div>
  );
}

// ── Shared progress bar ──────────────────────────
function ProgressBar({ simStationsComplete }) {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'Fredoka', sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>
        <span>Symmetry Master Progress</span>
        <span>{simStationsComplete} / 5 Stations</span>
      </div>
      <div style={{ width: '100%', height: 14, background: 'rgba(255,255,255,0.1)', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{
          width: `${(simStationsComplete / 5) * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #38bdf8, #ffc107, #4caf50, #ce93d8)',
          borderRadius: 999,
          transition: 'width 0.7s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: '0 0 10px rgba(255,255,255,0.3)',
        }} />
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {STATIONS.map((s, i) => (
          <div key={i} style={{
            flex: 1, height: 6, borderRadius: 999,
            background: i < simStationsComplete ? s.color : 'rgba(255,255,255,0.12)',
            transition: 'background 0.5s',
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Celebration screen ───────────────────────────
function CelebrationScreen({ onComplete }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: 24, padding: '40px 24px', textAlign: 'center',
      animation: 'scaleIn 0.6s cubic-bezier(0.34,1.56,0.64,1)',
    }}>
      <div style={{ fontSize: '5rem', animation: 'mascotBounce 0.8s ease infinite alternate' }}>🏆</div>
      <div style={{
        fontFamily: "'Fredoka', sans-serif",
        fontSize: 'clamp(1.6rem, 5vw, 2.4rem)',
        fontWeight: 900,
        background: 'linear-gradient(90deg, #38bdf8, #ffd54f, #4caf50, #ce93d8)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        lineHeight: 1.2,
      }}>
        Symmetry Master!
      </div>
      <div style={{
        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: 20, padding: '20px 28px', maxWidth: 480,
        fontFamily: "'Nunito', sans-serif", fontSize: '1.1rem', fontWeight: 700, color: 'rgba(255,255,255,0.9)', lineHeight: 1.6,
      }}>
        🎉 You've completed all 5 simulation stations!<br />
        You've mastered mirror lines, folding, symmetry art, and paper cutting!
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['🪞 Mirror Magician', '🦋 Butterfly Painter', '🎨 Symmetry Artist', '📊 Line Counter', '✂️ Paper Crafter'].map((badge, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.25)',
            borderRadius: 999, padding: '8px 18px',
            fontFamily: "'Fredoka', sans-serif", fontSize: '0.9rem', fontWeight: 700, color: 'white',
            animation: `scaleIn 0.5s ${i * 0.15}s both`,
          }}>{badge}</div>
        ))}
      </div>
      <button
        onClick={onComplete}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'linear-gradient(135deg, #0284c7, #0369a1)',
          color: '#fff', border: 'none', borderRadius: '999px',
          padding: '14px 32px',
          fontFamily: "'Fredoka', sans-serif", fontSize: '1.2rem', fontWeight: 900,
          cursor: 'pointer', boxShadow: '0 6px 24px rgba(2,132,199,0.5)',
          transition: 'transform 0.15s, box-shadow 0.15s',
          marginTop: 8,
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        🎮 Let's Practice →
      </button>
    </div>
  );
}

export default function SimulatePhase({
  currentStation,
  simStationsComplete,
  onCompleteStation,
  onSetStation,
  onComplete,
  state,
}) {
  const [mascotState, setMascotState] = useState('idle');
  const [currentStationDone, setCurrentStationDone] = useState(false);
  const allDone = simStationsComplete >= 5;
  const current = STATIONS[currentStation] || STATIONS[0];
  const mascotTimer = useRef(null);

  useEffect(() => {
    setCurrentStationDone(false);
  }, [currentStation]);

  // Narrate station intro each time station changes
  useEffect(() => {
    if (allDone) return;
    const stationNarrations = [
      station1Narration, station2Narration,
      station3Narration, station4Narration, station5Narration
    ];
    const fn = stationNarrations[currentStation];
    if (!fn) return;
    const t = setTimeout(() => narrate(fn()), 400);
    return () => { clearTimeout(t); stopNarration(); };
  }, [currentStation, allDone]);

  useEffect(() => {
    if (allDone) setMascotState('celebrate');
  }, [allDone]);

  const triggerMascot = (reaction) => {
    setMascotState(reaction);
    clearTimeout(mascotTimer.current);
    mascotTimer.current = setTimeout(() => {
      setMascotState(allDone ? 'celebrate' : 'idle');
    }, 1500);
  };

  const handleCorrect = () => {
    triggerMascot('happy');
    stopNarration();
    setTimeout(() => narrate(correctFeedbackNarration(currentStation)), 100);
  };

  const handleWrong = () => {
    triggerMascot('tryagain');
    stopNarration();
    setTimeout(() => narrate(wrongFeedbackNarration()), 100);
  };

  const handleStationComplete = () => {
    triggerMascot('happy');
    stopNarration();
    // Mark the station as done (updates simStationsComplete in global state)
    onCompleteStation(currentStation, true);
    // Show the "Next Station" button
    setCurrentStationDone(true);
  };

  const handleNextStation = () => {
    setCurrentStationDone(false);
    onSetStation(currentStation + 1);
  };

  const handleSkipStation = () => {
    stopNarration();
    // Mark station as done so progress is recorded, then advance
    onCompleteStation(currentStation, false);
    setCurrentStationDone(false);
    if (currentStation < STATIONS.length - 1) {
      onSetStation(currentStation + 1);
    }
  };

  if (allDone) {
    return (
      <div style={{ width: '100%', maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
        <ProgressBar simStationsComplete={simStationsComplete} />
        <div style={{
          marginTop: 24,
          background: 'rgba(30,30,100,0.55)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 24,
          overflow: 'hidden',
        }}>
          <CelebrationScreen onComplete={onComplete} />
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: '100%', maxWidth: 900, margin: '0 auto',
      display: 'flex', flexDirection: 'column', gap: 16,
      padding: '24px 20px 32px',
    }}>
      <ProgressBar simStationsComplete={simStationsComplete} />

      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 999, padding: '8px 16px',
        flexWrap: 'wrap', justifyContent: 'center',
      }}>
        {STATIONS.map((s, i) => {
          const done = i < simStationsComplete;
          const active = i === currentStation;
          const locked = i > simStationsComplete;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => !locked && onSetStation(i)}
                id={`station-tab-${i}`}
                aria-label={`${s.label} station`}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 14px', borderRadius: 999,
                  border: `1.5px solid ${done ? '#4caf50' : active ? s.colorBorder : 'rgba(255,255,255,0.12)'}`,
                  background: done ? 'rgba(76,175,80,0.15)' : active ? s.colorLight : 'rgba(255,255,255,0.03)',
                  color: done ? '#81c784' : active ? s.color : 'rgba(255,255,255,0.3)',
                  fontSize: '0.8rem', fontWeight: 700, fontFamily: "'Fredoka', sans-serif",
                  cursor: locked ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: active ? `0 0 12px ${s.colorBorder}` : 'none',
                  whiteSpace: 'nowrap', opacity: locked ? 0.4 : 1,
                }}
              >
                <span style={{ fontSize: '0.95rem' }}>{done ? '✓' : locked ? '🔒' : s.icon}</span>
                <span>{s.label}</span>
              </button>
              {i < STATIONS.length - 1 && (
                <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>→</span>
              )}
            </div>
          );
        })}
      </div>

      <div style={{
        background: current.colorLight,
        border: `2px solid ${current.colorBorder}`,
        borderRadius: 20, padding: '16px 20px',
        display: 'flex', alignItems: 'center', gap: 14,
        animation: 'slideInUp 0.4s ease',
        boxShadow: `0 4px 20px ${current.colorBorder}`,
      }}>
        <Mascot state={mascotState} />
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'Fredoka', sans-serif",
            fontSize: 'clamp(1.1rem, 3.5vw, 1.4rem)',
            fontWeight: 900, color: current.color, lineHeight: 1.2, marginBottom: 4,
          }}>
            {current.title}
          </div>
          <div style={{
            fontSize: 'clamp(0.88rem, 2.5vw, 1rem)',
            color: 'rgba(255,255,255,0.75)', fontWeight: 600, lineHeight: 1.4,
          }}>
            {current.subtitle}
          </div>
        </div>
      </div>

      <div
        key={currentStation}
        style={{
          width: '100%',
          background: 'rgba(20,20,80,0.6)',
          backdropFilter: 'blur(16px)',
          border: `1px solid ${current.colorBorder}`,
          borderRadius: 24,
          padding: '32px 28px 28px',
          animation: 'stationSlide 0.5s cubic-bezier(0.34,1.56,0.64,1)',
          boxShadow: `0 8px 32px rgba(0,0,0,0.4)`,
        }}
      >
        {currentStation === 0 && (
          <Station1_BuildRhombus onCorrect={handleCorrect} onWrong={handleWrong} onComplete={handleStationComplete} />
        )}
        {currentStation === 1 && (
          <Station2_ButterflyWingPainter onCorrect={handleCorrect} onWrong={handleWrong} onComplete={handleStationComplete} />
        )}
        {currentStation === 2 && (
          <Station3_RoadCrossing onCorrect={handleCorrect} onWrong={handleWrong} onComplete={handleStationComplete} />
        )}
        {currentStation === 3 && (
          <Station4_DiagonalDig onCorrect={handleCorrect} onWrong={handleWrong} onComplete={handleStationComplete} />
        )}
        {currentStation === 4 && (
          <Station5_FoldAndSnip onCorrect={handleCorrect} onWrong={handleWrong} onComplete={handleStationComplete} />
        )}
      </div>

      {currentStationDone && currentStation < STATIONS.length - 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', animation: 'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}>
          <button
            onClick={handleNextStation}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: `linear-gradient(135deg, ${current.color}, ${STATIONS[currentStation + 1]?.color || '#9c27b0'})`,
              color: '#000', border: 'none', borderRadius: 999,
              padding: '14px 32px',
              fontFamily: "'Fredoka', sans-serif", fontSize: '1.1rem', fontWeight: 900,
              cursor: 'pointer',
              boxShadow: `0 6px 24px ${current.colorBorder}`,
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            {STATIONS[currentStation + 1]?.icon} Next Station &rarr;
          </button>
        </div>
      )}

      {/* Skip this station — always visible on all stations */}
      {!currentStationDone && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            id={`skip-station-${currentStation}`}
            onClick={handleSkipStation}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.06)',
              border: '1.5px solid rgba(255,255,255,0.18)',
              borderRadius: 999,
              padding: '10px 24px',
              fontFamily: "'Fredoka', sans-serif", fontSize: '0.95rem', fontWeight: 700,
              color: 'rgba(255,255,255,0.55)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.55)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
            }}
          >
            ⏭️ Skip this station &rarr;
          </button>
        </div>
      )}

    </div>
  );
}
