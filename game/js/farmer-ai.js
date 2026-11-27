// The farmer: patrol -> suspicious -> chase -> search, with a vision cone
// blocked by obstacles and broken when the turkey hides.
window.GR = window.GR || {};
GR.makeFarmerChaseSearchCornerAI = function (stage, stageIndex) {
  const difficulty = stage.difficulty || GR.STAGE_DIFFICULTY_RAMP[stageIndex] || GR.STAGE_DIFFICULTY_RAMP[0];
  return {
    x: stage.farmerStart.x, y: stage.farmerStart.y,
    angle: Math.PI, r: 17,
    mode: 'patrol', // patrol | chase | search | corner
    alert: 0, lastSeen: null, searchTimer: 0,
    patrol: [
      { x: 200, y: 140 }, { x: 760, y: 140 },
      { x: 760, y: 430 }, { x: 200, y: 430 }
    ],
    patrolIndex: stageIndex % 4,
    baseSpeed: difficulty.farmerBaseSpeed,
    chaseSpeed: difficulty.farmerChaseSpeed,
    visionRange: difficulty.visionRange, visionHalfAngle: difficulty.visionHalfAngle,
    searchSeconds: difficulty.searchSeconds,
    cornerExitDistance: difficulty.cornerExitDistance,
    runPhase: 0
  };
};
GR.farmerSightLineHitsObstacle = function (ax, ay, bx, by, r) {
  // Sampled line-of-sight test against one rectangle.
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
};
GR.farmerCanSeeTurkey = function (f, t, stage) {
  if (t.hidden) return false;
  const d = GR.distanceBetweenPoints(f.x, f.y, t.x, t.y);
  if (d > f.visionRange) return false;
  if (d > 46 && Math.abs(GR.shortestAngleDifference(GR.angleFromPointToPoint(f.x, f.y, t.x, t.y), f.angle)) > f.visionHalfAngle) return false;
  for (const o of stage.obstacles) {
    if (GR.farmerSightLineHitsObstacle(f.x, f.y, t.x, t.y, o)) return false;
  }
  return true;
};
GR.farmerShouldCornerAtExit = function (f, t, stage) {
  const e = stage.exit;
  const turkeyNearExit = GR.distanceBetweenPoints(t.x, t.y, e.x, e.y + e.h / 2) < f.cornerExitDistance;
  return turkeyNearExit && GR.distanceBetweenPoints(f.x, f.y, t.x, t.y) > 120;
};
GR.moveFarmerTowardTarget = function (f, tx, ty, speed, dt, stage) {
  const a = GR.angleFromPointToPoint(f.x, f.y, tx, ty);
  f.angle = a;
  f.x += Math.cos(a) * speed * dt;
  f.y += Math.sin(a) * speed * dt;
  f.x = GR.clampValueToRange(f.x, 24, GR.W - 24);
  f.y = GR.clampValueToRange(f.y, 56, GR.H - 24);
  for (const o of stage.obstacles) {
    const nx = GR.clampValueToRange(f.x, o.x, o.x + o.w);
    const ny = GR.clampValueToRange(f.y, o.y, o.y + o.h);
    const d = GR.distanceBetweenPoints(f.x, f.y, nx, ny);
    if (d < f.r && d > 0.001) {
      f.x = nx + (f.x - nx) / d * f.r;
      f.y = ny + (f.y - ny) / d * f.r;
    }
  }
  f.runPhase += dt * 10;
};
GR.farmerChaseTurkey = function (f, t, stage, dt) {
  GR.moveFarmerTowardTarget(f, t.x, t.y, f.chaseSpeed, dt, stage);
};
GR.farmerCornerTurkeyAtExit = function (f, t, stage, dt, sees) {
  const e = stage.exit;
  GR.moveFarmerTowardTarget(f, e.x - 46, e.y + e.h / 2, f.chaseSpeed * 1.05, dt, stage);
  if (GR.distanceBetweenPoints(f.x, f.y, t.x, t.y) < 130 || !sees) f.mode = sees ? 'chase' : 'search';
  if (f.mode === 'search') f.searchTimer = f.searchSeconds;
};
GR.farmerSearchLastSeenTurkey = function (f, stage, dt) {
  f.alert = Math.max(0.35, f.alert - dt * 0.2);
  if (f.lastSeen) GR.moveFarmerTowardTarget(f, f.lastSeen.x, f.lastSeen.y, f.baseSpeed * 1.25, dt, stage);
  f.searchTimer -= dt;
  if (f.searchTimer <= 0) { f.mode = 'patrol'; f.alert = 0; }
};
GR.farmerPatrolStage = function (f, stage, dt) {
  const p = f.patrol[f.patrolIndex];
  GR.moveFarmerTowardTarget(f, p.x, p.y, f.baseSpeed, dt, stage);
  if (GR.distanceBetweenPoints(f.x, f.y, p.x, p.y) < 18) f.patrolIndex = (f.patrolIndex + 1) % f.patrol.length;
};
GR.updateFarmerChaseSearchAndCorner = function (f, t, stage, dt, state) {
  const sees = GR.farmerCanSeeTurkey(f, t, stage);
  if (sees) {
    if (f.mode !== 'chase' && f.mode !== 'corner') GR.audio.playSpottedAlarm();
    f.mode = GR.farmerShouldCornerAtExit(f, t, stage) ? 'corner' : 'chase';
    f.alert = 1;
    f.lastSeen = { x: t.x, y: t.y };
    f.searchTimer = 0;
  }
  if (f.mode === 'chase') {
    if (GR.farmerShouldCornerAtExit(f, t, stage)) f.mode = 'corner';
    else GR.farmerChaseTurkey(f, t, stage, dt);
    if (!sees && f.mode === 'chase') { f.mode = 'search'; f.searchTimer = f.searchSeconds; }
  }
  if (f.mode === 'corner') {
    GR.farmerCornerTurkeyAtExit(f, t, stage, dt, sees);
  } else if (f.mode === 'search') {
    GR.farmerSearchLastSeenTurkey(f, stage, dt);
  } else if (f.mode === 'patrol') {
    GR.farmerPatrolStage(f, stage, dt);
  }
  // Catch: touching the turkey costs a feather (a high jump breaks the grab).
  if (GR.distanceBetweenPoints(f.x, f.y, t.x, t.y) < f.r + t.r - 2 && t.jumpZ < 14) {
    state.caughtFlash = 0.6;
    return true;
  }
  return false;
};
