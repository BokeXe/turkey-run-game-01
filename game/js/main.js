// Gobble Run — game loop, input, stage flow, hazards, screenshot scenes.
window.GR = window.GR || {};
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const glCanvas = document.getElementById('gl');
  GR.initGL(glCanvas);
  const keys = {};
  let mouseDown = false;
  let gobbleQueued = false;
  const shot = new URLSearchParams(location.search).get('shot');

  function loadPersistentBestScore() {
    try {
      const saved = Number(localStorage.getItem(GR.BEST_SCORE_STORAGE_KEY));
      return Number.isFinite(saved) && saved > 0 ? Math.floor(saved) : 0;
    } catch (err) {
      return 0;
    }
  }
  function savePersistentBestScoreIfBeaten() {
    state.newBest = state.score > state.bestScore;
    if (state.newBest) state.bestScore = state.score;
    try {
      localStorage.setItem(GR.BEST_SCORE_STORAGE_KEY, String(state.bestScore));
    } catch (err) {
      // Storage can be unavailable in some file contexts; the run still ends cleanly.
    }
  }
  function finishTurkeyRun(won) {
    state.mode = 'end';
    state.won = won;
    savePersistentBestScoreIfBeaten();
  }

  const state = {
    mode: 'title', score: 0, corn: 0, stagesCleared: 0,
    stageIndex: 0, time: 0, runTime: 0, stageTime: 0, nearMisses: 0, gobbles: 0,
    stageFeatherLost: false,
    message: '', messageTimer: 0, caughtFlash: 0,
    bestScore: loadPersistentBestScore(), newBest: false
  };
  let stage = null, turkey = null, farmer = null, leaves = [];

  function loadEscapeStage(i) {
    state.stageIndex = i;
    stage = JSON.parse(JSON.stringify(GR.STAGES[i]));
    turkey = GR.makePlayerTurkey(stage);
    turkey.feathers = state.feathers === undefined ? 3 : state.feathers;
    farmer = GR.makeFarmerChaseSearchCornerAI(stage, i);
    state.stageTime = 0;
    state.stageFeatherLost = false;
    state.message = stage.name;
    state.messageTimer = 2.2;
    const rnd = GR.makeSeededSceneRandom(100 + i);
    leaves = [];
    for (let n = 0; n < 16; n++) {
      leaves.push({ x: rnd() * GR.W, y: rnd() * GR.H, rot: rnd() * 3, vx: 12 + rnd() * 20, vy: 14 + rnd() * 22, color: ['#d97b2f', '#e8a13c', '#c25e24'][n % 3] });
    }
  }
  function restartTurkeyRun() {
    state.score = 0; state.corn = 0; state.stagesCleared = 0; state.feathers = 3; state.newBest = false;
    state.runTime = 0; state.nearMisses = 0; state.gobbles = 0;
    loadEscapeStage(0);
    state.mode = 'play';
  }
  // Keyboard state -> one input frame (mouse click starts/restarts).
  function readKeyboardInput() {
    return {
      mx: (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0),
      my: (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0),
      sprint: !!(keys.ShiftLeft || keys.ShiftRight),
      jump: !!keys.Space,
      gobble: !!keys.KeyE || gobbleQueued
    };
  }
  function loseFeatherAndRespawn(reason) {
    GR.burstTurkeyFeathers(turkey);
    state.stageFeatherLost = true;
    state.feathers -= 1;
    turkey.feathers = state.feathers;
    state.caughtFlash = 0.6;
    if (state.feathers <= 0) {
      finishTurkeyRun(false);
      GR.audio.playCaughtSting();
    } else {
      state.message = reason + ' Feathers left: ' + state.feathers;
      state.messageTimer = 2;
      const keepFeathers = state.feathers;
      loadEscapeStage(state.stageIndex);
      state.feathers = keepFeathers; turkey.feathers = keepFeathers;
    }
  }
  function distanceFromTurkeyToKnifeBlade(hz) {
    const knifeSpeed = stage.difficulty ? stage.difficulty.knifeSpeed : 1.6;
    const a = Math.sin(state.time * knifeSpeed + hz.phase) * 0.9;
    const tipX = hz.x + Math.cos(a) * 104, tipY = hz.y + Math.sin(a) * 104;
    const vx = tipX - hz.x, vy = tipY - hz.y;
    const wx = turkey.x - hz.x, wy = turkey.y - hz.y;
    const t = GR.clampValueToRange((wx * vx + wy * vy) / (vx * vx + vy * vy), 0, 1);
    return GR.distanceBetweenPoints(turkey.x, turkey.y, hz.x + vx * t, hz.y + vy * t);
  }
  function stepOvenAndKnifeHazards(dt) {
    for (const hz of stage.hazards) {
      if (hz.kind === 'oven') {
        const dangerRadius = stage.difficulty ? stage.difficulty.ovenDangerRadius : 46;
        const d = GR.distanceBetweenPoints(turkey.x, turkey.y, hz.x, hz.y);
        if (d < dangerRadius) { loseFeatherAndRespawn('Too close to the oven!'); return; }
      } else if (!turkey.airborne && distanceFromTurkeyToKnifeBlade(hz) < 17) {
        loseFeatherAndRespawn('The carving knife got a feather! Jump it with Space!');
        return;
      }
    }
  }
  function awardNearMissFeedback(dt) {
    state.nearMissTimer = (state.nearMissTimer || 0) - dt;
    const fd = GR.distanceBetweenPoints(farmer.x, farmer.y, turkey.x, turkey.y);
    if ((farmer.mode === 'chase' || farmer.mode === 'corner') && fd > 34 && fd < 58 && state.nearMissTimer <= 0) {
      GR.burstTurkeyFeathers(turkey);
      state.score += 15;
      state.nearMisses += 1;
      state.message = 'Close one! +15';
      state.messageTimer = 0.9;
      state.nearMissTimer = 1.2;
      GR.audio.playTurkeyGobble();
    }
  }
  function stepTurkeyEscapeSimulation(dt) {
    state.time += dt;
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (state.caughtFlash > 0) state.caughtFlash -= dt;
    for (const l of leaves) {
      l.x += l.vx * dt; l.y += l.vy * dt; l.rot += dt;
      if (l.y > GR.H + 8) { l.y = -8; l.x = Math.random() * GR.W; }
      if (l.x > GR.W + 8) l.x = -8;
    }
    if (state.mode !== 'play') return;
    state.runTime += dt;
    state.stageTime += dt;
    const input = readKeyboardInput();
    GR.updateTurkeyMovementJumpAndHiding(turkey, input, stage, dt);
    if (input.gobble && GR.tryTurkeyGobbleLure(turkey, farmer, state)) state.gobbles += 1;
    gobbleQueued = false;
    GR.collectCornPickups(turkey, stage, state);
    if (GR.updateFarmerChaseSearchAndCorner(farmer, turkey, stage, dt, state)) { loseFeatherAndRespawn('Caught by the farmer!'); return; }
    awardNearMissFeedback(dt);
    stepOvenAndKnifeHazards(dt);
    if (state.mode !== 'play') return;
    const e = stage.exit;
    if (turkey.x > e.x - 6 && turkey.y > e.y && turkey.y < e.y + e.h) {
      state.stagesCleared += 1;
      let clearBonus = 200;
      if (!state.stageFeatherLost) clearBonus += 50;
      if (state.stageTime < 35) clearBonus += 25;
      state.score += clearBonus;
      GR.audio.playStageClearJingle();
      if (state.stageIndex >= GR.STAGES.length - 1) {
        finishTurkeyRun(true);
        GR.audio.playEscapeFanfare();
      } else {
        loadEscapeStage(state.stageIndex + 1);
      }
    }
  }
  function drawTurkeyEscapeFrame() {
    ctx.clearRect(0, 0, GR.W, GR.H);
    if (state.mode === 'title') {
      GR.renderTurkeyEscapeScene3D(state, stage, turkey, farmer, leaves);
      GR.drawTitleScreenWithBestScore(ctx, state.time, state);
      return;
    }
    GR.renderTurkeyEscapeScene3D(state, stage, turkey, farmer, leaves);
    GR.drawScoreFeathersAndAlertHud(ctx, state, stage, turkey, farmer);
    if (state.caughtFlash > 0) {
      ctx.fillStyle = 'rgba(214,58,46,' + state.caughtFlash * 0.45 + ')';
      ctx.fillRect(0, 0, GR.W, GR.H);
    }
    if (state.mode === 'pause') GR.drawPauseMenu(ctx);
    if (state.mode === 'end') GR.drawEscapedOrCaughtEndScreen(ctx, state, state.won);
  }
  // Screenshot scenes: staged, deterministic frames for the hand-in shots.
  function setupJudgeScreenshotScene(name) {
    state.time = 3.2;
    GR.camOverride = null;
    if (name === 'title') {
      restartTurkeyRun(); loadEscapeStage(0); state.mode = 'title';
      state.bestScore = Math.max(state.bestScore, 640);
      turkey.x = 430; turkey.y = 320; turkey.angle = 0.55; turkey.runPhase = 2;
      farmer.x = 690; farmer.y = 360; farmer.angle = Math.PI + 0.25; farmer.mode = 'chase'; farmer.alert = 1; farmer.runPhase = 1;
      GR.camOverride = { x: -40, y: 150, z: 300, tx: 10, ty: 22, tz: 10 };
      return;
    }
    if (name === 'end') {
      restartTurkeyRun(); loadEscapeStage(3);
      turkey.x = 860; turkey.y = 430; turkey.angle = -0.7; turkey.runPhase = 2;
      farmer.x = 600; farmer.y = 285; farmer.angle = 0.2; farmer.mode = 'patrol'; farmer.alert = 0; farmer.runPhase = 1;
      state.score = 640; state.corn = 9; state.stagesCleared = 4; state.messageTimer = 0;
      state.nearMisses = 4; state.runTime = 96;
      state.bestScore = 640; state.newBest = true;
      state.mode = 'end'; state.won = true;
      GR.camOverride = { x: 150, y: 125, z: 260, tx: 300, ty: 16, tz: 0 };
      return;
    }
    if (name === 'barn') {
      // Barn stealth: turkey hidden in hay while the farmer checks the stalls
      // and the sweeping carving knife guards the lower lane.
      restartTurkeyRun(); loadEscapeStage(1);
      turkey.x = 330; turkey.y = 420; turkey.angle = 0.8; turkey.runPhase = 1; turkey.vx = 0; turkey.vy = 0; turkey.stamina = 0.8; turkey.hidden = true;
      farmer.x = 455; farmer.y = 360; farmer.angle = 2.5; farmer.mode = 'search'; farmer.alert = 0.55; farmer.lastSeen = { x: 360, y: 410 }; farmer.runPhase = 2;
      state.score = 260; state.corn = 3; state.messageTimer = 0;
      GR.camOverride = { x: -260, y: 120, z: 270, tx: -80, ty: 12, tz: 20 };
      return;
    }
    if (name === 'yard') {
      // Farmyard stealth: turkey hidden in hay while the farmer searches nearby.
      restartTurkeyRun(); loadEscapeStage(0);
      turkey.x = 252; turkey.y = 312; turkey.angle = 0.75; turkey.runPhase = 1; turkey.vx = 0; turkey.vy = 0; turkey.stamina = 0.85; turkey.hidden = true;
      farmer.x = 355; farmer.y = 292; farmer.angle = 2.35; farmer.mode = 'search'; farmer.alert = 0.45; farmer.lastSeen = { x: 285, y: 300 }; farmer.runPhase = 2;
      state.score = 180; state.corn = 2; state.messageTimer = 0;
      GR.camOverride = { x: -300, y: 115, z: 260, tx: -120, ty: 12, tz: 10 };
      return;
    }
    // cover: dramatic 3D kitchen chase — turkey large mid-jump over the
    // sweeping knife, farmer close behind, glowing oven in frame, full HUD.
    restartTurkeyRun(); loadEscapeStage(2);
    state.time = 2.15;
    turkey.x = 545; turkey.y = 305; turkey.angle = 0.45; turkey.runPhase = 3; turkey.jumpZ = 30; turkey.airborne = true; turkey.vx = 250; turkey.vy = 120; turkey.stamina = 0.6;
    farmer.x = 395; farmer.y = 330; farmer.angle = 0.05; farmer.mode = 'chase'; farmer.alert = 1; farmer.runPhase = 2;
    state.score = 420; state.corn = 5; state.messageTimer = 0;
    GR.camOverride = { x: -5, y: 112, z: 285, tx: 75, ty: 12, tz: -20 };
  }
  if (shot) {
    document.getElementById('hint').style.display = 'none';
    for (const c of [glCanvas, canvas]) {
      c.style.position = 'fixed';
      c.style.left = '0';
      c.style.top = '0';
      c.style.border = 'none';
      c.style.width = '1280px';
      c.style.height = '720px';
    }
    glCanvas.width = 2560; glCanvas.height = 1440;
    canvas.width = 2560; canvas.height = 1440;
    ctx.setTransform(2560 / GR.W, 0, 0, 1440 / GR.H, 0, 0);
    setupJudgeScreenshotScene(shot);
    drawTurkeyEscapeFrame();
    return;
  }
  loadEscapeStage(0);
  state.mode = 'title';
  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= GR.STEP) { stepTurkeyEscapeSimulation(GR.STEP); acc -= GR.STEP; }
    drawTurkeyEscapeFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('keydown', function (ev) {
    keys[ev.code] = true;
    if (ev.code === 'Space') ev.preventDefault();
    if (ev.code === 'Enter' && (state.mode === 'title' || state.mode === 'end')) restartTurkeyRun();
    if (ev.code === 'KeyP') {
      if (state.mode === 'play') state.mode = 'pause';
      else if (state.mode === 'pause') state.mode = 'play';
    }
    if (ev.code === 'KeyM') GR.audio.toggleMute();
  });
  addEventListener('keyup', function (ev) { keys[ev.code] = false; });
  canvas.addEventListener('mousedown', function () {
    mouseDown = true;
    if (state.mode === 'title' || state.mode === 'end') restartTurkeyRun();
    else if (state.mode === 'play') gobbleQueued = true;
  });
  addEventListener('mouseup', function () { mouseDown = false; });
})();
