// HUD bar and full-screen overlays (title, pause, caught, escaped).
window.GR = window.GR || {};
GR.drawHud = function (ctx, state, stage, turkey, farmer) {
  ctx.fillStyle = 'rgba(42,22,8,0.88)';
  ctx.fillRect(0, 0, GR.W, 44);
  ctx.fillStyle = GR.COLORS.cream;
  ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('Score ' + state.score, 14, 28);
  ctx.fillText('Corn ' + state.corn, 130, 28);
  ctx.font = '14px Georgia';
  ctx.fillText(stage.name, 230, 28);
  // Feathers (lives)
  ctx.font = 'bold 14px Georgia';
  ctx.fillText('Feathers', 560, 28);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < turkey.feathers ? '#e8c85a' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(642 + i * 20, 22, 6, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  // Stamina
  ctx.fillStyle = GR.COLORS.cream; ctx.font = 'bold 14px Georgia';
  ctx.fillText('Sprint', 714, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(766, 16, 80, 10);
  ctx.fillStyle = turkey.stamina > 0.25 ? '#7dc85a' : '#e05a3a';
  ctx.fillRect(766, 16, 80 * turkey.stamina, 10);
  // Alert meter
  ctx.fillStyle = GR.COLORS.cream;
  ctx.fillText('Alert', 858, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(902, 16, 46, 10);
  ctx.fillStyle = farmer.mode === 'chase' ? '#ff5032' : '#ffb35c';
  ctx.fillRect(902, 16, 46 * farmer.alert, 10);
  if (state.messageTimer > 0) {
    ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(42,22,8,0.75)';
    ctx.fillRect(GR.W / 2 - 210, 58, 420, 36);
    ctx.fillStyle = GR.COLORS.cream;
    ctx.fillText(state.message, GR.W / 2, 83);
  }
};
GR.drawTitle = function (ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GR.H);
  g.addColorStop(0, '#ffd98a'); g.addColorStop(0.6, '#ffb35c'); g.addColorStop(1, '#e07b35');
  ctx.fillStyle = g; ctx.fillRect(0, 0, GR.W, GR.H);
  ctx.fillStyle = '#a53a2a'; ctx.fillRect(90, 300, 240, 150);
  ctx.fillStyle = '#6e2a1e';
  ctx.beginPath(); ctx.moveTo(70, 300); ctx.lineTo(210, 225); ctx.lineTo(350, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(185, 360, 50, 90);
  ctx.strokeStyle = '#6e2a1e'; ctx.lineWidth = 3; ctx.strokeRect(185, 360, 50, 90);
  ctx.fillStyle = '#7a4a1e';
  for (let x = 420; x < 920; x += 46) ctx.fillRect(x, 408, 8, 42);
  ctx.fillRect(420, 420, 500, 7);
  const turkey = { x: 560, y: 400, angle: 0, runPhase: time * 8, hidden: false };
  GR.drawTurkey(ctx, turkey, time);
  const farmer = { x: 760, y: 400, angle: Math.PI, runPhase: time * 7, mode: 'chase', visionRange: 120, visionHalfAngle: 0.62 };
  GR.drawFarmer(ctx, farmer, time);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2c0c';
  ctx.font = 'bold 64px Georgia';
  ctx.fillText('GOBBLE RUN', GR.W / 2, 130);
  ctx.font = 'bold 26px Georgia';
  ctx.fillText('The Great Thanksgiving Escape', GR.W / 2, 170);
  ctx.font = '17px Georgia'; ctx.fillStyle = '#6b3a12';
  ctx.fillText('Thanksgiving is tomorrow. The farmer has the oven on. You are the turkey.', GR.W / 2, 205);
  ctx.fillText('Cross 4 stages, hide in hay and bushes, grab corn, reach the woods.', GR.W / 2, 230);
  ctx.font = 'bold 15px Georgia'; ctx.fillStyle = '#5d2c0c';
  ctx.fillText('Move WASD/arrows · Sprint Shift · Jump Space · Hide in hay · Pause P', GR.W / 2, 468);
  ctx.font = 'bold 20px Georgia'; ctx.fillStyle = '#5d2c0c';
  if (Math.sin(time * 3) > -0.3) ctx.fillText('Press ENTER or click to start', GR.W / 2, 500);
};
GR.drawEnd = function (ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(58,92,32,0.88)' : 'rgba(90,30,20,0.9)';
  ctx.fillRect(0, 0, GR.W, GR.H);
  ctx.textAlign = 'center'; ctx.fillStyle = GR.COLORS.cream;
  ctx.font = 'bold 52px Georgia';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', GR.W / 2, 190);
  ctx.font = '20px Georgia';
  ctx.fillText(won ? 'The turkey reached the woods. Dinner is cancelled.' : 'The farmer wins this Thanksgiving.', GR.W / 2, 235);
  ctx.font = 'bold 24px Georgia';
  ctx.fillText('Final score: ' + state.score + '   Corn: ' + state.corn, GR.W / 2, 300);
  ctx.font = '18px Georgia';
  ctx.fillText('Stages cleared: ' + state.stagesCleared + ' of 4', GR.W / 2, 335);
  ctx.font = 'bold 20px Georgia';
  ctx.fillText('Press ENTER or click to play again', GR.W / 2, 420);
};
GR.drawPause = function (ctx) {
  ctx.fillStyle = 'rgba(42,22,8,0.7)'; ctx.fillRect(0, 0, GR.W, GR.H);
  ctx.textAlign = 'center'; ctx.fillStyle = GR.COLORS.cream;
  ctx.font = 'bold 40px Georgia';
  ctx.fillText('PAUSED', GR.W / 2, 260);
  ctx.font = '17px Georgia';
  ctx.fillText('Press P to resume', GR.W / 2, 300);
};
