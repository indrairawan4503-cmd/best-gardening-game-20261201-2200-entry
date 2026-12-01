// main.js — boots the game: builds the HUD (season calendar, seed shop,
// harvest basket, market stall, tools), wires the canvas, and runs the
// animation loop. One job: glue between state, input and render.
import { CROPS, CROP_LIST, STAR_NAMES } from './crops.js';
import { SEASONS, seasonForDay, dayInSeason, isFestivalDay, festivalName, seasonLabel } from './seasons.js';
import { newState, buySeed, buyCanUpgrade, sellAllHarvest, endDay } from './state.js';
import { renderGarden, plotAtPoint, plotRect } from './render.js';
import { clickPlot, bindKeyboard } from './input.js';
import { stateForShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = stateForShot(shot) ?? newState();

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
let hover = null;
let mouse = null;

const $ = (id) => document.getElementById(id);

// ---------- season calendar (top bar) ----------
function renderCalendar() {
  const bar = $('calendar');
  const season = seasonForDay(state.day);
  const star = STAR_NAMES[season.id];
  let html = '';
  for (const s of SEASONS) {
    const current = s.id === season.id;
    let dots = '';
    for (let d = 1; d <= 7; d++) {
      const dayNum = (SEASONS.indexOf(s) * 7) + d;
      const isToday = dayNum === state.day;
      const isFest = d === 7;
      dots += `<span class="cal-dot${isToday ? ' today' : ''}${isFest ? ' fest' : ''}" style="--sc:${s.color}" title="${s.name} day ${d}${isFest ? ' — ' + s.festival : ''}">${isFest ? '★' : d}</span>`;
    }
    html += `<div class="cal-season${current ? ' current' : ''}" style="--sc:${s.color}">
      <span class="cal-name">${s.name}${current ? ' ▶' : ''}</span>
      <span class="cal-dots">${dots}</span></div>`;
  }
  bar.innerHTML = html;
  $('season-line').textContent =
    `${seasonLabel(state.day)}${isFestivalDay(state.day) ? ` — ${festivalName(state.day)} today!` : ''} · Season Star: ${star.name} pays DOUBLE`;
}

// ---------- side panel ----------
function renderPanel() {
  $('coins').textContent = `${state.coins} 🪙`;
  $('day-label').textContent = `Day ${state.day}`;

  // Seed shop: each crop shows its seed count, price and days to grow.
  const shop = $('seed-shop');
  shop.innerHTML = CROP_LIST.map((c) => {
    const name = c.id === 'star' ? STAR_NAMES[seasonForDay(state.day).id].name : c.name;
    const selected = state.selectedSeed === c.id;
    return `<button class="seed-card${selected ? ' selected' : ''}" data-crop="${c.id}" style="--cc:${c.color}">
      <span class="seed-dot"></span>
      <span class="seed-name">${name}</span>
      <span class="seed-meta">${c.days}d · ${c.seedCost}🪙 · x${state.seeds[c.id]} seeds</span>
      <span class="seed-buy">buy +1</span>
    </button>`;
  }).join('');
  shop.querySelectorAll('.seed-card').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.dataset.crop;
      if (e.target.classList.contains('seed-buy')) {
        buySeed(state, id);
        state.selectedSeed = id; // buying a seed also selects it for planting
        state.tool = 'seed';
      }
      else { state.selectedSeed = id; state.tool = 'seed'; state.message = `${CROPS[id].name} selected — click an empty plot to plant.`; }
      refresh();
    });
  });

  // Harvest basket.
  const basket = $('harvest-basket');
  const items = CROP_LIST.map((c) => {
    const name = c.id === 'star' ? STAR_NAMES[seasonForDay(state.day).id].name : c.name;
    return `<div class="basket-row"><span class="seed-dot" style="--cc:${c.color}"></span>${name}<b>x${state.harvest[c.id]}</b></div>`;
  }).join('');
  basket.innerHTML = items;

  // Market stall + can upgrade.
  $('sell-btn').textContent = '🧺 Sell all harvest (S)';
  $('can-btn').textContent = state.canUpgraded ? '🥇 Copper Can — owned!' : '🪣 Copper Can — 40🪙 (waters deeper)';
  $('can-btn').disabled = state.canUpgraded;

  // Tool buttons: watering can is the tool in hand.
  document.querySelectorAll('[data-tool]').forEach((el) => {
    el.classList.toggle('selected', state.tool === el.dataset.tool);
  });
  $('tool-line').textContent = state.tool === 'can'
    ? '🪣 Watering can in hand — click a bed to water it (W)'
    : state.tool === 'harvest'
      ? '🧺 Harvest tool — click a READY crop (H)'
      : `🌱 Planting ${CROPS[state.selectedSeed].name} — click an empty plot (1-4 to switch seed)`;

  $('message').textContent = state.message;
}

