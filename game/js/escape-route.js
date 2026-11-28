// Escape route and dinner-bell pressure: the run always shows where
// freedom is, and lingering too long makes the farmer and dog quicker.
window.GR = window.GR || {};
GR.ESCAPE_ROUTE_LABELS = ['YARD', 'BARN', 'KITCHEN', 'WOODS'];
GR.dinnerBellParSeconds = function (stage) {
  if (stage && stage.difficulty && stage.difficulty.parSeconds) return stage.difficulty.parSeconds;
  return 40;
};
GR.dinnerBellSecondsRemaining = function (state, stage) {
  const left = GR.dinnerBellParSeconds(stage) - (state ? state.stageTime || 0 : 0);
  return Math.max(0, Math.ceil(left));
};
GR.updateDinnerBellPressure = function (state, stage, farmer, dog) {
  if (!state || !stage || state.bellRung) return false;
  if ((state.stageTime || 0) < GR.dinnerBellParSeconds(stage)) return false;
  state.bellRung = true;
  if (farmer) farmer.bellSpeedBoost = 1.08;
  if (dog) dog.bellSpeedBoost = 1.05;
  state.message = 'Dinner bell! The farmer speeds up!';
  state.messageTimer = 1.4;
  GR.audio.playDinnerBellChime();
  return true;
};
GR.escapeExitDistance = function (turkey, stage) {
  const e = stage.exit;
  return Math.round(GR.distanceBetweenPoints(turkey.x, turkey.y, e.x + e.w / 2, e.y + e.h / 2));
};
GR.escapeRouteMarkerIsBlocked = function (stage, x, y) {
  for (const o of stage.obstacles) {
    if (x > o.x - 10 && x < o.x + o.w + 10 && y > o.y - 10 && y < o.y + o.h + 10) return true;
  }
  return false;
};
GR.drawEscapeRouteTrail3D = function (state, stage, turkey, time) {
  if (!state || !stage || !turkey || state.mode !== 'play' || !GR.gl) return;
  const e = stage.exit;
  const tx = e.x + e.w / 2;
  const ty = e.y + e.h / 2;
  const dx = tx - turkey.x;
  const dy = ty - turkey.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 70) return;
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;
  const angle = Math.atan2(dy, dx);
  const gl = GR.gl;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  for (let i = 1; i <= 7; i++) {
    const d = 58 + i * 48;
    if (d > dist - 34) break;
    const x = turkey.x + ux * d;
    const y = turkey.y + uy * d;
    if (GR.escapeRouteMarkerIsBlocked(stage, x, y)) continue;
    const pulse = 0.62 + 0.24 * Math.sin(time * 5 - i * 0.8);
    for (const side of [-1, 1]) {
      const cx = x + px * side * 7;
      const cy = y + py * side * 7;
      GR.drawGeo(
        GR.geo.quad,
        GR.mModel(GR.wx(cx), 2.9, GR.wz(cy), -(angle + side * 0.55), 34, 1, 10),
        [0.55, 0.95, 0.38],
        0.9,
        null,
        0,
        pulse,
        1
      );
    }
  }
  GR.drawGeo(
    GR.geo.box,
    GR.mModel(GR.wx(tx), 44, GR.wz(ty), 0, 18, 88, 18),
    [0.55, 0.95, 0.40],
    1.1,
    null,
    0,
    0.20,
    1
  );
  gl.depthMask(true);
  gl.disable(gl.BLEND);
};
GR.drawEscapeRouteAndDinnerBellHud = function (ctx, state, stage, turkey) {
  if (!stage || !turkey) return;
  GR.drawHudPanel(ctx, 120, 498, 720, 34, 'rgba(38,20,7,0.84)');
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('ROUTE', 136, 520);
  for (let i = 0; i < GR.ESCAPE_ROUTE_LABELS.length; i++) {
    const x = 205 + i * 88;
    const done = i < state.stageIndex;
    const current = i === state.stageIndex;
    ctx.fillStyle = done ? '#7dc85a' : current ? '#ffb35c' : 'rgba(255,243,214,0.38)';
    ctx.beginPath();
    ctx.arc(x, 515, current ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = current ? 'bold 13px Georgia' : 'bold 12px Georgia';
    ctx.fillStyle = current ? '#fff3d6' : done ? '#c9f0b8' : 'rgba(255,243,214,0.62)';
    ctx.fillText(GR.ESCAPE_ROUTE_LABELS[i], x + 12, 520);
    if (i < GR.ESCAPE_ROUTE_LABELS.length - 1) {
      ctx.strokeStyle = 'rgba(255,214,140,0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 62, 515);
      ctx.lineTo(x + 80, 515);
      ctx.stroke();
    }
  }
  const e = stage.exit;
  const angle = Math.atan2(e.y + e.h / 2 - turkey.y, e.x + e.w / 2 - turkey.x);
  const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
  const arrow = arrows[(Math.round(angle / (Math.PI / 4)) + 8) % 8];
  ctx.font = 'bold 14px Georgia';
  ctx.fillStyle = '#c9f0b8';
  ctx.fillText('EXIT ' + arrow + ' ' + GR.escapeExitDistance(turkey, stage), 562, 520);
  if (state.bellRung) {
    ctx.fillStyle = '#ff8a70';
    ctx.fillText('BELL RUNG!', 680, 520);
  } else {
    const left = GR.dinnerBellSecondsRemaining(state, stage);
    const clock = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    ctx.fillStyle = left <= 8 ? '#ff8a70' : '#ffd98a';
    ctx.fillText('BELL ' + clock, 688, 520);
  }
};
