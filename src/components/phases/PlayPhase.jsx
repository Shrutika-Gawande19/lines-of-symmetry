// PlayPhase.jsx — Full quiz engine with world map, XP, streaks for Grade 5 Rectangles

import { useState, useRef, useEffect } from 'react';
import WorldMap from '../gamification/WorldMap';
import StarRating from '../gamification/StarRating';
import QuestionRenderer from '../quiz/QuestionRenderer';
import FeedbackOverlay from '../shared/FeedbackOverlay';
import { calcXP, calcStars } from '../../utils/scoring';
import { narrate, stopNarration } from '../../utils/audio';
import { playWorldMapNarration, playCorrectNarration, playWrongNarration } from '../../utils/narration';

const WORLD_THEMES = [
  { name: 'Mirror Basics', icon: '🪞' },
  { name: 'Fold & Match Lab', icon: '📄' },
  { name: 'Symmetry Spotter', icon: '🔍' },
  { name: 'Line Counter', icon: '📊' },
  { name: 'Shape Sorter', icon: '🔹' },
  { name: "Nature's Symmetry", icon: '🦋' },
  { name: 'Complete the Figure', icon: '🎨' },
  { name: 'Symmetry or Not?', icon: '❓' },
  { name: 'Draw the Line', icon: '✏️' },
  { name: 'Symmetry Master', icon: '🏆' },
];

export default function PlayPhase({ state, dispatch, onComplete }) {
  const [showWorldMap, setShowWorldMap] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [lastXP, setLastXP] = useState(0);

  const { currentWorld, worldQuestions, currentQuestion, xp, streak, hintsUsed, attemptCount, worldScores } = state;
  const worldQs = worldQuestions?.[currentWorld] || [];
  const question = worldQs[currentQuestion];
  const worldScore = worldScores[currentWorld] || 0;
  const totalQ = worldQs.length;

  // Play World Map intro
  useEffect(() => {
    if (showWorldMap && state.audioEnabled) {
      stopNarration();
      const timer = setTimeout(() => {
        narrate(playWorldMapNarration());
      }, 200);
      return () => {
        clearTimeout(timer);
        stopNarration();
      };
    }
    return () => stopNarration();
  }, [showWorldMap, state.audioEnabled]);

  const handleAnswer = (correct, selected) => {
    // Stop any background narration then play correct/wrong voice
    stopNarration();
    if (state.audioEnabled) {
      narrate(correct ? playCorrectNarration() : playWrongNarration());
    }
    if (correct) {
      const xpEarned = calcXP(attemptCount + 1, hintsUsed, streak);
      setLastXP(xpEarned);
      setLastCorrect(true);
      dispatch({ type: 'ANSWER_CORRECT', payload: { xpEarned, questionType: question?.type } });
    } else {
      setLastXP(0);
      setLastCorrect(false);
      dispatch({ type: 'ANSWER_INCORRECT' });
    }
    setShowFeedback(true);
  };


  const handleContinue = () => {
    setShowFeedback(false);
    const newQ = currentQuestion + 1;
    if (newQ >= totalQ) {
      setShowWorldMap(true);
      if (currentWorld >= 9) {
        onComplete();
      } else {
        dispatch({ type: 'NEXT_QUESTION' });
      }
    } else {
      dispatch({ type: 'NEXT_QUESTION' });
    }
  };

  const handleWorldSelect = (worldIdx) => {
    if (worldIdx === 0 || state.worldCompleted[worldIdx - 1]) {
      dispatch({ type: 'SET_WORLD', payload: worldIdx });
      setShowWorldMap(false);
    }
  };

  const hasCompletedAnyWorld = Object.values(state.worldCompleted).some(c => c);

  return (
    <div className="phase-content">
      {showWorldMap ? (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <div style={{ textAlign: 'center', marginBottom: '8px' }}>
            <h2 style={{
              fontFamily: "'Fredoka', sans-serif",
              fontSize: 'clamp(1.4rem, 4vw, 2rem)',
              fontWeight: 800,
              color: '#fff',
              margin: '0 0 6px',
            }}>🎮 Play — Choose Your Symmetry World!</h2>
            <p style={{
              color: 'rgba(255,255,255,0.6)',
              fontSize: '0.95rem',
              fontWeight: 600,
              margin: 0,
            }}>Beat each world to unlock the next one. Earn stars and XP!</p>
          </div>

          <WorldMap
            worlds={WORLD_THEMES}
            currentWorld={currentWorld}
            worldScores={worldScores}
            worldCompleted={state.worldCompleted}
            onSelect={handleWorldSelect}
          />
          {hasCompletedAnyWorld && (
            <button
              className="btn btn-outline"
              style={{ marginTop: '12px' }}
              onClick={onComplete}
            >
              Skip to Reflect Phase ⏭️
            </button>
          )}
        </div>
      ) : (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
            <div>
              <p style={{ fontFamily: "'Fredoka', sans-serif", fontSize: '1.1rem', fontWeight: 700 }}>
                {WORLD_THEMES[currentWorld]?.icon} {WORLD_THEMES[currentWorld]?.name}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                Question {currentQuestion + 1} of {totalQ}
              </p>
            </div>
            <StarRating stars={calcStars(worldScore)} />
          </div>

          <div className="progress-bar-container" style={{ width: '100%' }}>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${((currentQuestion) / totalQ) * 100}%` }}
              />
            </div>
          </div>

          {question ? (
            <QuestionRenderer
              question={question}
              onAnswer={handleAnswer}
              hintsUsed={hintsUsed}
              attemptCount={attemptCount}
            />
          ) : (
            <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ fontFamily: "'Fredoka', sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#81c784' }}>
                🎉 World {currentWorld + 1} Complete!
              </p>
              <StarRating stars={calcStars(worldScore)} large />
              {currentWorld < 9 ? (
                <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setShowWorldMap(true)}>
                  Back to Map 🗺️
                </button>
              ) : (
                <button className="btn btn-green" style={{ marginTop: '20px' }} onClick={onComplete}>
                  Finish! 🏆
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {showFeedback && (
        <FeedbackOverlay
          type={lastCorrect ? 'correct' : 'wrong'}
          xpEarned={lastXP}
          explanation={!lastCorrect ? question?.explanation : null}
          onContinue={handleContinue}
        />
      )}
    </div>
  );
}
