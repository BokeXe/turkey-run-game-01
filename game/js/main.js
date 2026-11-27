// Gobble Run — game loop, input, stage flow, hazards, screenshot scenes.
window.GR = window.GR || {};
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const glCanvas = document.getElementById('gl');
  GR.initGL(glCanvas);
  const keys = {};
  let mouseDown = false;
  const shot = new URLSearchParams(location.search).get('shot');

  const state = {
    mode: 'title', score: 0, corn: 0, stagesCleared: 0,
    stageIndex: 0, time: 0, message: '', messageTimer: 0, caughtFlash: 0
  };
  let stage = null, turkey = null, farmer = null, leaves = [];

  function loadStage(i) {
    state.stageIndex = i;
    stage = JSON.parse(JSON.stringify(GR.STAGES[i]));
    turkey = GR.makeTurkey(stage);
    turkey.feathers = state.feathers === undefined ? 3 : state.feathers;
    farmer = GR.makeFarmer(stage, i);
    state.message = stage.name;
    state.messageTimer = 2.2;
    const rnd = GR.rng(100 + i);
    leaves = [];
    for (let n = 0; n < 16; n++) {
      leaves.push({ x: rnd() * GR.W, y: rnd() * GR.H, rot: rnd() * 3, vx: 12 + rnd() * 20, vy: 14 + rnd() * 22, color: ['#d97b2f', '#e8a13c', '#c25e24'][n % 3] });
    }
  }
  function resetGame() {
    state.score = 0; state.corn = 0; state.stagesCleared = 0; state.feathers = 3;
    loadStage(0);
    state.mode = 'play';
  }
  // Keyboard state -> one input frame (mouse click starts/restarts).
  function input() {
    return {
      mx: (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0),
      my: (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0),
      sprint: !!(keys.ShiftLeft || keys.ShiftRight),
      jump: !!keys.Space
    };
  }
  function loseFeather(reason) {
    GR.burstFeathers(turkey);
    state.feathers -= 1;
    turkey.feathers = state.feathers;
    state.caughtFlash = 0.6;
    if (state.feathers <= 0) {
      state.mode = 'end'; state.won = false;
      GR.audio.caught();
    } else {
      state.message = reason + ' Feathers left: ' + state.feathers;
      state.messageTimer = 2;
      const keepFeathers = state.feathers;
      loadStage(state.stageIndex);
      state.feathers = keepFeathers; turkey.feathers = keepFeathers;
    }
  }
  function stepHazards(dt) {
    for (const hz of stage.hazards) {
      if (hz.kind === 'oven') {
        const d = GR.dist(turkey.x, turkey.y, hz.x, hz.y);
        if (d < 40) { loseFeather('Too close to the oven!'); return; }
      } else {
        const a = Math.sin(state.time * 1.6 + hz.phase) * 0.9;
        const tipX = hz.x + Math.cos(a) * 54, tipY = hz.y + Math.sin(a) * 54;
        const d = GR.dist(turkey.x, turkey.y, (hz.x + tipX) / 2, (hz.y + tipY) / 2);
        if (!turkey.airborne && d < 20 && GR.dist(turkey.x, turkey.y, hz.x, hz.y) < 60) { loseFeather('The carving knife got a feather! Jump it with Space!'); return; }
      }
    }
  }
  function step(dt) {
    state.time += dt;
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (state.caughtFlash > 0) state.caughtFlash -= dt;
    for (const l of leaves) {
      l.x += l.vx * dt; l.y += l.vy * dt; l.rot += dt;
      if (l.y > GR.H + 8) { l.y = -8; l.x = Math.random() * GR.W; }
      if (l.x > GR.W + 8) l.x = -8;
    }
    if (state.mode !== 'play') return;
    GR.updateTurkey(turkey, input(), stage, dt);
    GR.collectCorn(turkey, stage, state);
    if (GR.updateFarmer(farmer, turkey, stage, dt, state)) { loseFeather('Caught by the farmer!'); return; }
    // Near-miss feedback: farmer close but not touching earns a bonus.
    state.nearMissTimer = (state.nearMissTimer || 0) - dt;
    const fd = GR.dist(farmer.x, farmer.y, turkey.x, turkey.y);
    if (farmer.mode === 'chase' && fd > 34 && fd < 58 && state.nearMissTimer <= 0) {
      GR.burstFeathers(turkey);
      state.score += 15;
      state.message = 'Close one! +15';
      state.messageTimer = 0.9;
      state.nearMissTimer = 1.2;
      GR.audio.gobble();
    }
    stepHazards(dt);
    if (state.mode !== 'play') return;
    const e = stage.exit;
    if (turkey.x > e.x - 6 && turkey.y > e.y && turkey.y < e.y + e.h) {
      state.stagesCleared += 1;
      state.score += 200;
      GR.audio.stageClear();
      if (state.stageIndex >= GR.STAGES.length - 1) {
        state.mode = 'end'; state.won = true;
        GR.audio.win();
      } else {
        loadStage(state.stageIndex + 1);
      }
    }
  }
  function draw() {
    ctx.clearRect(0, 0, GR.W, GR.H);
    if (state.mode === 'title') {
      GR.render3D(state, stage, turkey, farmer, leaves);
      GR.drawTitle(ctx, state.time);
      return;
    }
    GR.render3D(state, stage, turkey, farmer, leaves);
    GR.drawHud(ctx, state, stage, turkey, farmer);
    if (state.caughtFlash > 0) {
      ctx.fillStyle = 'rgba(214,58,46,' + state.caughtFlash * 0.45 + ')';
      ctx.fillRect(0, 0, GR.W, GR.H);
    }
    if (state.mode === 'pause') GR.drawPause(ctx);
    if (state.mode === 'end') GR.drawEnd(ctx, state, state.won);
  }
  // Screenshot scenes: staged, deterministic frames for the hand-in shots.
  function setupShot(name) {
    state.time = 3.2;
    GR.camOverride = null;
    if (name === 'title') {
      resetGame(); loadStage(0); state.mode = 'title';
      turkey.x = 430; turkey.y = 320; turkey.angle = 0.3; turkey.runPhase = 2;
      farmer.x = 620; farmer.y = 300; farmer.angle = Math.PI + 0.3; farmer.mode = 'chase'; farmer.runPhase = 1;
      GR.camOverride = { x: -40, y: 150, z: 300, tx: 10, ty: 22, tz: 10 };
      return;
    }
    if (name === 'end') {
      resetGame(); loadStage(3);
      turkey.x = 830; turkey.y = 270; turkey.angle = 0; turkey.runPhase = 2;
      farmer.x = 560; farmer.y = 300; farmer.angle = 0.2; farmer.mode = 'search'; farmer.runPhase = 1;
      state.score = 640; state.corn = 9; state.stagesCleared = 4; state.messageTimer = 0;
      state.mode = 'end'; state.won = true;
      GR.camOverride = { x: 210, y: 130, z: 230, tx: 320, ty: 16, tz: 0 };
      return;
    }
    if (name === 'yard') {
      // Farmyard chase: turkey sprinting past hay and fences, farmer behind.
      resetGame(); loadStage(0);
      turkey.x = 465; turkey.y = 335; turkey.angle = 0.1; turkey.runPhase = 3; turkey.vx = 240; turkey.stamina = 0.7;
      farmer.x = 350; farmer.y = 305; farmer.angle = 0.05; farmer.mode = 'chase'; farmer.alert = 1; farmer.runPhase = 2;
      state.score = 180; state.corn = 2; state.messageTimer = 0;
      GR.camOverride = { x: -160, y: 125, z: 240, tx: 40, ty: 14, tz: 10 };
      return;
    }
    // cover: dramatic 3D kitchen chase — turkey large mid-jump over the
    // sweeping knife, farmer close behind, glowing oven in frame, full HUD.
    resetGame(); loadStage(2);
    turkey.x = 545; turkey.y = 278; turkey.angle = 0.12; turkey.runPhase = 3; turkey.jumpZ = 30; turkey.airborne = true; turkey.vx = 250; turkey.stamina = 0.6;
    farmer.x = 408; farmer.y = 292; farmer.angle = 0.06; farmer.mode = 'chase'; farmer.alert = 1; farmer.runPhase = 2;
    state.score = 420; state.corn = 5; state.messageTimer = 0;
    GR.camOverride = { x: -55, y: 92, z: 205, tx: 75, ty: 15, tz: 0 };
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
    glCanvas.width = 1280; glCanvas.height = 720;
    setupShot(shot);
    draw();
    return;
  }
  loadStage(0);
  state.mode = 'title';
  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= GR.STEP) { step(GR.STEP); acc -= GR.STEP; }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('keydown', function (ev) {
    keys[ev.code] = true;
    if (ev.code === 'Space') ev.preventDefault();
    if (ev.code === 'Enter' && (state.mode === 'title' || state.mode === 'end')) resetGame();
    if (ev.code === 'KeyP') {
      if (state.mode === 'play') state.mode = 'pause';
      else if (state.mode === 'pause') state.mode = 'play';
    }
    if (ev.code === 'KeyM') GR.audio.toggleMute();
  });
  addEventListener('keyup', function (ev) { keys[ev.code] = false; });
  canvas.addEventListener('mousedown', function () {
    mouseDown = true;
    if (state.mode === 'title' || state.mode === 'end') resetGame();
  });
  addEventListener('mouseup', function () { mouseDown = false; });
})();
