// Stage layouts: farmyard -> barn -> farmhouse kitchen -> woods escape.
// Each stage: solid obstacles, hiding spots, corn, hazards, exit gate.
window.GR = window.GR || {};
GR.STAGES = [
  {
    name: 'Stage 1: The Farmyard',
    ground: 'yard',
    turkeyStart: { x: 90, y: 270 },
    farmerStart: { x: 860, y: 120 },
    exit: { x: 920, y: 250, w: 34, h: 90, label: 'TO BARN' },
    obstacles: [
      { x: 300, y: 90, w: 150, h: 26, kind: 'fence' },
      { x: 300, y: 420, w: 150, h: 26, kind: 'fence' },
      { x: 560, y: 240, w: 26, h: 170, kind: 'fence' },
      { x: 150, y: 120, w: 60, h: 44, kind: 'crate' }
    ],
    hides: [
      { x: 240, y: 300, r: 34, kind: 'hay' },
      { x: 680, y: 130, r: 32, kind: 'bush' },
      { x: 700, y: 430, r: 34, kind: 'hay' }
    ],
    corn: [{ x: 200, y: 180 }, { x: 480, y: 300 }, { x: 640, y: 330 }, { x: 820, y: 420 }],
    hazards: []
  },
  {
    name: 'Stage 2: Inside the Barn',
    ground: 'barn',
    turkeyStart: { x: 80, y: 460 },
    farmerStart: { x: 880, y: 90 },
    exit: { x: 920, y: 60, w: 34, h: 90, label: 'TO HOUSE' },
    obstacles: [
      { x: 220, y: 200, w: 180, h: 30, kind: 'stall' },
      { x: 520, y: 320, w: 180, h: 30, kind: 'stall' },
      { x: 430, y: 90, w: 30, h: 150, kind: 'stall' },
      { x: 120, y: 320, w: 60, h: 44, kind: 'crate' },
      { x: 760, y: 200, w: 60, h: 44, kind: 'crate' }
    ],
    hides: [
      { x: 330, y: 420, r: 36, kind: 'hay' },
      { x: 640, y: 140, r: 36, kind: 'hay' },
      { x: 850, y: 380, r: 32, kind: 'hay' }
    ],
    corn: [{ x: 300, y: 120 }, { x: 560, y: 450 }, { x: 800, y: 300 }, { x: 480, y: 210 }],
    hazards: [{ x: 470, y: 470, kind: 'knife', phase: 0 }]
  },
  {
    name: 'Stage 3: The Farmhouse Kitchen',
    ground: 'kitchen',
    turkeyStart: { x: 80, y: 270 },
    farmerStart: { x: 500, y: 270 },
    exit: { x: 920, y: 250, w: 34, h: 90, label: 'TO WOODS' },
    obstacles: [
      { x: 260, y: 120, w: 200, h: 34, kind: 'counter' },
      { x: 260, y: 390, w: 200, h: 34, kind: 'counter' },
      { x: 620, y: 120, w: 30, h: 140, kind: 'counter' },
      { x: 620, y: 290, w: 30, h: 140, kind: 'counter' }
    ],
    hides: [
      { x: 180, y: 440, r: 30, kind: 'bush' },
      { x: 780, y: 440, r: 30, kind: 'bush' }
    ],
    corn: [{ x: 360, y: 270 }, { x: 560, y: 180 }, { x: 760, y: 270 }, { x: 140, y: 120 }],
    hazards: [
      { x: 840, y: 90, kind: 'oven', phase: 0 },
      { x: 470, y: 270, kind: 'knife', phase: 1.5 }
    ]
  },
  {
    name: 'Stage 4: Run for the Woods',
    ground: 'woods',
    turkeyStart: { x: 70, y: 270 },
    farmerStart: { x: 300, y: 270 },
    exit: { x: 920, y: 220, w: 34, h: 110, label: 'FREEDOM' },
    obstacles: [
      { x: 260, y: 90, w: 26, h: 150, kind: 'fence' },
      { x: 520, y: 300, w: 26, h: 150, kind: 'fence' },
      { x: 700, y: 90, w: 26, h: 150, kind: 'fence' }
    ],
    hides: [
      { x: 180, y: 140, r: 36, kind: 'bush' },
      { x: 420, y: 420, r: 36, kind: 'bush' },
      { x: 800, y: 400, r: 36, kind: 'bush' },
      { x: 620, y: 160, r: 32, kind: 'hay' }
    ],
    corn: [{ x: 240, y: 330 }, { x: 480, y: 160 }, { x: 760, y: 300 }, { x: 880, y: 120 }],
    hazards: [{ x: 580, y: 270, kind: 'knife', phase: 0.7 }]
  }
];
