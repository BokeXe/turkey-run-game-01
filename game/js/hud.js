// HUD overlay (2D canvas over the 3D scene): chunky panels, big numerals,
// feather lives, stamina and alert meters, combo and dog/net warnings;
// title / pause / end screens.
window.GR = window.GR || {};
GR.drawHudPanel = function (ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(38,20,7,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.62)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 2);
  ctx.lineTo(x + w - 10, y + 2);
  ctx.stroke();
};
GR.drawFarmerAlertFeedback = function (ctx, farmer) {
  let label = '';
  let fill = 'rgba(120,24,14,0.9)';
  if (farmer.mode === 'chase') label = 'SPOTTED!';
  else if (farmer.mode === 'corner') { label = 'CUT OFF!'; fill = 'rgba(128,62,10,0.92)'; }
  else if (farmer.mode === 'suspicious') { label = 'SUSPICIOUS'; fill = 'rgba(128,74,10,0.92)'; }
  else if (farmer.mode === 'investigate') { label = 'HEARD GOBBLE'; fill = 'rgba(92,58,12,0.9)'; }
  else if (farmer.mode === 'search') { label = 'SEARCHING...'; fill = 'rgba(92,58,12,0.9)'; }
  if (!label) return;
  GR.drawHudPanel(ctx, GR.W / 2 - 82, 76, 164, 30, fill);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(label, GR.W / 2, 97);
  ctx.textAlign = 'left';
};
GR.drawHiddenTurkeyFeedback = function (ctx, turkey) {
  if (!turkey.hidden) return;
  GR.drawHudPanel(ctx, GR.W / 2 - 92, 112, 184, 30, 'rgba(42,82,24,0.92)');
  ctx.fillStyle = '#eaffd8'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('HIDDEN IN COVER', GR.W / 2, 133);
  ctx.textAlign = 'left';
};
GR.drawDogAndNetWarningFeedback = function (ctx, state, turkey, farmer, dog) {
  let label = '';
  let fill = 'rgba(92,58,12,0.92)';
  if (turkey.netSlowTimer > 0) { label = 'NETTED!'; fill = 'rgba(120,24,14,0.92)'; }
  else if (farmer.net && farmer.net.state === 'flying') { label = 'NET INCOMING!'; fill = 'rgba(128,62,10,0.92)'; }
  else if (dog && dog.barkPulse > 0) { label = 'DOG BARKING!'; fill = 'rgba(128,62,10,0.92)'; }
  else if (dog && dog.mode === 'sniff') label = 'DOG HAS YOUR SCENT';
  if (!label) return;
  const y = turkey.hidden ? 148 : 112;
  GR.drawHudPanel(ctx, GR.W / 2 - 105, y, 210, 30, fill);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(label, GR.W / 2, y + 21);
  ctx.textAlign = 'left';
};
GR.drawNearMissComboFeedback = function (ctx, state) {
  if (!state.combo || state.combo < 2) return;
  GR.drawHudPanel(ctx, 12, 76, 196, 34, 'rgba(122,58,8,0.92)');
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('COMBO x' + state.combo, 26, 99);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(140, 88, 56, 8);
  ctx.fillStyle = '#ffb35c';
  ctx.fillRect(140, 88, 56 * GR.clampValueToRange(state.comboTimer / 4, 0, 1), 8);
};
GR.drawScoreFeathersAndAlertHud = function (ctx, state, stage, turkey, farmer, dog) {
  ctx.textAlign = 'left';
  // Score panel
  GR.drawHudPanel(ctx, 12, 10, 196, 58);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia';
  ctx.fillText('SCORE', 26, 32);
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 30px Georgia';
  ctx.fillText(String(state.score), 26, 60);
  // Corn panel
  GR.drawHudPanel(ctx, 218, 10, 128, 58);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.ellipse(240, 40, 9, 14, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d8f3a';
  ctx.beginPath(); ctx.ellipse(233, 50, 6, 9, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 28px Georgia';
  ctx.fillText(String(state.corn), 260, 52);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13px Georgia';
  ctx.fillText('CORN', 260, 30);
  if (state.goldenCorn > 0) {
    ctx.fillStyle = '#ffe873'; ctx.font = 'bold 15px Georgia';
    ctx.fillText('★' + state.goldenCorn, 308, 52);
  }
  // Stage panel
  GR.drawHudPanel(ctx, 356, 10, 248, 58);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13px Georgia';
  ctx.fillText('STAGE ' + (state.stageIndex + 1) + ' / 4 · ' + (stage.difficulty ? stage.difficulty.label.toUpperCase() : ''), 370, 30);
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 19px Georgia';
  ctx.fillText(stage.name.replace(/^Stage \d+: /, ''), 370, 55);
  // Feathers (lives)
  GR.drawHudPanel(ctx, 614, 10, 150, 58);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13px Georgia';
  ctx.fillText('FEATHERS', 628, 30);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < turkey.feathers ? '#e8c85a' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(640 + i * 30, 50, 8, 13, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,55,15,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(636 + i * 30, 60); ctx.lineTo(645 + i * 30, 40); ctx.stroke();
  }
  // Stamina + alert
  GR.drawHudPanel(ctx, 774, 10, 174, 58);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13px Georgia';
  ctx.fillText('SPRINT', 788, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(788, 33, 146, 9);
  ctx.fillStyle = turkey.stamina > 0.25 ? '#7dc85a' : '#e05a3a';
  ctx.fillRect(788, 33, 146 * turkey.stamina, 9);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('ALERT', 788, 56);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(848, 47, 86, 9);
  ctx.fillStyle = farmer.mode === 'chase' ? '#ff5032' : '#ffb35c';
  ctx.fillRect(848, 47, 86 * farmer.alert, 9);
  GR.drawFarmerAlertFeedback(ctx, farmer);
  GR.drawHiddenTurkeyFeedback(ctx, turkey);
  GR.drawDogAndNetWarningFeedback(ctx, state, turkey, farmer, dog);
  GR.drawNearMissComboFeedback(ctx, state);
  GR.drawEscapeRouteAndDinnerBellHud(ctx, state, stage, turkey);
  if (state.messageTimer > 0) {
    ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center';
    const w = Math.max(360, ctx.measureText(state.message).width + 60);
    GR.drawHudPanel(ctx, GR.W / 2 - w / 2, 104, w, 44, 'rgba(58,30,10,0.9)');
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(state.message, GR.W / 2, 134);
    ctx.textAlign = 'left';
  }
};
GR.drawTitleScreenWithBestScore = function (ctx, time, state) {
  ctx.textAlign = 'center';
  // Logo with layered shadow for a chunky game-title read.
  ctx.font = 'bold 84px Georgia';
  ctx.fillStyle = 'rgba(60,26,6,0.85)';
  ctx.fillText('GOBBLE RUN', GR.W / 2 + 4, 124);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('GOBBLE RUN', GR.W / 2, 118);
  ctx.font = 'bold 30px Georgia';
  ctx.fillStyle = 'rgba(60,26,6,0.85)';
  ctx.fillText('The Great Thanksgiving Escape', GR.W / 2 + 2, 160);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('The Great Thanksgiving Escape', GR.W / 2, 158);
  GR.drawHudPanel(ctx, GR.W / 2 - 330, 178, 660, 42, 'rgba(38,20,7,0.82)');
  ctx.font = '17px Georgia'; ctx.fillStyle = '#ffe9bd';
  ctx.fillText('Thanksgiving is tomorrow. The oven is on. You are the turkey — run!', GR.W / 2, 205);
  GR.drawHudPanel(ctx, GR.W / 2 - 380, 452, 760, 40, 'rgba(38,20,7,0.82)');
  ctx.font = 'bold 15px Georgia'; ctx.fillStyle = '#fff3d6';
  ctx.fillText('Move WASD · Sprint Shift · Jump Space · Gobble E · Hide in hay · Bounce pumpkins', GR.W / 2, 470);
  ctx.font = 'bold 14px Georgia'; ctx.fillStyle = '#ffd98a';
  ctx.fillText('Best score: ' + (state ? state.bestScore || 0 : 0), GR.W / 2, 487);
  ctx.font = 'bold 24px Georgia'; ctx.fillStyle = '#fff3d6';
  if (Math.sin(time * 3) > -0.3) ctx.fillText('Press ENTER or click to start', GR.W / 2, 522);
};
GR.drawEscapedOrCaughtEndScreen = function (ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(34,58,18,0.32)' : 'rgba(70,20,12,0.42)';
  ctx.fillRect(0, 0, GR.W, GR.H);
  // Results sit on the left so the turkey stays in full view on the right.
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px Georgia';
  ctx.fillStyle = 'rgba(40,18,4,0.85)';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', 254, 132);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', 250, 126);
  GR.drawHudPanel(ctx, 40, 152, 420, 238, 'rgba(38,20,7,0.88)');
  ctx.font = '18px Georgia'; ctx.fillStyle = '#ffe9bd';
  ctx.fillText(won ? 'The turkey reached the woods.' : 'The farmer wins this Thanksgiving.', 250, 186);
  ctx.fillText(won ? 'Dinner is cancelled.' : 'The oven wins this round.', 250, 210);
  ctx.font = 'bold 32px Georgia'; ctx.fillStyle = '#fff3d6';
  ctx.fillText('Final score: ' + state.score, 250, 252);
  ctx.font = 'bold 20px Georgia'; ctx.fillStyle = '#ffd98a';
  ctx.fillText((state.newBest ? 'New best score: ' : 'Best score: ') + (state.bestScore || 0), 250, 282);
  ctx.font = '18px Georgia'; ctx.fillStyle = '#ffe9bd';
  ctx.fillText('Corn: ' + state.corn + '   ·   Golden: ' + (state.goldenCorn || 0), 250, 314);
  ctx.fillText('Stages cleared: ' + state.stagesCleared + ' of 4   ·   Bells beaten: ' + (state.bellsBeaten || 0), 250, 340);
  ctx.fillText('Near misses: ' + (state.nearMisses || 0) + '   ·   Best combo: x' + (state.bestCombo || 0), 250, 366);
  ctx.font = 'bold 21px Georgia'; ctx.fillStyle = '#fff3d6';
  ctx.fillText('Press ENTER or click to play again', 250, 440);
  ctx.textAlign = 'left';
};
GR.drawPauseMenu = function (ctx) {
  ctx.fillStyle = 'rgba(30,16,5,0.55)'; ctx.fillRect(0, 0, GR.W, GR.H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 46px Georgia';
  ctx.fillText('PAUSED', GR.W / 2, 262);
  ctx.font = '18px Georgia';
  ctx.fillText('Press P to resume', GR.W / 2, 300);
};
