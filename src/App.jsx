import { useReducer, useEffect, useCallback, useRef } from 'react';
import './index.css';
import FloatingShapes from './components/FloatingShapes';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/phases/WonderPhase';
import StoryPhase from './components/phases/StoryPhase';
import SimulatePhase from './components/phases/SimulatePhase';
import PlayPhase from './components/phases/PlayPhase';
import ReflectPhase from './components/phases/ReflectPhase';
import ProgressMap from './components/ProgressMap';
import { checkBadges } from './utils/badgeEngine';
import { generateSessionQuestions, partitionIntoWorlds } from './utils/shuffle';
import { questionBank } from './data/questionBank';
import { stopNarration, setAudioEnabled } from './utils/audio';

// ===== CONSTANTS =====
export const PHASES = ['intro', 'wonder', 'story', 'simulate', 'play', 'reflect', 'complete'];

export const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎮', label: 'Play' },
  { icon: '📓', label: 'Reflect' },
];

const PHASE_ORDER = ['wonder', 'story', 'simulate', 'play', 'reflect'];

const SESSION_KEY = 'intellia_symmetry_v1';

// ===== INITIAL STATE =====
function makeInitialState() {
  const sessionQuestions = generateSessionQuestions(questionBank);
  const worlds = partitionIntoWorlds(sessionQuestions);
  return {
    phase: 'intro',
    storyPanel: 0,
    currentSimStation: 0,
    simStationsComplete: 0,
    buildStationComplete: false,
    stationBPerfect: true,
    currentWorld: 0,
    worldQuestions: worlds,
    worldScores: {},
    worldCompleted: {},
    currentQuestion: 0,
    hintsUsed: 0,
    attemptCount: 0,
    xp: 0,
    streak: 0,
    maxStreak: 0,
    badges: [],
    newBadge: null,
    diagonalCorrect: false,
    audioEnabled: true,
    sessionId: Date.now(),
  };
}

// ===== REDUCER =====
function reducer(state, action) {
  let next = { ...state };

  switch (action.type) {
    case 'SET_PHASE':
      if (action.payload === 'simulate' && state.phase !== 'simulate') {
        next.currentSimStation = 0;
        next.simStationsComplete = 0;
      }
      if (action.payload === 'story' || action.payload === 'wonder') {
        next.storyPanel = 0;
      }
      next.phase = action.payload;
      next.newBadge = null;
      break;

    case 'NEXT_STORY_PANEL':
      next.storyPanel = Math.min(5, state.storyPanel + 1);
      if (next.storyPanel >= 5) next.storyPanelDone = true;
      break;

    case 'PREV_STORY_PANEL':
      next.storyPanel = Math.max(0, state.storyPanel - 1);
      break;

    case 'COMPLETE_SIM_STATION': {
      const completedStation = action.payload;
      next.simStationsComplete = Math.max(state.simStationsComplete, completedStation + 1);
      if (completedStation === 0) next.buildStationComplete = true;
      if (completedStation === 1 && action.perfect === false) next.stationBPerfect = false;
      // Note: currentSimStation is NOT changed here — it's advanced only when the
      // user clicks "Next Station →" (via SET_SIM_STATION / handleNextStation).
      break;
    }

    case 'SET_SIM_STATION':
      next.currentSimStation = action.payload;
      break;

    case 'ANSWER_CORRECT': {
      const { xpEarned, questionType } = action.payload;
      next.xp = state.xp + xpEarned;
      next.streak = state.streak + 1;
      next.maxStreak = Math.max(state.maxStreak, next.streak);
      next.hintsUsed = 0;
      next.attemptCount = 0;
      if (questionType === 'diagonal_bisect') next.diagonalCorrect = true;

      const wIdx = state.currentWorld;
      const prevScore = state.worldScores[wIdx] || 0;
      next.worldScores = { ...state.worldScores, [wIdx]: prevScore + 1 };
      break;
    }

    case 'ANSWER_INCORRECT':
      next.streak = 0;
      next.attemptCount = state.attemptCount + 1;
      break;

    case 'USE_HINT':
      next.hintsUsed = state.hintsUsed + 1;
      break;

    case 'NEXT_QUESTION': {
      const wIdx = state.currentWorld;
      const wQs = state.worldQuestions[wIdx] || [];
      const nextQ = state.currentQuestion + 1;
      if (nextQ >= wQs.length) {
        next.worldCompleted = { ...state.worldCompleted, [wIdx]: true };
        next.currentQuestion = 0;
        next.hintsUsed = 0;
        next.attemptCount = 0;
      } else {
        next.currentQuestion = nextQ;
        next.hintsUsed = 0;
        next.attemptCount = 0;
      }
      break;
    }

    case 'SET_WORLD':
      next.currentWorld = action.payload;
      next.currentQuestion = 0;
      next.hintsUsed = 0;
      next.attemptCount = 0;
      break;

    case 'UNLOCK_BADGE': {
      const badgeId = action.payload;
      if (!state.badges.includes(badgeId)) {
        next.badges = [...state.badges, badgeId];
        next.newBadge = badgeId;
      }
      break;
    }

    case 'CLEAR_NEW_BADGE':
      next.newBadge = null;
      break;

    case 'TOGGLE_AUDIO':
      next.audioEnabled = !state.audioEnabled;
      break;

    case 'RESET_STATE':
      return makeInitialState();

    case 'RESTORE_SESSION':
      return makeInitialState();

    default:
      break;
  }

  const newBadgeIds = checkBadges(next);
  if (newBadgeIds.length > 0) {
    next.badges = [...new Set([...next.badges, ...newBadgeIds])];
    next.newBadge = next.newBadge || newBadgeIds[0];
  }

  return next;
}

