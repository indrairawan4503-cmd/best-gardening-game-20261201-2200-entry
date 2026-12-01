// state.js — the garden's state: beds, plots, coins, seed and harvest counts,
// moisture, and the day cycle. One job: hold and change the state, no drawing.
import { CROPS } from './crops.js';

export const BED_COUNT = 4;
export const PLOTS_PER_BED = 4;
export const MOISTURE_MAX = 100;
export const MOISTURE_DRY = 20; // below this, a bed stalls growth
export const WATER_PER_CAN = 45; // moisture one watering adds to a bed
export const MOISTURE_NIGHT_LOSS = 25; // moisture a bed loses overnight

export function newState() {
  return {
    day: 1,
    coins: 30,
    seeds: { pea: 3, tomato: 2, pumpkin: 1, star: 1 },
    harvest: { pea: 0, tomato: 0, pumpkin: 0, star: 0 },
    // beds[bed][plot] = null | { crop, age } ; moisture[bed] = 0..100
    beds: Array.from({ length: BED_COUNT }, () =>
      Array.from({ length: PLOTS_PER_BED }, () => null)),
    moisture: [60, 60, 60, 60],
    selectedSeed: 'pea',
    tool: 'can', // 'can' | 'seed' | 'harvest'
    canUpgraded: false,
    soldToday: 0,
    message: 'Click a plot to plant. Water it, then End Day to grow it.',
    lastSummary: null, // overnight summary shown after End Day
    floaters: [], // {x, y, text, life} — drawn by render.js
  };
}

// Plant one seed in a plot. Returns true when it worked.
export function plantSeed(state, bed, plot) {
  const cropId = state.selectedSeed;
  if (state.beds[bed][plot]) return false;
  if (state.seeds[cropId] <= 0) {
    state.message = `No ${CROPS[cropId].name} seeds left — buy more at the stall.`;
    return false;
  }
  state.seeds[cropId] -= 1;
  state.beds[bed][plot] = { crop: cropId, age: 0 };
  state.message = `${CROPS[cropId].name} planted in bed ${bed + 1}. Water it!`;
  return true;
}

// Water one bed. The copper can waters a whole bed at once; the plain can
// waters one plot's bed too, but adds less moisture.
export function waterBed(state, bed) {
  const gain = state.canUpgraded ? WATER_PER_CAN + 30 : WATER_PER_CAN;
  state.moisture[bed] = Math.min(MOISTURE_MAX, state.moisture[bed] + gain);
  state.message = state.canUpgraded
    ? `Copper can: bed ${bed + 1} soaked to ${state.moisture[bed]}% moisture.`
    : `Bed ${bed + 1} watered — moisture ${state.moisture[bed]}%.`;
  return true;
}

// Harvest a ready plot. Returns the coins value, or 0 when not ready.
export function harvestPlot(state, bed, plot) {
  const planted = state.beds[bed][plot];
  if (!planted) return 0;
  const crop = CROPS[planted.crop];
  if (planted.age < crop.days) {
    state.message = `${crop.name} is not ready yet — ${crop.days - planted.age} day(s) to go.`;
    return 0;
  }
  state.beds[bed][plot] = null;
  state.harvest[planted.crop] += 1;
  state.message = `${crop.name} harvested! Sell it at the market stall.`;
  return crop.sellPrice;
}

// Sell every harvested crop for coins. Returns coins earned.
export function sellAllHarvest(state, seasonId) {
  let earned = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    const n = state.harvest[id];
    if (n === 0) continue;
    const crop = CROPS[id];
    const value = id === 'star' ? crop.sellPrice * 2 : crop.sellPrice;
    earned += n * value;
    count += n;
    state.harvest[id] = 0;
  }
  state.coins += earned;
  state.soldToday += earned;
  if (count > 0) state.message = `Sold ${count} harvest${count > 1 ? 's' : ''} for ${earned} coins at the stall.`;
  else state.message = 'Nothing to sell yet — harvest a ripe crop first.';
  return earned;
}

// Buy one seed of a crop. Returns true when it worked.
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost} coins).`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

// Buy the one watering-can upgrade. Returns true when it worked.
export function buyCanUpgrade(state) {
  if (state.canUpgraded) return false;
  if (state.coins < 40) {
    state.message = 'The Copper Can costs 40 coins — sell some harvest first.';
    return false;
  }
  state.coins -= 40;
  state.canUpgraded = true;
  state.message = 'Copper Can bought! Watering now soaks a bed much deeper.';
  return true;
}

// End the day: crops on moist beds grow one day, dry beds stall, moisture
// fades overnight, and the calendar moves on. Returns the overnight summary.
export function endDay(state) {
  let grown = 0;
  let stalled = 0;
  let ready = 0;
  for (let b = 0; b < BED_COUNT; b++) {
    const moist = state.moisture[b] >= MOISTURE_DRY;
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const planted = state.beds[b][p];
      if (!planted) continue;
      const crop = CROPS[planted.crop];
      if (moist && planted.age < crop.days) {
        planted.age += 1;
        grown += 1;
        if (planted.age >= crop.days) ready += 1;
      } else if (!moist) {
        stalled += 1;
      }
    }
    state.moisture[b] = Math.max(0, state.moisture[b] - MOISTURE_NIGHT_LOSS);
  }
  state.day += 1;
  state.soldToday = 0;
  const summary = {
    day: state.day,
    grown,
    stalled,
    ready,
  };
  state.lastSummary = summary;
  state.message = stalled > 0
    ? `Day ${state.day}: ${grown} crop(s) grew, ${stalled} stalled on dry soil — water more!`
    : `Day ${state.day}: ${grown} crop(s) grew overnight. ${ready} ready to harvest.`;
  return summary;
}

// Is this plot's crop ready to harvest?
export function isReady(state, bed, plot) {
  const planted = state.beds[bed][plot];
  if (!planted) return false;
  return planted.age >= CROPS[planted.crop].days;
}