// ---------- overnight summary overlay ----------
function showSummary(summary) {
  const ov = $('overnight');
  const season = seasonForDay(state.day);
  ov.innerHTML = `<div class="ov-card">
    <h2>🌙 Night ${state.day - 1} → Day ${state.day}</h2>
    <p>${season.name}, day ${dayInSeason(state.day)} of 7${isFestivalDay(state.day) ? ` — ${festivalName(state.day)} today!` : ''}</p>
    <p>🌱 ${summary.grown} crop(s) grew · 🥀 ${summary.stalled} stalled on dry soil · ✅ ${summary.ready} ready to harvest</p>
    <p>Water carries over: moist beds stay moist. Dry beds stall — water them!</p>
    <button id="ov-ok">Start Day ${state.day}</button>
  </div>`;
  ov.classList.add('show');
  $('ov-ok').addEventListener('click', () => ov.classList.remove('show'));
}

function refresh() {
  renderCalendar();
  renderPanel();
}

// ---------- actions ----------
function doEndDay() {
  const summary = endDay(state);
  refresh();
  showSummary(summary);
}

function doSell() {
  const earned = sellAllHarvest(state, seasonForDay(state.day).id);
  if (earned > 0) {
    state.floaters.push({ x: 240, y: 60, text: `+${earned} coins!`, life: 1 });
  }
  refresh();
}

// ---------- canvas input ----------
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
}

canvas.addEventListener('mousemove', (e) => {
  mouse = canvasPos(e);
  hover = plotAtPoint(state, mouse.x, mouse.y);
});
canvas.addEventListener('mouseleave', () => { mouse = null; hover = null; });
canvas.addEventListener('click', (e) => {
  const pos = canvasPos(e);
  const hit = plotAtPoint(state, pos.x, pos.y);
  if (!hit) return;
  const r = plotRect(hit.bed, hit.plot);
  clickPlot(state, hit.bed, hit.plot, { x: r.x + r.w / 2, y: r.y + 10 });
  refresh();
});

$('end-day-btn').addEventListener('click', doEndDay);
$('sell-btn').addEventListener('click', doSell);
$('can-btn').addEventListener('click', () => { buyCanUpgrade(state); refresh(); });
document.querySelectorAll('[data-tool]').forEach((el) => {
  el.addEventListener('click', () => {
    state.tool = el.dataset.tool;
    state.message = state.tool === 'can'
      ? 'Watering can in hand — click a bed to water it.'
      : state.tool === 'harvest'
        ? 'Harvest tool — click a READY crop.'
        : 'Seed tool — click an empty plot to plant.';
    refresh();
  });
});

bindKeyboard(state, {
  refresh,
  endDay: doEndDay,
  sell: doSell,
  get hoverBed() { return hover ? hover.bed : null; },
});

// ---------- animation loop (floaters drift up and fade) ----------
function tick() {
  for (const f of state.floaters) { f.y -= 0.4; f.life -= 0.012; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  renderGarden(ctx, state, hover, mouse);
  requestAnimationFrame(tick);
}

refresh();
tick();
