// Stage layouts: farmyard -> barn -> farmhouse kitchen -> woods escape.
// Each stage: solid obstacles, hiding spots, corn, hazards, exit gate,
// a golden corn prize, pumpkin bounce pads and (from the barn on) the dog.
window.GR = window.GR || {};
// Difficulty ramp: every later stage makes the farmer faster, sharper-eyed,
// longer-searching and quicker to cut off the exit; knives sweep faster,
// the dog runs quicker and the farmer's net comes out more often.
GR.STAGE_DIFFICULTY_RAMP = [
  { label: 'Warm-up', farmerBaseSpeed: 104, farmerChaseSpeed: 188, visionRange: 215, visionHalfAngle: 0.50, searchSeconds: 2.6, cornerExitDistance: 170, knifeSpeed: 1.30, ovenDangerRadius: 46, dogSpeed: 150, netCooldownSeconds: 999, parSeconds: 36 },
  { label: 'Rising', farmerBaseSpeed: 118, farmerChaseSpeed: 204, visionRange: 232, visionHalfAngle: 0.55, searchSeconds: 3.0, cornerExitDistance: 185, knifeSpeed: 1.45, ovenDangerRadius: 48, dogSpeed: 166, netCooldownSeconds: 9, parSeconds: 42 },
  { label: 'Hard', farmerBaseSpeed: 132, farmerChaseSpeed: 220, visionRange: 248, visionHalfAngle: 0.60, searchSeconds: 3.4, cornerExitDistance: 200, knifeSpeed: 1.60, ovenDangerRadius: 52, dogSpeed: 180, netCooldownSeconds: 7, parSeconds: 46 },
  { label: 'Final run', farmerBaseSpeed: 146, farmerChaseSpeed: 236, visionRange: 264, visionHalfAngle: 0.65, searchSeconds: 3.8, cornerExitDistance: 215, knifeSpeed: 1.75, ovenDangerRadius: 54, dogSpeed: 194, netCooldownSeconds: 5.5, parSeconds: 50 }
];
GR.STAGES = [
  {
    name: 'Stage 1: The Farmyard',
    ground: 'yard',
    difficulty: GR.STAGE_DIFFICULTY_RAMP[0],
    turkeyStart: { x: 90, y: 270 },
    farmerStart: { x: 860, y: 120 },
    patrol: [{ x: 200, y: 140 }, { x: 760, y: 140 }, { x: 760, y: 430 }, { x: 200, y: 430 }],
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
    goldenCorn: { x: 480, y: 170 },
    pumpkins: [{ x: 430, y: 370, r: 27 }, { x: 760, y: 250, r: 27 }],
    dogStart: null,
    hazards: []
  },
  {
    name: 'Stage 2: Inside the Barn',
    ground: 'barn',
    difficulty: GR.STAGE_DIFFICULTY_RAMP[1],
    turkeyStart: { x: 80, y: 460 },
    farmerStart: { x: 880, y: 90 },
    patrol: [{ x: 160, y: 120 }, { x: 760, y: 120 }, { x: 820, y: 430 }, { x: 300, y: 470 }, { x: 180, y: 300 }],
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
    goldenCorn: { x: 545, y: 395 },
    pumpkins: [{ x: 360, y: 300, r: 27 }, { x: 700, y: 430, r: 27 }],
    dogStart: { x: 620, y: 250 },
    dogPatrol: [{ x: 300, y: 150 }, { x: 700, y: 150 }, { x: 700, y: 430 }, { x: 300, y: 430 }],
    hazards: [{ x: 470, y: 470, kind: 'knife', phase: 0 }]
  },
  {
    name: 'Stage 3: The Farmhouse Kitchen',
    ground: 'kitchen',
    difficulty: GR.STAGE_DIFFICULTY_RAMP[2],
    turkeyStart: { x: 80, y: 270 },
    farmerStart: { x: 500, y: 270 },
    patrol: [{ x: 180, y: 270 }, { x: 500, y: 180 }, { x: 800, y: 270 }, { x: 500, y: 390 }],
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
    goldenCorn: { x: 700, y: 185 },
    pumpkins: [{ x: 560, y: 285, r: 27 }, { x: 180, y: 300, r: 27 }],
    dogStart: { x: 760, y: 360 },
    dogPatrol: [{ x: 200, y: 200 }, { x: 560, y: 200 }, { x: 560, y: 360 }, { x: 200, y: 360 }],
    hazards: [
      { x: 820, y: 235, kind: 'oven', phase: 0 },
      { x: 470, y: 270, kind: 'knife', phase: 1.5 }
    ]
  },
  {
    name: 'Stage 4: Run for the Woods',
    ground: 'woods',
    difficulty: GR.STAGE_DIFFICULTY_RAMP[3],
    turkeyStart: { x: 70, y: 270 },
    farmerStart: { x: 300, y: 270 },
    patrol: [{ x: 180, y: 140 }, { x: 420, y: 420 }, { x: 620, y: 160 }, { x: 800, y: 400 }],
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
    goldenCorn: { x: 865, y: 275 },
    pumpkins: [{ x: 640, y: 340, r: 27 }, { x: 360, y: 200, r: 27 }],
    dogStart: { x: 500, y: 400 },
    dogPatrol: [{ x: 220, y: 180 }, { x: 620, y: 180 }, { x: 820, y: 380 }, { x: 320, y: 430 }],
    hazards: [{ x: 580, y: 270, kind: 'knife', phase: 0.7 }]
  }
];
