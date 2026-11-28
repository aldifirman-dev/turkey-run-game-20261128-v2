import { TUNING } from './config.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createFarmer() {
  return {
    mode: 'CHASE',
    gap: TUNING.farmerStartGap,
    lunge: 0,
    searchTime: 0,
    searchDirection: 1,
    searchAnchorX: 0,
    cornerWarning: 0,
    catchFlash: 0,
  };
}

export function beginSearch(farmer, spotX) {
  farmer.mode = 'SEARCH';
  farmer.searchTime = 0;
  farmer.searchDirection = 1;
  farmer.searchAnchorX = spotX;
  farmer.lunge = 0;
  farmer.cornerWarning = 0;
}

export function endSearch(farmer) {
  farmer.mode = 'CHASE';
  farmer.gap = Math.max(farmer.gap, 185);
  farmer.lunge = 0;
  farmer.catchFlash = 0;
}

export function updateFarmer(farmer, state, dt, controls, movementPx) {
  farmer.cornerWarning = Math.max(0, farmer.cornerWarning - dt);
  farmer.catchFlash = Math.max(0, farmer.catchFlash - dt);

  if (state.hidden && state.hideSpot) {
    const spotCenter = state.hideSpot.x + state.hideSpot.width / 2;
    if (farmer.mode !== 'SEARCH') beginSearch(farmer, spotCenter);
    farmer.searchAnchorX = spotCenter;
    farmer.searchTime += dt;
    const farmerX = farmer.searchAnchorX + Math.sin(farmer.searchTime * 2.2 - Math.PI / 2) * 110;
    if (farmer.searchTime > 0.45 && Math.abs(farmerX - farmer.searchAnchorX) < 22) {
      farmer.catchFlash = 0.35;
      return 'caught';
    }
    farmer.gap = Math.abs(state.turkey.x - farmerX);
    return null;
  }

  if (farmer.mode === 'SEARCH') endSearch(farmer);
  farmer.lunge = Math.max(0, farmer.lunge - dt);
  const paceAdvantage = (state.speed - state.stageSpeed) * 0.13;
  const pressure = controls.left ? 24 : 0;
  const mudPressure = state.slowed ? 105 : 0;
  const chaseRate = 13 + state.distance / 1000 * 24 + pressure + mudPressure - paceAdvantage;
  farmer.gap = clamp(farmer.gap - chaseRate * dt + (state.burst > 0 ? 37 * dt : 0), 42, 390);
  const nearAndLosing = farmer.gap < 102 && (controls.left || state.slowed || farmer.gap < 70);
  if (nearAndLosing && farmer.lunge <= 0) {
    farmer.lunge = 0.72;
    farmer.cornerWarning = 0.95;
  }
  if (farmer.lunge > 0) farmer.gap = Math.max(42, farmer.gap - 30 * dt);
  if (farmer.gap <= TUNING.farmerCatchGap && farmer.lunge > 0.42) return 'caught';
  if (movementPx > 0) farmer.searchAnchorX = Math.max(0, farmer.searchAnchorX - movementPx);
  return null;
}

export function farmerScreenX(farmer, turkeyX) {
  if (farmer.mode === 'SEARCH') {
    return farmer.searchAnchorX + Math.sin(farmer.searchTime * 2.2 - Math.PI / 2) * 110;
  }
  return turkeyX - farmer.gap;
}