// ===== APP =====
export default function App() {
  const [state, dispatch] = useReducer(reducer, null, makeInitialState);

  useEffect(() => {
    stopNarration();
  }, [state.phase]);

  useEffect(() => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ignore */ }
  }, []);

  const toggleAudio = useCallback(() => {
    stopNarration();
    dispatch({ type: 'TOGGLE_AUDIO' });
  }, []);

  // Sync audioEnabled state to the audio engine so narrate() respects mute
  useEffect(() => {
    setAudioEnabled(state.audioEnabled);
  }, [state.audioEnabled]);

  const goHome = useCallback(() => {
    stopNarration();
    dispatch({ type: 'SET_PHASE', payload: 'intro' });
  }, []);

  const isInPhase = state.phase !== 'intro' && state.phase !== 'complete';

  return (
    <>
      <FloatingShapes />
      <div className="app-container">
        {isInPhase && (
          <ProgressMap phase={state.phase} phaseOrder={PHASE_ORDER} />
        )}

        {isInPhase && (
          <button className="home-btn" onClick={goHome} id="home-btn" aria-label="Go home">
            🏠 Home
          </button>
        )}

        <button
          className="audio-toggle-btn"
          onClick={toggleAudio}
          id="audio-toggle-btn"
          aria-label={state.audioEnabled ? 'Mute audio' : 'Enable audio'}
        >
          {state.audioEnabled ? '🔊' : '🔇'}
        </button>

        {state.phase === 'intro' && (
          <IntroScreen
            onStart={() => dispatch({ type: 'SET_PHASE', payload: 'wonder' })}
            audioEnabled={state.audioEnabled}
          />
        )}

        {state.phase === 'wonder' && (
          <WonderPhase
            onComplete={() => dispatch({ type: 'SET_PHASE', payload: 'story' })}
            dispatch={dispatch}
            state={state}
          />
        )}

        {state.phase === 'story' && (
          <StoryPhase
            panelIndex={state.storyPanel}
            onNext={() => dispatch({ type: 'NEXT_STORY_PANEL' })}
            onPrev={() => dispatch({ type: 'PREV_STORY_PANEL' })}
            onComplete={() => dispatch({ type: 'SET_PHASE', payload: 'simulate' })}
            dispatch={dispatch}
            state={state}
          />
        )}

        {state.phase === 'simulate' && (
          <SimulatePhase
            currentStation={state.currentSimStation}
            simStationsComplete={state.simStationsComplete}
            onCompleteStation={(idx, perfect) =>
              dispatch({ type: 'COMPLETE_SIM_STATION', payload: idx, perfect })
            }
            onSetStation={idx => dispatch({ type: 'SET_SIM_STATION', payload: idx })}
            onComplete={() => dispatch({ type: 'SET_PHASE', payload: 'play' })}
            dispatch={dispatch}
            state={state}
          />
        )}

        {state.phase === 'play' && (
          <PlayPhase
            state={state}
            dispatch={dispatch}
            onComplete={() => dispatch({ type: 'SET_PHASE', payload: 'reflect' })}
          />
        )}

        {state.phase === 'reflect' && (
          <ReflectPhase
            state={state}
            dispatch={dispatch}
            onComplete={() => dispatch({ type: 'SET_PHASE', payload: 'complete' })}
          />
        )}

        {state.phase === 'complete' && (
          <ReflectPhase
            state={state}
            dispatch={dispatch}
            onComplete={() => dispatch({ type: 'SET_PHASE', payload: 'intro' })}
            isComplete
          />
        )}
      </div>
    </>
  );
}
