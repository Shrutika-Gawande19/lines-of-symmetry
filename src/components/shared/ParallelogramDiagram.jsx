// ParallelogramDiagram.jsx — Forwarding to RectangleDiagram to ensure all diagrams in Grade 5 are accurate 90° rectangles.

import RectangleDiagram from './RectangleDiagram';

export default function ParallelogramDiagram(props) {
  return <RectangleDiagram {...props} />;
}
