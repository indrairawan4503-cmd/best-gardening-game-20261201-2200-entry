// render.js — draws the garden on the canvas: beds, soil, plants at each
// growth stage, moisture, the watering can in hand, and floating +coins.
// One job: drawing. It never changes the state.
import { CROPS, growthStage } from './crops.js';
import { BED_COUNT, PLOTS_PER_BED, MOISTURE_DRY } from './state.js';

const BED_W = 260;
const BED_H = 170;
const GAP_X = 30;
const GAP_Y = 26;
const ORIGIN_X = 24;
const ORIGIN_Y = 26;

// Where a plot sits on the canvas, for clicks and for floaters.
export function plotRect(bed, plot) {
  const bx = ORIGIN_X + (bed % 2) * (BED_W + GAP_X);
  const by = ORIGIN_Y + Math.floor(bed / 2) * (BED_H + GAP_Y);
  const pw = BED_W / PLOTS_PER_BED;
  return { x: bx + plot * pw, y: by, w: pw, h: BED_H };
}

export function bedRect(bed) {
  const r = plotRect(bed, 0);
  return { x: r.x, y: r.y, w: BED_W, h: BED_H };
}

export function plotAtPoint(state, x, y) {
  for (let b = 0; b < BED_COUNT; b++) {
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const r = plotRect(b, p);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { bed: b, plot: p };
    }
  }
  return null;
}

function soilColor(moisture) {
  // Wet soil is dark and rich, dry soil is pale and dusty.
  const t = moisture / 100;
  const r = Math.round(122 + (86 - 122) * t);
  const g = Math.round(84 + (58 - 84) * t);
  const b = Math.round(52 + (36 - 52) * t);
  return `rgb(${r},${g},${b})`;
}

// Draw one plant at a growth stage, centred at (cx, baseY).
function drawPlant(ctx, crop, stage, cx, baseY) {
  const leaf = crop.color;
  ctx.lineWidth = 2;
  if (stage === 0) {
    // Two tiny sprout leaves.
    ctx.strokeStyle = '#6fbf4a';
    ctx.beginPath();
    ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx - 9, baseY - 8, cx - 12, baseY - 14);
    ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + 9, baseY - 8, cx + 12, baseY - 14);
    ctx.stroke();
    ctx.fillStyle = '#8fd45e';
    ctx.beginPath(); ctx.ellipse(cx - 11, baseY - 14, 5, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 11, baseY - 14, 5, 3, 0.6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const h = stage === 1 ? 18 : stage === 2 ? 30 : 38;
  // Stem.
  ctx.strokeStyle = '#4e8a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 3, baseY - h / 2, cx, baseY - h);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = leaf;
  const spread = stage === 1 ? 10 : 15;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * spread * 0.6, baseY - h * 0.55, spread * 0.75, 5, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h * 0.8, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    // Ripe fruit: three round fruits in the crop's fruit colour.
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-11, -h * 0.45, 6], [10, -h * 0.6, 6], [0, -h * 0.3, 7]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(cx + dx - 2, baseY + dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  }
}

// Draw a watering can (the tool in hand) at (x, y), scale s.
export function drawCan(ctx, x, y, s, upgraded) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = upgraded ? '#c98a3a' : '#4a90c2';
  ctx.strokeStyle = '#2c5a78';
  ctx.lineWidth = 2;
  // Body.
  ctx.beginPath();
  ctx.roundRect(-16, -8, 30, 20, 5);
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(26, -12);
  ctx.lineTo(30, -8);
  ctx.lineTo(14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Handle.
  ctx.beginPath();
  ctx.arc(-16, 2, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Water drops when watering.
  ctx.fillStyle = '#7ec8e8';
  ctx.beginPath(); ctx.arc(32, -4, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, 2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function renderGarden(ctx, state, hover, mouse) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  // Sky-to-grass backdrop.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#bfe3a0');
  grad.addColorStop(0.55, '#9ccb74');
  grad.addColorStop(1, '#7fb85e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Fence along the top of the garden.
  ctx.fillStyle = '#a9804f';
  for (let x = 8; x < W; x += 34) ctx.fillRect(x, 6, 6, 14);
  ctx.fillRect(0, 12, W, 4);

  for (let b = 0; b < BED_COUNT; b++) {
    const br = bedRect(b);
    // Bed frame.
    ctx.fillStyle = '#8a6a42';
    ctx.beginPath();
    ctx.roundRect(br.x - 6, br.y - 6, br.w + 12, br.h + 12, 8);
    ctx.fill();
    // Soil per plot.
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const r = plotRect(b, p);
      ctx.fillStyle = soilColor(state.moisture[b]);
      ctx.beginPath();
      ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 5);
      ctx.fill();
      // Furrow lines.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      for (let fy = r.y + 16; fy < r.y + r.h - 6; fy += 16) {
        ctx.beginPath(); ctx.moveTo(r.x + 5, fy); ctx.lineTo(r.x + r.w - 5, fy); ctx.stroke();
      }
      const planted = state.beds[b][p];
      if (planted) {
        const crop = CROPS[planted.crop];
        const stage = growthStage(crop, planted.age);
        const cx = r.x + r.w / 2;
        drawPlant(ctx, crop, stage, cx, r.y + r.h - 16);
        if (stage === 3) {
          // Ready glow + "READY" tag.
          ctx.fillStyle = 'rgba(255,217,77,0.9)';
          ctx.beginPath();
          ctx.roundRect(cx - 24, r.y + 6, 48, 15, 7);
          ctx.fill();
          ctx.fillStyle = '#5a3a00';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('READY', cx, r.y + 17);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${planted.age}/${crop.days}d`, cx, r.y + 16);
        }
      }
      // Hover highlight.
      if (hover && hover.bed === b && hover.plot === p) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 5);
        ctx.stroke();
      }
    }
    // Bed label + moisture meter under each bed.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Bed ${b + 1}`, br.x, br.y + br.h + 18);
    const meterX = br.x + 48;
    const meterW = br.w - 48;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.roundRect(meterX, br.y + br.h + 8, meterW, 10, 5); ctx.fill();
    const moist = state.moisture[b];
    ctx.fillStyle = moist < MOISTURE_DRY ? '#d95f3a' : '#4a90c2';
    ctx.beginPath(); ctx.roundRect(meterX, br.y + br.h + 8, meterW * (moist / 100), 10, 5); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px sans-serif';
    ctx.fillText(moist < MOISTURE_DRY ? `DRY ${moist}%` : `water ${moist}%`, meterX + 4, br.y + br.h + 34);
  }

  // Floating +coins.
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = '#5a3a00';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  }

  // The watering can in hand follows the mouse when the can tool is chosen.
  if (state.tool === 'can' && mouse) {
    drawCan(ctx, mouse.x + 14, mouse.y - 6, 0.9, state.canUpgraded);
  }
}
