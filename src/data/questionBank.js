// questionBank.js — 30 Grade 5 Lines of Symmetry questions across 10 worlds

export const questionBank = [
  // World 1: Mirror Basics
  {
    id: 'sym_w1_q1',
    world: 0,
    difficulty: 'easy',
    type: 'identify_shape',
    question: "What does a line of symmetry do to a shape?",
    options: [
      "It divides the shape into two identical mirror-image halves",
      "It measures the area of the shape",
      "It connects two corners of the shape",
      "It shows the length of the longest side"
    ],
    answer: "It divides the shape into two identical mirror-image halves",
    hint1: "Think of folding a piece of paper — if both halves match perfectly, the fold line is the line of symmetry!",
    hint2: "A line of symmetry creates two halves that are mirror images of each other.",
    explanation: "A line of symmetry is a line that divides a shape into two identical halves that are perfect mirror images of each other."
  },
  {
    id: 'sym_w1_q2',
    world: 0,
    difficulty: 'easy',
    type: 'true_false_property',
    question: "True or False: If you fold a shape along its line of symmetry, both halves overlap exactly.",
    options: ["True", "False"],
    answer: "True",
    hint1: "That's the test for symmetry — fold it and see if both halves match perfectly!",
    hint2: "When both halves overlap exactly after folding, the fold line is definitely a line of symmetry.",
    explanation: "True! That is exactly how we test for a line of symmetry — folding the shape so both halves overlap perfectly."
  },
  {
    id: 'sym_w1_q3',
    world: 0,
    difficulty: 'easy',
    type: 'identify_shape',
    question: "Which of these words describes a shape that has NO line of symmetry?",
    options: ["Asymmetrical", "Symmetrical", "Bilateral", "Equilateral"],
    answer: "Asymmetrical",
    hint1: "The prefix 'a-' means 'not'. So asymmetrical means NOT symmetrical!",
    hint2: "Asymmetrical shapes cannot be folded in any way to create two matching halves.",
    explanation: "Asymmetrical means having no line of symmetry — no matter how you fold it, the halves will not match."
  },

  // World 2: Fold & Match Lab
  {
    id: 'sym_w2_q1',
    world: 1,
    difficulty: 'easy',
    type: 'identify_shape',
    question: "A rectangle is folded in half from top to bottom and both halves match. What type of line of symmetry is this?",
    options: ["Horizontal line of symmetry", "Vertical line of symmetry", "Diagonal line of symmetry", "No line of symmetry"],
    answer: "Horizontal line of symmetry",
    hint1: "Top to bottom means the line runs across left to right — like the horizon!",
    hint2: "A horizontal line of symmetry runs from left to right and divides the shape top-to-bottom.",
    explanation: "Folding from top to bottom creates a horizontal line of symmetry, running left to right across the middle."
  },
  {
    id: 'sym_w2_q2',
    world: 1,
    difficulty: 'easy',
    type: 'identify_shape',
    question: "A rectangle is folded in half from left to right and both halves match. What type of line of symmetry is this?",
    options: ["Vertical line of symmetry", "Horizontal line of symmetry", "Diagonal line of symmetry", "Rotational symmetry"],
    answer: "Vertical line of symmetry",
    hint1: "Left to right means the line runs up and down — like a vertical post!",
    hint2: "A vertical line of symmetry runs from top to bottom and divides the shape left-to-right.",
    explanation: "Folding from left to right creates a vertical line of symmetry, running from top to bottom."
  },
  {
    id: 'sym_w2_q3',
    world: 1,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "How many lines of symmetry does a rectangle (that is NOT a square) have?",
    options: ["2", "4", "0", "1"],
    answer: "2",
    hint1: "Try folding a rectangle: left-to-right works, top-to-bottom works. What about diagonally?",
    hint2: "A rectangle has one horizontal and one vertical line of symmetry, but diagonal folds do NOT match.",
    explanation: "A rectangle has exactly 2 lines of symmetry: one vertical and one horizontal. Diagonal folds do not produce matching halves."
  },

  // World 3: Symmetry Spotter
  {
    id: 'sym_w3_q1',
    world: 2,
    difficulty: 'easy',
    type: 'identify_shape',
    question: "A square has how many lines of symmetry?",
    options: ["4", "2", "0", "8"],
    answer: "4",
    hint1: "Try folding a square in every direction — vertical, horizontal, and both diagonals!",
    hint2: "A square can be folded along its vertical axis, horizontal axis, and both diagonal axes.",
    explanation: "A square has 4 lines of symmetry: 1 vertical, 1 horizontal, and 2 diagonal."
  },
  {
    id: 'sym_w3_q2',
    world: 2,
    difficulty: 'medium',
    type: 'true_false_property',
    question: "True or False: An equilateral triangle has exactly 3 lines of symmetry.",
    options: ["True", "False"],
    answer: "True",
    hint1: "An equilateral triangle has 3 equal sides. Each side has a line of symmetry from its midpoint to the opposite corner.",
    hint2: "Each corner of an equilateral triangle sits on a line of symmetry.",
    explanation: "True! An equilateral triangle has 3 lines of symmetry, one from each vertex to the midpoint of the opposite side."
  },
  {
    id: 'sym_w3_q3',
    world: 2,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "Which of these shapes has the MOST lines of symmetry?",
    options: ["Circle", "Square", "Rectangle", "Equilateral Triangle"],
    answer: "Circle",
    hint1: "Think about how many ways you can fold each shape and get two matching halves.",
    hint2: "A circle can be folded in half in infinitely many directions — every diameter is a line of symmetry!",
    explanation: "A circle has infinite lines of symmetry — every line through its centre is a line of symmetry."
  },

  // World 4: Line Counter
  {
    id: 'sym_w4_q1',
    world: 3,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "A regular hexagon (6 equal sides) has how many lines of symmetry?",
    options: ["6", "3", "4", "2"],
    answer: "6",
    hint1: "A regular polygon with N sides has N lines of symmetry!",
    hint2: "A hexagon has 6 sides, so it has 6 lines of symmetry.",
    explanation: "A regular hexagon has 6 lines of symmetry — 3 connecting opposite vertices and 3 connecting midpoints of opposite sides."
  },
  {
    id: 'sym_w4_q2',
    world: 3,
    difficulty: 'easy',
    type: 'true_false_property',
    question: "True or False: A scalene triangle (all sides different) has zero lines of symmetry.",
    options: ["True", "False"],
    answer: "True",
    hint1: "If all three sides are different lengths, no fold will ever make both halves match!",
    hint2: "Only triangles with equal sides or angles have lines of symmetry.",
    explanation: "True! A scalene triangle has no lines of symmetry because all its sides and angles are different."
  },
  {
    id: 'sym_w4_q3',
    world: 3,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "An isosceles triangle (two equal sides) has how many lines of symmetry?",
    options: ["1", "2", "3", "0"],
    answer: "1",
    hint1: "Two equal sides means the shape is balanced along one axis — the axis between the two equal sides.",
    hint2: "The single line of symmetry in an isosceles triangle runs from the vertex between the two equal sides to the midpoint of the base.",
    explanation: "An isosceles triangle has exactly 1 line of symmetry, running from the apex down to the midpoint of the base."
  },

  // World 5: Shape Sorter
  {
    id: 'sym_w5_q1',
    world: 4,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "Which of these shapes is ASYMMETRICAL (has no line of symmetry)?",
    options: [
      "A scalene triangle",
      "A square",
      "An equilateral triangle",
      "A rectangle"
    ],
    answer: "A scalene triangle",
    hint1: "Asymmetrical means zero lines of symmetry. Which shape has all different sides and angles?",
    hint2: "A scalene triangle has 3 sides all of different lengths and angles — it cannot be folded to match.",
    explanation: "A scalene triangle is asymmetrical — it has no lines of symmetry because all its sides and angles differ."
  },
  {
    id: 'sym_w5_q2',
    world: 4,
    difficulty: 'easy',
    type: 'true_false_property',
    question: "True or False: A regular pentagon (5 equal sides) has 5 lines of symmetry.",
    options: ["True", "False"],
    answer: "True",
    hint1: "A regular polygon with N equal sides always has N lines of symmetry.",
    hint2: "Each of the 5 vertices of a regular pentagon has one line of symmetry passing through it.",
    explanation: "True! A regular pentagon has 5 lines of symmetry, one through each vertex and the midpoint of the opposite side."
  },
  {
    id: 'sym_w5_q3',
    world: 4,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "A rhombus (4 equal sides but angles are NOT 90°) has how many lines of symmetry?",
    options: ["2", "4", "0", "1"],
    answer: "2",
    hint1: "A rhombus can be folded along both its diagonals — but NOT left-to-right or top-to-bottom!",
    hint2: "The two lines of symmetry of a rhombus run along its two diagonals.",
    explanation: "A rhombus has 2 lines of symmetry — both running diagonally along its two diagonals."
  },

  // World 6: Nature's Symmetry
  {
    id: 'sym_w6_q1',
    world: 5,
    difficulty: 'easy',
    type: 'identify_shape',
    question: "A butterfly has wings that are mirror images of each other. What kind of symmetry does it have?",
    options: [
      "Line symmetry (bilateral symmetry)",
      "No symmetry",
      "Rotational symmetry only",
      "Point symmetry"
    ],
    answer: "Line symmetry (bilateral symmetry)",
    hint1: "The butterfly can be divided into two identical halves by one line running down its body.",
    hint2: "Bilateral symmetry means there is one line that creates two mirror-image halves.",
    explanation: "A butterfly has bilateral symmetry — one vertical line running down its body creates two identical wing halves."
  },
  {
    id: 'sym_w6_q2',
    world: 5,
    difficulty: 'medium',
    type: 'true_false_property',
    question: "True or False: A snowflake typically has 6 lines of symmetry.",
    options: ["True", "False"],
    answer: "True",
    hint1: "A snowflake has a hexagonal (6-sided) structure, so it has 6 lines of symmetry!",
    hint2: "Each of the 6 arms of a snowflake sits on one of 6 lines of symmetry.",
    explanation: "True! Most snowflakes have 6-fold symmetry with 6 lines of symmetry reflecting their hexagonal crystal structure."
  },
  {
    id: 'sym_w6_q3',
    world: 5,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "Which everyday object has exactly ONE line of symmetry?",
    options: [
      "An arrow pointing right (→)",
      "A round pizza",
      "A square tile",
      "A daisy flower"
    ],
    answer: "An arrow pointing right (→)",
    hint1: "An arrow can only be folded one way — from top to bottom — and both halves match.",
    hint2: "The horizontal line through the middle of an arrow is its only line of symmetry.",
    explanation: "An arrow (pointing right) has exactly 1 horizontal line of symmetry. It cannot be folded vertically to match."
  },

  // World 7: Complete the Figure
  {
    id: 'sym_w7_q1',
    world: 6,
    difficulty: 'medium',
    type: 'identify_shape',
    question: "Half of a shape is drawn to the LEFT of a vertical line of symmetry. Where does the other half appear?",
    options: [
      "To the RIGHT, as a mirror image",
      "Below the shape",
      "Above the shape",
      "On top of the original half"
    ],
    answer: "To the RIGHT, as a mirror image",
    hint1: "A vertical line of symmetry is like a mirror standing upright — the reflection appears on the other side!",
    hint2: "Each point on the left is the same distance from the line of symmetry as its mirror image on the right.",
    explanation: "With a vertical line of symmetry, the right half is a mirror image of the left half — equally distant from the line."
  },
  {
    id: 'sym_w7_q2',
    world: 6,
    difficulty: 'hard',
    type: 'identify_shape',
    question: "A point is 4 squares to the LEFT of a vertical line of symmetry. Where is its mirror image?",
    options: [
      "4 squares to the RIGHT of the line",
      "4 squares BELOW the line",
      "4 squares ABOVE the line",
      "At the line itself"
    ],
    answer: "4 squares to the RIGHT of the line",
    hint1: "Mirror images are the same distance from the mirror line, but on the opposite side.",
    hint2: "If a point is 4 squares left of the line, its reflection is 4 squares right of the line.",
    explanation: "A mirror image is the same distance from the line of symmetry but on the opposite side. So 4 left becomes 4 right."
  },
  {
    id: 'sym_w7_q3',
    world: 6,
    difficulty: 'medium',
    type: 'true_false_property',
    question: "True or False: When completing a symmetrical figure, every point must be reflected to the same distance on the other side of the line.",
    options: ["True", "False"],
    answer: "True",
    hint1: "The line of symmetry acts like a mirror — distance from the line is preserved exactly!",
    hint2: "A point 3 squares above the line on the left is reflected to 3 squares above the line on the right.",
    explanation: "True! Every point must be reflected to the exact same distance on the opposite side of the line of symmetry."
  },

  // World 8: Symmetry or Not?
  {
    id: 'sym_w8_q1',
    world: 7,
    difficulty: 'easy',
    type: 'true_false_property',
    question: "True or False: The letter 'A' has a vertical line of symmetry.",
    options: ["True", "False"],
    answer: "True",
    hint1: "Draw a vertical line down the centre of the letter A — the left side mirrors the right side!",
    hint2: "The letter A is perfectly balanced left-to-right.",
    explanation: "True! The letter A has a vertical line of symmetry running down its centre."
  },
  {
    id: 'sym_w8_q2',
    world: 7,
    difficulty: 'medium',
    type: 'true_false_property',
    question: "True or False: The letter 'F' has a line of symmetry.",
    options: ["False", "True"],
    answer: "False",
    hint1: "Try folding the letter F — neither a vertical nor a horizontal fold will make both halves match!",
    hint2: "The letter F is asymmetrical — no fold creates two matching halves.",
    explanation: "False! The letter F has no line of symmetry — it is asymmetrical."
  },
  {
    id: 'sym_w8_q3',
    world: 7,
    difficulty: 'hard',
    type: 'identify_shape',
    question: "Which letter has BOTH a horizontal AND a vertical line of symmetry?",
    options: ["H", "A", "B", "C"],
    answer: "H",
    hint1: "The letter H looks the same when flipped left-to-right AND when flipped top-to-bottom.",
    hint2: "H has a vertical line of symmetry (left = right) AND a horizontal line of symmetry (top = bottom).",
    explanation: "The letter H has 2 lines of symmetry: one vertical (left mirrors right) and one horizontal (top mirrors bottom)."
  },

  // World 9: Draw the Line
  {
    id: 'sym_w9_q1',
    world: 8,
    difficulty: 'hard',
    type: 'identify_shape',
    question: "A regular octagon (8 equal sides) has how many lines of symmetry?",
    options: ["8", "4", "2", "6"],
    answer: "8",
    hint1: "A regular polygon with N sides always has N lines of symmetry!",
    hint2: "An octagon has 8 sides, so it has 8 lines of symmetry.",
    explanation: "A regular octagon has 8 lines of symmetry — 4 connecting opposite vertices and 4 connecting midpoints of opposite sides."
  },
  {
    id: 'sym_w9_q2',
    world: 8,
    difficulty: 'hard',
    type: 'identify_shape',
    question: "Which correctly lists shapes in order from FEWEST to MOST lines of symmetry?",
    options: [
      "Scalene triangle (0), Rectangle (2), Square (4), Circle (∞)",
      "Rectangle (2), Scalene triangle (0), Circle (∞), Square (4)",
      "Square (4), Rectangle (2), Scalene triangle (0), Circle (∞)",
      "Circle (∞), Square (4), Rectangle (2), Scalene triangle (0)"
    ],
    answer: "Scalene triangle (0), Rectangle (2), Square (4), Circle (∞)",
    hint1: "Order from fewest to most: scalene triangle has 0, rectangle has 2, square has 4, circle has infinite!",
    hint2: "0 → 2 → 4 → ∞ is the correct order.",
    explanation: "Scalene (0) → Rectangle (2) → Square (4) → Circle (∞) is the correct order from fewest to most lines of symmetry."
  },
  {
    id: 'sym_w9_q3',
    world: 8,
    difficulty: 'medium',
    type: 'true_false_property',
    question: "True or False: A diagonal line drawn from corner to corner of a square IS a line of symmetry.",
    options: ["True", "False"],
    answer: "True",
    hint1: "Fold a square along its diagonal — the two triangular halves match perfectly!",
    hint2: "A square has 4 lines of symmetry: 2 straight (vertical and horizontal) and 2 diagonal.",
    explanation: "True! A square has 4 lines of symmetry, including both diagonals connecting opposite corners."
  },

  // World 10: Symmetry Master
  {
    id: 'sym_w10_q1',
    world: 9,
    difficulty: 'hard',
    type: 'identify_shape',
    question: "Master Challenge: Which statement about lines of symmetry is CORRECT?",
    options: [
      "A regular polygon with N sides has exactly N lines of symmetry",
      "All quadrilaterals have exactly 4 lines of symmetry",
      "Circles have exactly 8 lines of symmetry",
      "A line of symmetry always runs vertically"
    ],
    answer: "A regular polygon with N sides has exactly N lines of symmetry",
    hint1: "Think of regular triangles (3 lines), squares (4 lines), pentagons (5 lines), hexagons (6 lines)!",
    hint2: "The pattern is clear: N sides → N lines of symmetry for regular polygons.",
    explanation: "A regular polygon with N sides has exactly N lines of symmetry. This is a key pattern in symmetry!"
  },
  {
    id: 'sym_w10_q2',
    world: 9,
    difficulty: 'hard',
    type: 'identify_shape',
    question: "Master Challenge: Which set correctly lists the lines of symmetry for each shape?",
    options: [
      "Circle: infinite, Equilateral Triangle: 3, Rectangle: 2, Scalene Triangle: 0",
      "Circle: 8, Equilateral Triangle: 4, Rectangle: 4, Scalene Triangle: 1",
      "Circle: 1, Equilateral Triangle: 3, Rectangle: 4, Scalene Triangle: 0",
      "Circle: infinite, Equilateral Triangle: 6, Rectangle: 2, Scalene Triangle: 1"
    ],
    answer: "Circle: infinite, Equilateral Triangle: 3, Rectangle: 2, Scalene Triangle: 0",
    hint1: "Circle = infinite, equilateral triangle = 3, rectangle = 2 (not 4!), scalene triangle = 0.",
    hint2: "Remember: a rectangle only has 2 lines of symmetry, not 4 like a square!",
    explanation: "Circle (∞), Equilateral Triangle (3), Rectangle (2), Scalene Triangle (0) — these are the correct line counts."
  },
  {
    id: 'sym_w10_q3',
    world: 9,
    difficulty: 'hard',
    type: 'true_false_property',
    question: "Final Challenge: True or False: 'Every line of symmetry divides a shape into two halves that are mirror images AND equal in area.'",
    options: ["True", "False"],
    answer: "True",
    hint1: "If both halves are perfect mirror images, they must be identical — and identical shapes always have the same area!",
    hint2: "This is the complete definition of a line of symmetry.",
    explanation: "True! A line of symmetry creates two halves that are mirror images of each other, which means they are also equal in area."
  }
];
