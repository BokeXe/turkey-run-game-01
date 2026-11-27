// All drawing: autumn grounds, props, hazards, characters, leaves.
window.GR = window.GR || {};
GR.drawGround = function (ctx, stage, time) {
  const C = GR.COLORS;
  if (stage.ground === 'kitchen') {
    ctx.fillStyle = '#e8d9b8'; ctx.fillRect(0, 0, GR.W, GR.H);
    ctx.strokeStyle = 'rgba(160,120,70,0.35)'; ctx.lineWidth = 2;
    for (let x = 0; x < GR.W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GR.H); ctx.stroke(); }
    for (let y = 0; y < GR.H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(GR.W, y); ctx.stroke(); }
    ctx.fillStyle = '#c94f38'; ctx.fillRect(330, 230, 300, 90);
    ctx.fillStyle = '#e8a13c'; ctx.fillRect(345, 243, 270, 64);
  } else if (stage.ground === 'barn') {
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(0, 0, GR.W, GR.H);
    ctx.strokeStyle = 'rgba(70,40,15,0.5)'; ctx.lineWidth = 3;
    for (let y = 40; y < GR.H; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(GR.W, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(232,200,90,0.25)';
    ctx.beginPath(); ctx.ellipse(480, 300, 260, 90, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, GR.H);
    g.addColorStop(0, stage.ground === 'woods' ? '#a8762e' : C.grass);
    g.addColorStop(1, C.grassDark);
    ctx.fillStyle = g; ctx.fillRect(0, 0, GR.W, GR.H);
    ctx.fillStyle = C.dirt;
    ctx.beginPath(); ctx.ellipse(480, 290, 330, 70, 0, 0, Math.PI * 2); ctx.fill();
    const rnd = GR.rng(7);
    ctx.fillStyle = 'rgba(217,123,47,0.5)';
    for (let i = 0; i < 46; i++) {
      ctx.beginPath(); ctx.ellipse(rnd() * GR.W, rnd() * GR.H, 5, 2.5, rnd() * 3, 0, Math.PI * 2); ctx.fill();
    }
    if (stage.ground === 'woods') {
      for (let i = 0; i < 7; i++) {
        const x = 60 + i * 135, y = 52;
        ctx.fillStyle = '#5d3a17'; ctx.fillRect(x - 5, y, 10, 26);
        ctx.fillStyle = '#c25e24';
        ctx.beginPath(); ctx.arc(x, y - 8, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e08a35';
        ctx.beginPath(); ctx.arc(x - 8, y - 14, 15, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
};
GR.drawObstacle = function (ctx, o) {
  const C = GR.COLORS;
  if (o.kind === 'fence') {
    ctx.fillStyle = C.fence; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#96682c';
    const horiz = o.w > o.h;
    const n = Math.floor((horiz ? o.w : o.h) / 22);
    for (let i = 0; i <= n; i++) {
      if (horiz) ctx.fillRect(o.x + i * 22, o.y - 3, 7, o.h + 6);
      else ctx.fillRect(o.x - 3, o.y + i * 22, o.w + 6, 7);
    }
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#b07c3a'; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 3; ctx.strokeRect(o.x, o.y, o.w, o.h);
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.w, o.y + o.h); ctx.stroke();
  } else if (o.kind === 'stall') {
    ctx.fillStyle = '#7a4a1e'; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#96682c'; ctx.fillRect(o.x, o.y, o.w, 8);
  } else { // counter
    ctx.fillStyle = '#f3e6c8'; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#b8452e'; ctx.fillRect(o.x, o.y + o.h - 8, o.w, 8);
    ctx.strokeStyle = '#9a6a33'; ctx.lineWidth = 2; ctx.strokeRect(o.x, o.y, o.w, o.h);
  }
};
GR.drawHide = function (ctx, h, active) {
  if (h.kind === 'hay') {
    ctx.fillStyle = GR.COLORS.hay;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a13c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.3, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = GR.COLORS.bush;
    for (const [dx, dy, r] of [[-14, 6, 18], [12, 8, 20], [0, -10, 22], [-6, 14, 16], [16, -4, 15]]) {
      ctx.beginPath(); ctx.arc(h.x + dx, h.y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d97b2f';
    ctx.beginPath(); ctx.arc(h.x - 8, h.y - 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(h.x + 10, h.y + 4, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (active) {
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
};
GR.drawCorn = function (ctx, c, time) {
  if (c.taken) return;
  const bob = Math.sin(time * 3 + c.x) * 2;
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.ellipse(c.x, c.y + bob, 7, 11, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d8f3a';
  ctx.beginPath(); ctx.ellipse(c.x - 6, c.y + 7 + bob, 5, 8, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(c.x, c.y + bob, 14, 0, Math.PI * 2); ctx.stroke();
};
GR.drawHazard = function (ctx, hz, time) {
  if (hz.kind === 'oven') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    ctx.fillStyle = 'rgba(255,122,42,' + (0.16 + pulse * 0.12) + ')';
    ctx.beginPath(); ctx.arc(hz.x, hz.y, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = GR.COLORS.oven; ctx.fillRect(hz.x - 34, hz.y - 30, 68, 60);
    ctx.fillStyle = GR.COLORS.ovenGlow; ctx.fillRect(hz.x - 22, hz.y - 8, 44, 26);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(hz.x - 22, hz.y + 8, 44, 4);
    ctx.fillStyle = '#222'; ctx.fillRect(hz.x - 26, hz.y - 24, 52, 6);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('OVEN', hz.x, hz.y + 46);
  } else { // knife trap: sweeping carving knife
    const a = Math.sin(time * 1.6 + hz.phase) * 0.9;
    ctx.strokeStyle = 'rgba(200,60,40,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hz.x, hz.y, 54, -0.9, 0.9); ctx.stroke();
    ctx.save();
    ctx.translate(hz.x, hz.y); ctx.rotate(a);
    ctx.fillStyle = '#d9dee6';
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(54, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b3a12'; ctx.fillRect(-14, -3, 14, 6);
    ctx.restore();
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath(); ctx.arc(hz.x, hz.y, 6, 0, Math.PI * 2); ctx.fill();
  }
};
GR.drawExit = function (ctx, stage, time) {
  const e = stage.exit;
  const glow = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.fillStyle = 'rgba(125,200,90,' + (0.35 + glow * 0.25) + ')';
  ctx.fillRect(e.x, e.y, e.w, e.h);
  ctx.strokeStyle = '#3f7a26'; ctx.lineWidth = 3; ctx.strokeRect(e.x, e.y, e.w, e.h);
  ctx.save();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#274d16'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(e.label, 0, 4);
  ctx.restore();
};
GR.drawTurkey = function (ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(2, 12, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -(t.jumpZ || 0)); // airborne hop lifts the body, shadow stays
  ctx.rotate(t.angle);
  // Tail fan
  ctx.fillStyle = GR.COLORS.turkeyTail;
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.rotate(i * 0.32);
    ctx.beginPath(); ctx.ellipse(-17, 0, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Legs (animated)
  ctx.strokeStyle = '#e08a35'; ctx.lineWidth = 2.5;
  const lp = Math.sin(t.runPhase) * 6;
  ctx.beginPath(); ctx.moveTo(-2, 6); ctx.lineTo(-2 + lp, 13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-2 - lp, -13); ctx.stroke();
  // Body
  ctx.fillStyle = GR.COLORS.turkeyBody;
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8763e';
  ctx.beginPath(); ctx.ellipse(-1, -4, 9, 4.5, -0.3, 0, Math.PI * 2); ctx.fill();
  // Head + beak + wattle
  ctx.fillStyle = '#c9d6e8';
  ctx.beginPath(); ctx.arc(15, 0, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2a230';
  ctx.beginPath(); ctx.moveTo(20, -2.5); ctx.lineTo(27, 0); ctx.lineTo(20, 2.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d63a2e';
  ctx.beginPath(); ctx.ellipse(17, 5, 2.5, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(16.5, -2, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (t.hidden) {
    ctx.fillStyle = 'rgba(255,243,214,0.95)'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('hidden', t.x, t.y - 26);
  }
};
GR.drawFarmer = function (ctx, f, time) {
  // Vision cone
  ctx.save();
  ctx.translate(f.x, f.y); ctx.rotate(f.angle);
  const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, f.visionRange);
  const hot = f.mode === 'chase';
  grad.addColorStop(0, hot ? 'rgba(255,80,50,0.30)' : 'rgba(255,220,120,0.26)');
  grad.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.arc(0, 0, f.visionRange, -f.visionHalfAngle, f.visionHalfAngle);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(2, 13, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(f.angle);
  const lp = Math.sin(f.runPhase) * 5;
  ctx.strokeStyle = '#3a4a6b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-3, 6); ctx.lineTo(-3 + lp, 13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(-3 - lp, -13); ctx.stroke();
  ctx.fillStyle = GR.COLORS.farmerShirt;
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a3324';
  ctx.beginPath(); ctx.ellipse(-2, 0, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Pitchfork
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(26, 14); ctx.stroke();
  ctx.strokeStyle = '#c9d2de'; ctx.lineWidth = 2;
  for (const dy of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(26, 14 + dy); ctx.lineTo(34, 14 + dy); ctx.stroke(); }
  // Head + hat
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(10, 0, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GR.COLORS.farmerHat;
  ctx.beginPath(); ctx.ellipse(10, 0, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b45e';
  ctx.beginPath(); ctx.arc(10, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (f.mode === 'chase') {
    ctx.fillStyle = '#d63a2e'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('!', f.x, f.y - 26);
  } else if (f.mode === 'search') {
    ctx.fillStyle = '#e08a35'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('?', f.x, f.y - 26);
  }
};
GR.drawLeaves = function (ctx, leaves) {
  for (const l of leaves) {
    ctx.save();
    ctx.translate(l.x, l.y); ctx.rotate(l.rot);
    ctx.fillStyle = l.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
};
