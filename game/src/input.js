// input.js — mouse clicks on the garden and keyboard shortcuts.
// One job: turn player input into state changes, nothing else.
import { CROPS } from './crops.js';
import { plantSeed, waterBed, harvestPlot, isReady } from './state.js';
import { plotAtPoint } from './render.js';

// A click on a plot does the job of the currently chosen tool.
export function clickPlot(state, bed, plot, canvasPos) {
  if (state.tool === 'can') {
    waterBed(state, bed);
    spawnFloater(state, canvasPos, '💧 +water');
    return;
  }
  if (state.tool === 'harvest') {
    const value = harvestPlot(state, bed, plot);
    if (value > 0) spawnFloater(state, canvasPos, `+${value} harvest`);
    return;
  }
  // Seed tool: plant if empty, harvest if ready, otherwise remind to water.
  const planted = state.beds[bed][plot];
  if (planted && isReady(state, bed, plot)) {
    harvestPlot(state, bed, plot);
    spawnFloater(state, canvasPos, '+1 harvest');
    return;
  }
  if (planted) {
    state.message = 'Already growing — water it or wait for tomorrow.';
    return;
  }
  if (plantSeed(state, bed, plot)) {
    spawnFloater(state, canvasPos, `planted ${CROPS[state.selectedSeed].short}`);
  }
}

function spawnFloater(state, pos, text) {
  if (!pos) return;
  state.floaters.push({ x: pos.x, y: pos.y, text, life: 1 });
}

// Keyboard: 1-4 pick a seed, W or Space waters the hovered bed, H harvests,
// N ends the day, C switches to the watering can, S sells the harvest.
export function bindKeyboard(state, handlers) {
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') {
      const crop = Object.values(CROPS).find((c) => c.key === k);
      if (crop) {
        state.selectedSeed = crop.id;
        state.tool = 'seed';
        state.message = `${crop.name} selected — click an empty plot to plant.`;
        handlers.refresh();
      }
      return;
    }
    if (k === 'c') { state.tool = 'can'; state.message = 'Watering can in hand — click a bed to water it.'; handlers.refresh(); return; }
    if (k === 'h') { state.tool = 'harvest'; state.message = 'Harvest tool — click a READY crop.'; handlers.refresh(); return; }
    if (k === 'w' || k === ' ') {
      e.preventDefault();
      state.tool = 'can';
      if (handlers.hoverBed != null) waterBed(state, handlers.hoverBed);
      handlers.refresh();
      return;
    }
    if (k === 'n') { handlers.endDay(); return; }
    if (k === 's') { handlers.sell(); return; }
  });
}
