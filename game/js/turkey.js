// The turkey: movement, sprint stamina, hiding, gobble lure, corn and
// golden corn pickups, pumpkin bounce pads, and wiggling out of a net.
window.GR = window.GR || {};
GR.makePlayerTurkey = function (stage) {
  return {
    x: stage.turkeyStart.x, y: stage.turkeyStart.y,
    vx: 0, vy: 0, angle: 0, r: 16,
    stamina: 1, hidden: false, runPhase: 0, stepTimer: 0,
    moving: false, sprinting: false, gobbleCooldown: 0, gobblePulse: 0,
    feathers: 3, jumpZ: 0, jumpVz: 0, airborne: false, netSlowTimer: 0
  };
};
GR.updateTurkeyMovementJumpAndHiding = function (t, input, stage, dt) {
  t.netSlowTimer = Math.max(0, (t.netSlowTimer || 0) - dt);
  const netted = t.netSlowTimer > 0;
  const sprinting = !netted && input.sprint && t.stamina > 0.02 && (input.mx !== 0 || input.my !== 0);
  const speed = (sprinting ? 265 : 165) * (netted ? 0.42 : 1);
  t.stamina = GR.clampValueToRange(t.stamina + (sprinting ? -0.34 : 0.22) * dt, 0, 1);
  const len = Math.hypot(input.mx, input.my) || 1;
  t.vx = (input.mx / len) * speed * (input.mx || input.my ? 1 : 0);
  t.vy = (input.my / len) * speed * (input.mx || input.my ? 1 : 0);
  if (input.mx || input.my) t.angle = Math.atan2(input.my, input.mx);
  t.x += t.vx * dt;
  t.y += t.vy * dt;
  t.x = GR.clampValueToRange(t.x, 24, GR.W - 24);
  t.y = GR.clampValueToRange(t.y, 56, GR.H - 24);
  // Slide out of solid obstacles.
  for (const o of stage.obstacles) {
    const nx = GR.clampValueToRange(t.x, o.x, o.x + o.w);
    const ny = GR.clampValueToRange(t.y, o.y, o.y + o.h);
    const d = GR.distanceBetweenPoints(t.x, t.y, nx, ny);
    if (d < t.r && d > 0.001) {
      t.x = nx + (t.x - nx) / d * t.r;
      t.y = ny + (t.y - ny) / d * t.r;
    }
  }
  const moving = Math.abs(t.vx) + Math.abs(t.vy) > 1;
  t.moving = moving;
  t.sprinting = sprinting;
  t.gobbleCooldown = Math.max(0, t.gobbleCooldown - dt);
  t.gobblePulse = Math.max(0, t.gobblePulse - dt);
  if (moving) {
    t.runPhase += dt * (sprinting ? 16 : 11);
    t.stepTimer -= dt;
    if (t.stepTimer <= 0) { GR.audio.playFootstepTick(); t.stepTimer = sprinting ? 0.16 : 0.24; }
  }
  // Jump: a quick hop that clears knife traps and breaks a grab.
  if (input.jump && !t.airborne) {
    t.airborne = true; t.jumpVz = 260;
    GR.audio.playTurkeyGobble();
  }
  if (t.airborne) {
    t.jumpZ += t.jumpVz * dt;
    t.jumpVz -= 900 * dt;
    if (t.jumpZ <= 0) { t.jumpZ = 0; t.airborne = false; }
  }
  // Hiding: standing still inside a hide spot breaks line of sight.
  t.hidden = false;
  if (!moving && !t.airborne) {
    for (const h of stage.hides) {
      if (GR.distanceBetweenPoints(t.x, t.y, h.x, h.y) < h.r) { t.hidden = true; break; }
    }
  }
  return sprinting;
};
GR.tryTurkeyGobbleLure = function (t, f, state) {
  if (t.gobbleCooldown > 0 || t.airborne) return false;
  t.gobbleCooldown = 4;
  t.gobblePulse = 0.7;
  t.stamina = GR.clampValueToRange(t.stamina - 0.16, 0, 1);
  GR.audio.playTurkeyGobble();
  const heardDistance = GR.distanceBetweenPoints(f.x, f.y, t.x, t.y);
  const farmerLockedOn = f.mode === 'chase' || f.mode === 'corner';
  const canLureFarmer = heardDistance < 380 && (!farmerLockedOn || t.hidden || heardDistance > 190);
  if (canLureFarmer) {
    f.noiseTarget = { x: t.x, y: t.y };
    f.mode = 'investigate';
    f.investigateTimer = 2.4;
    f.alert = Math.max(f.alert, 0.5);
    state.message = 'Gobble lure! He heard that.';
    state.messageTimer = 0.9;
  }
  return true;
};
GR.collectCornPickups = function (t, stage, state) {
  for (const c of stage.corn) {
    if (!c.taken && GR.distanceBetweenPoints(t.x, t.y, c.x, c.y) < 24) {
      c.taken = true;
      state.score += 50;
      state.corn += 1;
      t.stamina = GR.clampValueToRange(t.stamina + 0.25, 0, 1);
      GR.audio.playCornPickupChime();
    }
  }
};
// One golden corn per stage, parked somewhere risky: worth 150 points and
// a full stamina refill, so detouring for it is a real choice under chase.
GR.collectGoldenCornPickup = function (t, stage, state) {
  const g = stage.goldenCorn;
  if (!g || g.taken) return;
  if (GR.distanceBetweenPoints(t.x, t.y, g.x, g.y) < 27) {
    g.taken = true;
    state.score += 150;
    state.goldenCorn = (state.goldenCorn || 0) + 1;
    t.stamina = 1;
    state.message = 'Golden corn! +150';
    state.messageTimer = 1.1;
    GR.audio.playGoldenCornFanfare();
  }
};
// Pumpkin pads launch the turkey into a high hop: enough to clear the
// sweeping knife, break a grab, or hop a fence line mid-chase.
GR.bounceTurkeyOnPumpkinPads = function (t, stage, state, dt) {
  for (const p of stage.pumpkins || []) {
    p.bounceCooldown = Math.max(0, (p.bounceCooldown || 0) - dt);
    if (p.bounceCooldown > 0 || t.airborne) continue;
    const speedNow = Math.hypot(t.vx, t.vy);
    if (speedNow > 40 && GR.distanceBetweenPoints(t.x, t.y, p.x, p.y) < p.r + 8) {
      p.bounceCooldown = 0.9;
      t.airborne = true;
      t.jumpVz = 450;
      t.netSlowTimer = 0;
      state.score += 10;
      state.message = 'Pumpkin bounce! +10';
      state.messageTimer = 0.8;
      GR.audio.playPumpkinBounce();
      return;
    }
  }
};
