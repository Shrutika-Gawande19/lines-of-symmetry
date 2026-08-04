// WorldMap.jsx — Card-based vertical world map matching the reference design

import { calcStars } from '../../utils/scoring';

export default function WorldMap({ worlds, currentWorld, worldScores, worldCompleted, onSelect }) {
  return (
    <div style={{
      width: '100%',
      maxWidth: 520,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      padding: '4px 0 24px',
    }}>
      {worlds.map((world, i) => {
        const score = worldScores[i] || 0;
        const isActive = i === currentWorld;
        const isCompleted = worldCompleted[i] === true;
        const isLocked = i > 0 && !worldCompleted[i - 1];
        const stars = calcStars(score);
        const startQ = i * 10 + 1;
        const endQ = (i + 1) * 10;

        return (
          <div
            key={i}
            id={`world-${i}`}
            role="button"
            tabIndex={isLocked ? -1 : 0}
            aria-label={`World ${i + 1}: ${world.name}${isLocked ? ' (locked)' : ''}`}
            onClick={() => !isLocked && onSelect(i)}
            onKeyDown={(e) => e.key === 'Enter' && !isLocked && onSelect(i)}
            style={{
              position: 'relative',
              background: isLocked
                ? 'rgba(255,255,255,0.04)'
                : isCompleted
                ? 'rgba(76,175,80,0.08)'
                : 'rgba(255,255,255,0.08)',
              border: isLocked
                ? '1.5px solid rgba(255,255,255,0.07)'
                : isCompleted
                ? '1.5px solid rgba(76,175,80,0.4)'
                : isActive
                ? '1.5px solid rgba(124,92,191,0.7)'
                : '1.5px solid rgba(255,255,255,0.15)',
              borderRadius: '18px',
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              cursor: isLocked ? 'not-allowed' : 'pointer',
              transition: 'all 0.25s ease',
              boxShadow: isActive
                ? '0 0 24px rgba(124,92,191,0.35)'
                : isCompleted
                ? '0 0 12px rgba(76,175,80,0.15)'
                : 'none',
              opacity: isLocked ? 0.55 : 1,
              backdropFilter: 'blur(8px)',
            }}
          >
            {/* Lock icon top-right */}
            {isLocked && (
              <div style={{
                position: 'absolute', top: 12, right: 14,
                fontSize: '1rem', color: 'rgba(255,255,255,0.35)',
              }}>
                🔒
              </div>
            )}

            {/* World icon */}
            <div style={{
              width: 64, height: 64, flexShrink: 0,
              borderRadius: '50%',
              background: isLocked
                ? 'rgba(255,255,255,0.05)'
                : isCompleted
                ? 'rgba(76,175,80,0.15)'
                : 'rgba(124,92,191,0.2)',
              border: `2px solid ${isLocked ? 'rgba(255,255,255,0.1)' : isCompleted ? '#81c784' : '#7c5cbf'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem',
              boxShadow: !isLocked && isActive ? '0 0 16px rgba(124,92,191,0.5)' : 'none',
              filter: isLocked ? 'grayscale(1) brightness(0.5)' : 'none',
            }}>
              {world.icon}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: "'Fredoka', sans-serif",
                fontSize: '1.15rem',
                fontWeight: 800,
                color: isLocked ? 'rgba(255,255,255,0.35)' : isCompleted ? '#81c784' : '#fff',
                marginBottom: 2,
              }}>
                {world.name}
              </div>
              <div style={{
                fontSize: '0.8rem',
                color: isLocked ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.55)',
                fontWeight: 600,
                marginBottom: isCompleted ? 6 : 0,
              }}>
                Questions {startQ}–{endQ}
              </div>
              {/* Stars */}
              {isCompleted && (
                <div style={{ display: 'flex', gap: '3px', marginTop: 2 }}>
                  {[0, 1, 2].map(s => (
                    <span key={s} style={{
                      fontSize: '1rem',
                      color: s < stars ? '#ffc107' : 'rgba(255,255,255,0.15)',
                    }}>★</span>
                  ))}
                </div>
              )}
            </div>

            {/* Play button (only on unlocked & not currently in quiz) */}
            {!isLocked && (
              <button
                onClick={(e) => { e.stopPropagation(); onSelect(i); }}
                style={{
                  flexShrink: 0,
                  background: isCompleted ? 'rgba(76,175,80,0.8)' : '#e91e8c',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px 22px',
                  fontFamily: "'Fredoka', sans-serif",
                  fontSize: '1rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                  boxShadow: isCompleted
                    ? '0 4px 14px rgba(76,175,80,0.4)'
                    : '0 4px 16px rgba(233,30,140,0.5)',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.07)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <span style={{ fontSize: '0.85rem' }}>{isCompleted ? '🔄' : '▶'}</span>
                {isCompleted ? 'Replay' : 'Play'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
