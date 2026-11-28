// The farmer: patrol -> suspicious -> chase -> search -> corner, plus a
// gobble-noise investigation and a thrown net that slows a turkey it lands
// on. His vision cone is blocked by obstacles and broken when the turkey
// hides; detection builds instead of snapping on.
window.GR = window.GR || {};
GR.makeFarmerChaseSearchCornerAI = function (stage, stageIndex) {
  const difficulty = stage.difficulty || GR.STAGE_DIFFICULTY_RAMP[stageIndex] || GR.STAGE_DIFFICULTY_RAMP[0];
  return {
    x: stage.farmerStart.x, y: stage.farmerStart.y,
    angle: Math.PI, r: 17,
    mode: 'patrol', // patrol | suspicious | chase | search | corner | investigate
    alert: 0, lastSeen: null, searchTimer: 0, searchQueue: [], searchPause: 0,
    noiseTarget: null, investigateTimer: 0,
    patrol: stage.patrol || [
      { x: 200, y: 140 }, { x: 760, y: 140 },
      { x: 760, y: 430 }, { x: 200, y: 430 }
    ],
    patrolIndex: stageIndex % 4,
    baseSpeed: difficulty.farmerBaseSpeed,
    chaseSpeed: difficulty.farmerChaseSpeed,
    visionRange: difficulty.visionRange, visionHalfAngle: difficulty.visionHalfAngle,
    searchSeconds: difficulty.searchSeconds,
    cornerExitDistance: difficulty.cornerExitDistance,
    netCooldownSeconds: difficulty.netCooldownSeconds || 999,
    netCooldown: 3.5,
    net: { state: 'idle', x: 0, y: 0, fromX: 0, fromY: 0, t: 0, landTimer: 0 },
    runPhase: 0
  };
};
// The net: telegraphed by its target ring while it flies, so a jump or a
// sharp turn dodges it. Landing on the turkey tangles it for a moment;
// hay cover and a high hop both beat the throw.
GR.updateFarmerNetThrow = function (f, t, stage, dt, state) {
  const net = f.net;
  f.netCooldown = Math.max(0, f.netCooldown - dt);
  if (net.state === 'flying') {
    net.t += dt / 0.75;
    if (net.t >= 1) {
      net.state = 'landed';
      net.landTimer = 1.15;
      const landedOnTurkey = GR.distanceBetweenPoints(net.x, net.y, t.x, t.y) < 48 && t.jumpZ < 18 && !t.hidden;
      if (landedOnTurkey) {
        t.netSlowTimer = 1.4;
        state.message = 'Netted! Wiggle free!';
        state.messageTimer = 1.0;
        GR.audio.playNettedThud();
      } else {
        state.message = 'The net missed!';
        state.messageTimer = 0.7;
      }
    }
    return;
  }
  if (net.state === 'landed') {
    net.landTimer -= dt;
    if (net.landTimer <= 0) {
      net.state = 'idle';
      f.netCooldown = f.netCooldownSeconds;
    }
    return;
  }
  const dist = GR.distanceBetweenPoints(f.x, f.y, t.x, t.y);
  const chasing = f.mode === 'chase' || f.mode === 'corner';
  if (chasing && f.netCooldown <= 0 && dist > 115 && dist < 340 && GR.farmerCanSeeTurkey(f, t, stage)) {
    net.state = 'flying';
    net.t = 0;
    net.fromX = f.x; net.fromY = f.y;
    net.x = GR.clampValueToRange(t.x + t.vx * 0.5, 30, GR.W - 30);
    net.y = GR.clampValueToRange(t.y + t.vy * 0.5, 62, GR.H - 30);
    GR.audio.playNetThrowWhoosh();
  }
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
GR.farmerDetectionRate = function (f, t) {
  const d = GR.distanceBetweenPoints(f.x, f.y, t.x, t.y);
  let rate = d < 80 ? 2.4 : d < 150 ? 1.5 : 0.85;
  if (t.sprinting) rate *= 1.35;
  else if (!t.moving) rate *= 0.7;
  return rate;
};
GR.buildFarmerHideSpotSearchQueue = function (f, stage) {
  const anchor = f.lastSeen || { x: f.x, y: f.y };
  const queue = [{ x: anchor.x, y: anchor.y }];
  const hidesByDistance = stage.hides.slice().sort(function (a, b) {
    return GR.distanceBetweenPoints(a.x, a.y, anchor.x, anchor.y) -
      GR.distanceBetweenPoints(b.x, b.y, anchor.x, anchor.y);
  });
  for (let i = 0; i < Math.min(2, hidesByDistance.length); i++) {
    queue.push({ x: hidesByDistance[i].x, y: hidesByDistance[i].y });
  }
  f.searchQueue = queue;
  f.searchPause = 0;
};
GR.farmerShouldCornerAtExit = function (f, t, stage) {
  const e = stage.exit;
  const turkeyNearExit = GR.distanceBetweenPoints(t.x, t.y, e.x, e.y + e.h / 2) < f.cornerExitDistance;
  return turkeyNearExit && GR.distanceBetweenPoints(f.x, f.y, t.x, t.y) > 120;
};
GR.farmerNextStepHitsObstacle = function (f, x, y, stage) {
  for (const o of stage.obstacles) {
    if (x > o.x - f.r * 0.7 && x < o.x + o.w + f.r * 0.7 &&
        y > o.y - f.r * 0.7 && y < o.y + o.h + f.r * 0.7) return true;
  }
  return false;
};
GR.moveFarmerTowardTarget = function (f, tx, ty, speed, dt, stage) {
  speed = speed * (f.bellSpeedBoost || 1);
  const desiredAngle = GR.angleFromPointToPoint(f.x, f.y, tx, ty);
  const offsets = [0, -0.45, 0.45, -0.9, 0.9, -1.35, 1.35];
  let bestAngle = desiredAngle;
  let bestScore = Infinity;
  for (const offset of offsets) {
    const candidate = desiredAngle + offset;
    const nx = f.x + Math.cos(candidate) * speed * dt;
    const ny = f.y + Math.sin(candidate) * speed * dt;
    const blockedPenalty = GR.farmerNextStepHitsObstacle(f, nx, ny, stage) ? 1000 : 0;
    const score = GR.distanceBetweenPoints(nx, ny, tx, ty) + blockedPenalty + Math.abs(offset) * 4;
    if (score < bestScore) { bestScore = score; bestAngle = candidate; }
  }
  f.angle = bestAngle;
  f.x += Math.cos(bestAngle) * speed * dt;
  f.y += Math.sin(bestAngle) * speed * dt;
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
  if (f.mode === 'search') {
    f.searchTimer = f.searchSeconds;
    GR.buildFarmerHideSpotSearchQueue(f, stage);
  }
};
GR.farmerSearchLastSeenTurkey = function (f, stage, dt) {
  f.alert = Math.max(0.35, f.alert - dt * 0.2);
  if (f.searchPause > 0) {
    f.searchPause -= dt;
    f.angle += Math.sin(f.runPhase * 1.7) * dt * 2.4;
  } else {
    const target = f.searchQueue[0] || f.lastSeen;
    if (target) {
      GR.moveFarmerTowardTarget(f, target.x, target.y, f.baseSpeed * 1.25, dt, stage);
      if (GR.distanceBetweenPoints(f.x, f.y, target.x, target.y) < 20) {
        f.searchQueue.shift();
        f.searchPause = 0.55;
      }
    }
  }
  f.searchTimer -= dt;
  if (f.searchTimer <= 0) { f.mode = 'patrol'; f.alert = 0; f.searchQueue = []; }
};
GR.farmerInvestigateGobbleNoise = function (f, stage, dt) {
  if (!f.noiseTarget) { f.mode = 'patrol'; return; }
  if (GR.distanceBetweenPoints(f.x, f.y, f.noiseTarget.x, f.noiseTarget.y) > 22) {
    GR.moveFarmerTowardTarget(f, f.noiseTarget.x, f.noiseTarget.y, f.baseSpeed * 1.35, dt, stage);
  } else {
    f.angle += Math.sin(f.runPhase * 1.9) * dt * 2.8;
  }
  f.investigateTimer -= dt;
  if (f.investigateTimer <= 0) {
    f.lastSeen = { x: f.noiseTarget.x, y: f.noiseTarget.y };
    f.noiseTarget = null;
    f.mode = 'search';
    f.searchTimer = f.searchSeconds;
    GR.buildFarmerHideSpotSearchQueue(f, stage);
  }
};
GR.farmerPatrolStage = function (f, stage, dt) {
  f.alert = Math.max(0, f.alert - dt * 0.15);
  const p = f.patrol[f.patrolIndex];
  GR.moveFarmerTowardTarget(f, p.x, p.y, f.baseSpeed, dt, stage);
  if (GR.distanceBetweenPoints(f.x, f.y, p.x, p.y) < 18) f.patrolIndex = (f.patrolIndex + 1) % f.patrol.length;
};
GR.updateFarmerChaseSearchAndCorner = function (f, t, stage, dt, state) {
  const sees = GR.farmerCanSeeTurkey(f, t, stage);
  if (sees) {
    f.alert = GR.clampValueToRange(f.alert + GR.farmerDetectionRate(f, t) * dt, 0, 1);
    f.lastSeen = { x: t.x, y: t.y };
    if (f.alert >= 1) {
      if (f.mode !== 'chase' && f.mode !== 'corner') GR.audio.playSpottedAlarm();
      f.mode = GR.farmerShouldCornerAtExit(f, t, stage) ? 'corner' : 'chase';
      f.searchTimer = 0;
      f.noiseTarget = null;
    } else if (f.mode !== 'chase' && f.mode !== 'corner') {
      f.mode = 'suspicious';
    }
  } else if (f.mode === 'suspicious') {
    f.alert = Math.max(0, f.alert - dt * 0.25);
    if (f.alert > 0.3) {
      f.mode = 'search';
      f.searchTimer = f.searchSeconds;
      GR.buildFarmerHideSpotSearchQueue(f, stage);
    } else {
      f.mode = 'patrol';
    }
  }
  if (f.mode === 'suspicious') {
    GR.moveFarmerTowardTarget(f, t.x, t.y, f.baseSpeed * 0.8, dt, stage);
  } else if (f.mode === 'chase') {
    if (GR.farmerShouldCornerAtExit(f, t, stage)) f.mode = 'corner';
    else GR.farmerChaseTurkey(f, t, stage, dt);
    if (!sees && f.mode === 'chase') {
      f.mode = 'search';
      f.searchTimer = f.searchSeconds;
      GR.buildFarmerHideSpotSearchQueue(f, stage);
    }
  }
  if (f.mode === 'corner') {
    GR.farmerCornerTurkeyAtExit(f, t, stage, dt, sees);
  } else if (f.mode === 'investigate') {
    GR.farmerInvestigateGobbleNoise(f, stage, dt);
  } else if (f.mode === 'search') {
    GR.farmerSearchLastSeenTurkey(f, stage, dt);
  } else if (f.mode === 'patrol') {
    GR.farmerPatrolStage(f, stage, dt);
  }
  GR.updateFarmerNetThrow(f, t, stage, dt, state);
  // Catch: touching the turkey costs a feather (a high jump breaks the grab).
  if (GR.distanceBetweenPoints(f.x, f.y, t.x, t.y) < f.r + t.r - 2 && t.jumpZ < 14) {
    state.caughtFlash = 0.6;
    return true;
  }
  return false;
};
