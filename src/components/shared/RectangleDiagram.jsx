// RectangleDiagram.jsx — Reusable SVG Rectangle diagram for Grade 5
// Shows upright 90° rectangle with square corner markers, equal opposite sides, and diagonals.

/**
 * Props:
 *   missingSlot  {string}  — which vertex shows "?" e.g. 'C', 'B', 'D'
 *   showDiagonals {bool}   — draw diagonals
 *   animated      {bool}   — staggered label fade-in
 *   size          {number} — SVG viewport scale factor
 *   highlight     {string} — 'correct' | 'wrong' | null
 *   showArrows    {bool}   — show parallel arrows on sides
 *   showTicks     {bool}   — show equal-side ticks
 */
export default function RectangleDiagram({
  missingSlot = null,
  showDiagonals = false,
  animated = true,
  size = 1,
  highlight = null,
  showArrows = true,
  showTicks = true,
}) {
  const W = 280;
  const H = 160;

  // Exact 90° rectangle vertices (No skew!)
  // A(top-left), B(top-right), C(bottom-right), D(bottom-left)
  const A = { x: 40, y: 25 };
  const B = { x: 240, y: 25 };
  const C = { x: 240, y: 135 };
  const D = { x: 40, y: 135 };

  const pts = `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${D.x},${D.y}`;

  const labels = {
    A: { x: A.x - 14, y: A.y - 8 },
    B: { x: B.x + 14, y: B.y - 8 },
    C: { x: C.x + 14, y: C.y + 18 },
    D: { x: D.x - 14, y: D.y + 18 },
  };

  const midAB = { x: (A.x + B.x) / 2, y: A.y };
  const midDC = { x: (D.x + C.x) / 2, y: D.y };
  const midAD = { x: A.x, y: (A.y + D.y) / 2 };
  const midBC = { x: B.x, y: (B.y + C.y) / 2 };

  const strokeColor = highlight === 'correct' ? '#4caf50'
    : highlight === 'wrong' ? '#ef5350'
    : '#7c5cbf';

  const fillColor = highlight === 'correct' ? 'rgba(76,175,80,0.12)'
    : highlight === 'wrong' ? 'rgba(239,83,80,0.12)'
    : 'rgba(124,92,191,0.1)';

  return (
    <svg
      viewBox={`-15 -15 ${W + 30} ${H + 30}`}
      width={W * size}
      height={H * size}
      xmlns="http://www.w3.org/2000/svg"
      style={{ overflow: 'visible', maxWidth: '100%' }}
      className={highlight === 'wrong' ? 'anim-shake' : highlight === 'correct' ? 'anim-bounce' : ''}
    >
      {/* Rectangle Fill */}
      <polygon points={pts} fill={fillColor} />

      {/* Rectangle Outline */}
      <polygon
        points={pts}
        fill="none"
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinejoin="miter"
      />

      {/* Diagonals */}
      {showDiagonals && (
        <>
          <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="#ffd54f" strokeWidth="2" strokeDasharray="5 4" />
          <line x1={B.x} y1={B.y} x2={D.x} y2={D.y} stroke="#ffd54f" strokeWidth="2" strokeDasharray="5 4" />
          {/* Intersection point E */}
          <circle cx={(A.x + C.x) / 2} cy={(A.y + C.y) / 2} r="4.5" fill="#ffc107" stroke="white" strokeWidth="1.5" />
          <text x={(A.x + C.x) / 2} y={(A.y + C.y) / 2 - 8} textAnchor="middle" fill="#ffd54f" fontSize="12" fontWeight="bold" fontFamily="Fredoka, sans-serif">E</text>
        </>
      )}

      {/* 90° Square Corner Markers */}
      <RightAngleSquare pos={A} dirX={1} dirY={1} size={12} color="#ffd54f" />
      <RightAngleSquare pos={B} dirX={-1} dirY={1} size={12} color="#ffd54f" />
      <RightAngleSquare pos={C} dirX={-1} dirY={-1} size={12} color="#ffd54f" />
      <RightAngleSquare pos={D} dirX={1} dirY={-1} size={12} color="#ffd54f" />

      {/* Parallel arrows on opposite sides */}
      {showArrows && (
        <>
          {/* Top & Bottom: Horizontal arrows */}
          <Arrow mid={midAB} angle={0} color="rgba(255,255,255,0.7)" />
          <Arrow mid={midDC} angle={0} color="rgba(255,255,255,0.7)" />
          {/* Left & Right: Double vertical arrows */}
          <DoubleArrow mid={midAD} angle={90} color="rgba(100,200,255,0.7)" />
          <DoubleArrow mid={midBC} angle={90} color="rgba(100,200,255,0.7)" />
        </>
      )}

      {/* Tick marks on equal sides */}
      {showTicks && (
        <>
          {/* Single tick for top & bottom (length) */}
          <Tick mid={{ x: midAB.x - 20, y: midAB.y }} angle={90} color="rgba(255,255,255,0.7)" />
          <Tick mid={{ x: midDC.x - 20, y: midDC.y }} angle={90} color="rgba(255,255,255,0.7)" />
          {/* Double tick for left & right (width) */}
          <DoubleTick mid={{ x: midAD.x, y: midAD.y - 15 }} angle={0} color="rgba(100,200,255,0.7)" />
          <DoubleTick mid={{ x: midBC.x, y: midBC.y - 15 }} angle={0} color="rgba(100,200,255,0.7)" />
        </>
      )}

      {/* Vertex Labels & 90° Corner Indicators */}
      {['A', 'B', 'C', 'D'].map((v, i) => {
        const isMissing = missingSlot === v;
        const lp = labels[v];

        return (
          <g key={v} style={animated ? { animation: `fadeIn 0.4s ease ${i * 0.1}s both` } : {}}>
            {/* Vertex letter label */}
            <text
              x={lp.x}
              y={lp.y}
              textAnchor="middle"
              fill="white"
              fontSize="14"
              fontFamily="'Fredoka', sans-serif"
              fontWeight="800"
            >
              {v}
            </text>

            {/* Corner Angle Label (always 90° for rectangles!) */}
            <text
              x={lp.x}
              y={lp.y + 13}
              textAnchor="middle"
              fill={isMissing ? '#ffc107' : '#ffd54f'}
              fontSize="11"
              fontFamily="'Fredoka', sans-serif"
              fontWeight="700"
            >
              {isMissing ? '?' : '90°'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// 90° Square Corner Indicator
function RightAngleSquare({ pos, dirX, dirY, size, color }) {
  const p1 = `${pos.x + dirX * size},${pos.y}`;
  const p2 = `${pos.x + dirX * size},${pos.y + dirY * size}`;
  const p3 = `${pos.x},${pos.y + dirY * size}`;
  return (
    <polyline
      points={`${p1} ${p2} ${p3}`}
      fill="none"
      stroke={color}
      strokeWidth="1.8"
    />
  );
}

// Single arrow marker
function Arrow({ mid, angle, color }) {
  const rad = (angle * Math.PI) / 180;
  const len = 6;
  const x2 = mid.x + Math.cos(rad) * len;
  const y2 = mid.y + Math.sin(rad) * len;
  const hrad = rad + Math.PI;
  const headLen = 5;
  const hx1 = x2 + Math.cos(hrad - 0.45) * headLen;
  const hy1 = y2 + Math.sin(hrad - 0.45) * headLen;
  const hx2 = x2 + Math.cos(hrad + 0.45) * headLen;
  const hy2 = y2 + Math.sin(hrad + 0.45) * headLen;

  return (
    <polyline points={`${hx1},${hy1} ${x2},${y2} ${hx2},${hy2}`} stroke={color} strokeWidth="1.8" fill="none" />
  );
}

// Double arrow marker
function DoubleArrow({ mid, angle, color }) {
  return (
    <g>
      <Arrow mid={{ x: mid.x, y: mid.y - 4 }} angle={angle} color={color} />
      <Arrow mid={{ x: mid.x, y: mid.y + 4 }} angle={angle} color={color} />
    </g>
  );
}

// Single tick mark
function Tick({ mid, angle, color }) {
  const rad = (angle * Math.PI) / 180;
  const half = 5;
  const nx = -Math.sin(rad);
  const ny = Math.cos(rad);
  return (
    <line
      x1={mid.x + nx * half} y1={mid.y + ny * half}
      x2={mid.x - nx * half} y2={mid.y - ny * half}
      stroke={color} strokeWidth="2" strokeLinecap="round"
    />
  );
}

// Double tick mark
function DoubleTick({ mid, angle, color }) {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad) * 4;
  const dy = Math.sin(rad) * 4;
  return (
    <g>
      <Tick mid={{ x: mid.x - dx, y: mid.y - dy }} angle={angle} color={color} />
      <Tick mid={{ x: mid.x + dx, y: mid.y + dy }} angle={angle} color={color} />
    </g>
  );
}
