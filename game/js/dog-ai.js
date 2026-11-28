// The farm dog: patrols the stage, sniffs out a hidden turkey by smell,
// barks to alert the farmer, and gives chase on its own. Hiding in hay
// fools the farmer's eyes, but the dog's nose is a second problem.
window.GR = window.GR || {};
GR.makeFarmDogSniffAndChaseAI = function (stage, stageIndex) {
  if (!stage.dogStart) return null;
  const difficulty = stage.difficulty || GR.STAGE_DIFFICULTY_RAMP[stageIndex] || GR.STAGE_DIFFICULTY_RAMP[0];
  return {
    x: stage.dogStart.x, y: stage.dogStart.y,
    angle: Math.PI, r: 14,
    mode: 'patrol', // patrol | sniff | chase
    alert: 0, runPhase: 0,
    barkPulse: 0, barkCooldown: 0, sniffTimer: 0,
    patrol: stage.dogPatrol || [
      { x: 240, y: 180 }, { x: 720, y: 180 },
      { x: 720, y: 420 }, { x: 240, y: 420 }
    ],
    patrolIndex: stageIndex % 4,
    chaseSpeed: difficulty.dogSpeed || 168,
    smellRange: 96, sightRange: 205
  };
};
GR.moveFarmDogTowardTarget = function (dog, tx, ty, speed, dt, stage) {
  speed = speed * (dog.bellSpeedBoost || 1);
  const desiredAngle = GR.angleFromPointToPoint(dog.x, dog.y, tx, ty);
  const offsets = [0, -0.5, 0.5, -1.0, 1.0];
  let bestAngle = desiredAngle;
  let bestScore = Infinity;
  for (const offset of offsets) {
    const candidate = desiredAngle + offset;
    const nx = dog.x + Math.cos(candidate) * speed * dt;
    const ny = dog.y + Math.sin(candidate) * speed * dt;
    let blocked = false;
    for (const o of stage.obstacles) {
      if (nx > o.x - dog.r * 0.7 && nx < o.x + o.w + dog.r * 0.7 &&
          ny > o.y - dog.r * 0.7 && ny < o.y + o.h + dog.r * 0.7) blocked = true;
    }
    const score = GR.distanceBetweenPoints(nx, ny, tx, ty) + (blocked ? 1000 : 0) + Math.abs(offset) * 4;
    if (score < bestScore) { bestScore = score; bestAngle = candidate; }
  }
  dog.angle = bestAngle;
  dog.x += Math.cos(bestAngle) * speed * dt;
  dog.y += Math.sin(bestAngle) * speed * dt;
  dog.x = GR.clampValueToRange(dog.x, 24, GR.W - 24);
  dog.y = GR.clampValueToRange(dog.y, 56, GR.H - 24);
  for (const o of stage.obstacles) {
    const nx = GR.clampValueToRange(dog.x, o.x, o.x + o.w);
    const ny = GR.clampValueToRange(dog.y, o.y, o.y + o.h);
    const d = GR.distanceBetweenPoints(dog.x, dog.y, nx, ny);
    if (d < dog.r && d > 0.001) {
      dog.x = nx + (dog.x - nx) / d * dog.r;
      dog.y = ny + (dog.y - ny) / d * dog.r;
    }
  }
  dog.runPhase += dt * 13;
};
GR.farmDogBarksToAlertFarmer = function (dog, turkey, farmer, state) {
  dog.barkPulse = 0.55;
  dog.barkCooldown = 1.6;
  GR.audio.playFarmDogBark();
  farmer.alert = Math.max(farmer.alert, 0.72);
  farmer.lastSeen = { x: turkey.x, y: turkey.y };
  if (farmer.mode !== 'chase' && farmer.mode !== 'corner') {
    farmer.noiseTarget = { x: turkey.x, y: turkey.y };
    farmer.mode = 'investigate';
    farmer.investigateTimer = 2.2;
  }
  state.message = 'The dog is barking! Move!';
  state.messageTimer = 0.9;
};
GR.updateFarmDogSniffBarkAndChase = function (dog, turkey, farmer, stage, dt, state) {
  if (!dog) return false;
  dog.barkPulse = Math.max(0, dog.barkPulse - dt);
  dog.barkCooldown = Math.max(0, dog.barkCooldown - dt);
  const dist = GR.distanceBetweenPoints(dog.x, dog.y, turkey.x, turkey.y);
  const smellsTurkey = dist < dog.smellRange;
  const seesTurkey = !turkey.hidden && dist < dog.sightRange;
  if (seesTurkey || (smellsTurkey && dist < 58)) {
    dog.mode = 'chase';
    dog.alert = 1;
    if (dog.barkCooldown <= 0) GR.farmDogBarksToAlertFarmer(dog, turkey, farmer, state);
    GR.moveFarmDogTowardTarget(dog, turkey.x, turkey.y, dog.chaseSpeed, dt, stage);
  } else if (smellsTurkey) {
    dog.mode = 'sniff';
    dog.alert = Math.max(dog.alert, 0.55);
    dog.sniffTimer += dt;
    GR.moveFarmDogTowardTarget(dog, turkey.x, turkey.y, dog.chaseSpeed * 0.52, dt, stage);
    if (dog.sniffTimer > 0.8 && dog.barkCooldown <= 0) {
      GR.farmDogBarksToAlertFarmer(dog, turkey, farmer, state);
      dog.sniffTimer = 0;
    }
  } else {
    dog.mode = 'patrol';
    dog.alert = Math.max(0, dog.alert - dt * 0.3);
    dog.sniffTimer = 0;
    const p = dog.patrol[dog.patrolIndex];
    GR.moveFarmDogTowardTarget(dog, p.x, p.y, dog.chaseSpeed * 0.55, dt, stage);
    if (GR.distanceBetweenPoints(dog.x, dog.y, p.x, p.y) < 20) {
      dog.patrolIndex = (dog.patrolIndex + 1) % dog.patrol.length;
    }
  }
  // A jumping turkey clears the dog's snap, same as the farmer's grab.
  if (GR.distanceBetweenPoints(dog.x, dog.y, turkey.x, turkey.y) < dog.r + turkey.r - 2 && turkey.jumpZ < 14) {
    state.caughtFlash = 0.6;
    return true;
  }
  return false;
};
