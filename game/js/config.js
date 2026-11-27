// Gobble Run — shared constants and tiny helpers.
window.GR = window.GR || {};
GR.W = 960;
GR.H = 540;
GR.STEP = 1 / 120; // fixed simulation timestep (seconds)
GR.BEST_SCORE_STORAGE_KEY = 'gobbleRunBestScore';

GR.clampValueToRange = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
GR.distanceBetweenPoints = function (ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
};
GR.angleFromPointToPoint = function (ax, ay, bx, by) { return Math.atan2(by - ay, bx - ax); };
GR.shortestAngleDifference = function (a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};
// Deterministic PRNG so scenes and screenshots are reproducible.
GR.makeSeededSceneRandom = function (seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
GR.COLORS = {
  skyTop: '#ffd98a', skyLow: '#ffb35c',
  grass: '#c98f3d', grassDark: '#b57e30',
  dirt: '#9a6a33', fence: '#7a4a1e',
  barnRed: '#a53a2a', barnRoof: '#6e2a1e',
  hay: '#e8c85a', bush: '#7d8f3a', leaf: '#d97b2f',
  turkeyBody: '#8a5a2b', turkeyTail: '#5d3a17',
  farmerShirt: '#b8452e', farmerHat: '#e8d28a',
  oven: '#4a4a52', ovenGlow: '#ff7a2a',
  ink: '#3a2110', cream: '#fff3d6'
};
