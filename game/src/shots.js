// shots.js — deterministic screenshot presets. Each ?shot= state plants a fixed
// garden so the screenshots show different days and growth stages, and every
// shot still shows beds, mixed stages, the watering can in hand, seed and
// harvest inventory, and the season calendar. One job: shot presets only.
import { newState } from './state.js';

// Plant helper: set a plot to a crop at a given age (days grown).
function setPlot(state, bed, plot, crop, age) {
  state.beds[bed][plot] = { crop, age };
}

// The cover: the fullest garden — Spring day 5, mixed stages, two ready crops,
// full seed and harvest counts, watering can in hand.
function shotDay5(state) {
  state.day = 5;
  state.coins = 74;
  state.seeds = { pea: 4, tomato: 3, pumpkin: 2, star: 2 };
  state.harvest = { pea: 3, tomato: 1, pumpkin: 0, star: 2 };
  state.moisture = [82, 64, 45, 90];
  setPlot(state, 0, 0, 'pea', 2);     // ready
  setPlot(state, 0, 1, 'pea', 1);     // growing
  setPlot(state, 0, 2, 'tomato', 3);  // nearly ready
  setPlot(state, 0, 3, 'tomato', 1);
  setPlot(state, 1, 0, 'pumpkin', 4); // growing
  setPlot(state, 1, 1, 'pumpkin', 6); // nearly ready
  setPlot(state, 1, 2, 'star', 3);    // ready (in-season double)
  setPlot(state, 1, 3, 'star', 1);
  setPlot(state, 2, 0, 'pea', 0);     // just sprouted
  setPlot(state, 2, 1, 'tomato', 2);
  setPlot(state, 2, 2, 'pumpkin', 2);
  setPlot(state, 2, 3, 'star', 2);
  setPlot(state, 3, 0, 'pea', 2);     // ready
  setPlot(state, 3, 1, 'tomato', 4);  // ready
  setPlot(state, 3, 2, 'pumpkin', 1);
  state.message = 'Spring Day 5 — two crops READY. Harvest them, then sell at the stall!';
  state.tool = 'can';
}

// Early game: Spring day 2, fresh sprouts and a first watering.
function shotDay2(state) {
  state.day = 2;
  state.coins = 24;
  state.seeds = { pea: 2, tomato: 1, pumpkin: 1, star: 1 };
  state.harvest = { pea: 0, tomato: 0, pumpkin: 0, star: 0 };
  state.moisture = [95, 80, 70, 60];
  setPlot(state, 0, 0, 'pea', 1);
  setPlot(state, 0, 1, 'pea', 1);
  setPlot(state, 0, 2, 'tomato', 1);
  setPlot(state, 1, 0, 'pumpkin', 1);
  setPlot(state, 1, 1, 'star', 1);
  setPlot(state, 2, 0, 'pea', 0);
  setPlot(state, 2, 1, 'tomato', 0);
  state.message = 'Spring Day 2 — sprouts are up! Keep the soil moist so they keep growing.';
  state.tool = 'can';
}

// Late season: Summer day 6, festival tomorrow, tall pumpkins and a big harvest.
function shotDay13(state) {
  state.day = 13; // Summer day 6
  state.coins = 128;
  state.seeds = { pea: 5, tomato: 2, pumpkin: 1, star: 3 };
  state.harvest = { pea: 4, tomato: 3, pumpkin: 1, star: 1 };
  state.moisture = [70, 55, 88, 40];
  state.canUpgraded = true;
  setPlot(state, 0, 0, 'tomato', 4);  // ready
  setPlot(state, 0, 1, 'tomato', 3);
  setPlot(state, 0, 2, 'pea', 2);     // ready
  setPlot(state, 0, 3, 'pea', 1);
  setPlot(state, 1, 0, 'pumpkin', 7); // ready
  setPlot(state, 1, 1, 'pumpkin', 5);
  setPlot(state, 1, 2, 'star', 3);    // ready, in-season double
  setPlot(state, 1, 3, 'star', 2);
  setPlot(state, 2, 0, 'pea', 2);     // ready
  setPlot(state, 2, 1, 'tomato', 2);
  setPlot(state, 2, 2, 'pumpkin', 3);
  setPlot(state, 2, 3, 'star', 1);
  setPlot(state, 3, 0, 'tomato', 4);  // ready
  setPlot(state, 3, 1, 'pea', 0);
  state.message = 'Summer Day 6 — Sun Festival tomorrow! Copper Can bought. Harvest the READY crops!';
  state.tool = 'can';
}

// Autumn harvest morning: many ready crops, harvest basket full.
function shotHarvest(state) {
  state.day = 19; // Autumn day 5
  state.coins = 96;
  state.seeds = { pea: 2, tomato: 2, pumpkin: 0, star: 1 };
  state.harvest = { pea: 6, tomato: 4, pumpkin: 2, star: 3 };
  state.moisture = [60, 75, 50, 85];
  setPlot(state, 0, 0, 'pea', 2);     // ready
  setPlot(state, 0, 1, 'tomato', 4);  // ready
  setPlot(state, 0, 2, 'pumpkin', 7); // ready
  setPlot(state, 0, 3, 'star', 3);    // ready
  setPlot(state, 1, 0, 'pea', 1);
  setPlot(state, 1, 1, 'tomato', 2);
  setPlot(state, 1, 2, 'pumpkin', 4);
  setPlot(state, 1, 3, 'star', 2);
  setPlot(state, 2, 0, 'pea', 2);     // ready
  setPlot(state, 2, 1, 'tomato', 1);
  setPlot(state, 2, 2, 'pumpkin', 6);
  setPlot(state, 3, 0, 'star', 3);    // ready
  setPlot(state, 3, 1, 'pea', 0);
  state.message = 'Autumn Day 5 — harvest basket is full! Press H to harvest the READY crops, then sell at the stall (S).';
  state.tool = 'can';
}

const PRESETS = { day2: shotDay2, day5: shotDay5, day13: shotDay13, harvest: shotHarvest };

// Build the state for a ?shot= name, or null for normal play.
export function stateForShot(shot) {
  if (!shot || !PRESETS[shot]) return null;
  const state = newState();
  PRESETS[shot](state);
  return state;
}
