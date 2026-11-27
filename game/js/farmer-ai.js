// The farmer: patrol -> suspicious -> chase -> search, with a vision cone
// blocked by obstacles and broken when the turkey hides.
window.GR = window.GR || {};
GR.makeFarmer = function (stage, stageIndex) {
  return {
    x: stage.farmerStart.x, y: stage.farmerStart.y,
    angle: Math.PI, r: 17,
    mode: 'patrol', // patrol | chase | search
    alert: 0, lastSeen: null, searchTimer: 0,
    patrol: [
      { x: 200, y: 140 }, { x: 760, y: 140 },
      { x: 760, y: 430 }, { x: 200, y: 430 }
    ],
    patrolIndex: stageIndex % 4,
    baseSpeed: 108 + stageIndex * 14,
    chaseSpeed: 196 + stageIndex * 16,
    visionRange: 250, visionHalfAngle: 0.62,
    runPhase: 0
  };
};
GR.segmentHitsRect = function (ax, ay, bx, by, r) {
  // Sampled line-of-sight test against one rectangle.
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
};
GR.canSeeTurkey = function (f, t, stage) {
  if (t.hidden) return false;
  const d = GR.dist(f.x, f.y, t.x, t.y);
  if (d > f.visionRange) return false;
  if (d > 46 && Math.abs(GR.angleDiff(GR.angleTo(f.x, f.y, t.x, t.y), f.angle)) > f.visionHalfAngle) return false;
  for (const o of stage.obstacles) {
    if (GR.segmentHitsRect(f.x, f.y, t.x, t.y, o)) return false;
  }
  return true;
};
GR.moveToward = function (f, tx, ty, speed, dt, stage) {
  const a = GR.angleTo(f.x, f.y, tx, ty);
  f.angle = a;
  f.x += Math.cos(a) * speed * dt;
  f.y += Math.sin(a) * speed * dt;
  f.x = GR.clamp(f.x, 24, GR.W - 24);
  f.y = GR.clamp(f.y, 56, GR.H - 24);
  for (const o of stage.obstacles) {
    const nx = GR.clamp(f.x, o.x, o.x + o.w);
    const ny = GR.clamp(f.y, o.y, o.y + o.h);
    const d = GR.dist(f.x, f.y, nx, ny);
    if (d < f.r && d > 0.001) {
      f.x = nx + (f.x - nx) / d * f.r;
      f.y = ny + (f.y - ny) / d * f.r;
    }
  }
  f.runPhase += dt * 10;
};
GR.updateFarmer = function (f, t, stage, dt, state) {
  const sees = GR.canSeeTurkey(f, t, stage);
  if (sees) {
    if (f.mode !== 'chase') GR.audio.spotted();
    f.mode = 'chase';
    f.alert = 1;
    f.lastSeen = { x: t.x, y: t.y };
    f.searchTimer = 0;
  }
  if (f.mode === 'chase') {
    // Corner cutoff: when the turkey nears the exit, run to block it.
    const e = stage.exit;
    const turkeyNearExit = GR.dist(t.x, t.y, e.x, e.y + e.h / 2) < 190;
    if (turkeyNearExit && GR.dist(f.x, f.y, t.x, t.y) > 120) {
      f.mode = 'corner';
    } else {
      GR.moveToward(f, t.x, t.y, f.chaseSpeed, dt, stage);
    }
    if (!sees && f.mode === 'chase') { f.mode = 'search'; f.searchTimer = 3.2; }
  } else if (f.mode === 'corner') {
    const e = stage.exit;
    GR.moveToward(f, e.x - 46, e.y + e.h / 2, f.chaseSpeed * 1.05, dt, stage);
    if (GR.dist(f.x, f.y, t.x, t.y) < 130 || !sees) f.mode = sees ? 'chase' : 'search';
    if (f.mode === 'search') f.searchTimer = 3.2;
  } else if (f.mode === 'search') {
    f.alert = Math.max(0.35, f.alert - dt * 0.2);
    if (f.lastSeen) GR.moveToward(f, f.lastSeen.x, f.lastSeen.y, f.baseSpeed * 1.25, dt, stage);
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) { f.mode = 'patrol'; f.alert = 0; }
  } else {
    const p = f.patrol[f.patrolIndex];
    GR.moveToward(f, p.x, p.y, f.baseSpeed, dt, stage);
    if (GR.dist(f.x, f.y, p.x, p.y) < 18) f.patrolIndex = (f.patrolIndex + 1) % f.patrol.length;
  }
  // Catch: touching the turkey costs a feather (a high jump breaks the grab).
  if (GR.dist(f.x, f.y, t.x, t.y) < f.r + t.r - 2 && t.jumpZ < 14) {
    state.caughtFlash = 0.6;
    return true;
  }
  return false;
};
