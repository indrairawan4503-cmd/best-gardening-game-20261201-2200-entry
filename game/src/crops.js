// crops.js — the four crops of Four-Season Market Garden: what each one costs,
// how many days it takes, and what it sells for. One job: crop data only.
export const CROPS = {
  pea: {
    id: 'pea',
    key: '1',
    name: 'Sprout Pea',
    short: 'Pea',
    days: 2,
    seedCost: 3,
    sellPrice: 6,
    color: '#5da24a',
    fruit: '#7ed957',
    blurb: 'Quick and cheap — coins by tomorrow.',
  },
  tomato: {
    id: 'tomato',
    key: '2',
    name: 'Sun Tomato',
    short: 'Tomato',
    days: 4,
    seedCost: 6,
    sellPrice: 14,
    color: '#c94f2e',
    fruit: '#e85d3d',
    blurb: 'A steady mid-season earner.',
  },
  pumpkin: {
    id: 'pumpkin',
    key: '3',
    name: 'Moon Pumpkin',
    short: 'Pumpkin',
    days: 7,
    seedCost: 12,
    sellPrice: 32,
    color: '#d97b1e',
    fruit: '#f59a2e',
    blurb: 'Slow, but the biggest payout.',
  },
  star: {
    id: 'star',
    key: '4',
    name: 'Season Star',
    short: 'Star',
    days: 3,
    seedCost: 8,
    sellPrice: 12,
    color: '#8a6fd6',
    fruit: '#ffd94d',
    blurb: 'Pays DOUBLE when harvested in its season.',
  },
};

// The season-star crop wears a different name and colour each season, but it is
// always the same crop id ('star') so the rules stay simple.
export const STAR_NAMES = {
  spring: { name: 'Dawn Starflower', color: '#e58ab8' },
  summer: { name: 'Ember Melon', color: '#e86a4a' },
  autumn: { name: 'Amber Squash', color: '#d97b1e' },
  winter: { name: 'Frost Berry', color: '#7ec8e8' },
};

export const CROP_LIST = [CROPS.pea, CROPS.tomato, CROPS.pumpkin, CROPS.star];

// Growth stage of a planted crop: 0 sprout, 1 growing, 2 nearly ready, 3 ready.
export function growthStage(crop, ageDays) {
  if (ageDays >= crop.days) return 3;
  const frac = ageDays / crop.days;
  if (frac >= 0.66) return 2;
  if (frac >= 0.33) return 1;
  return 0;
}

// Coins a harvest is worth. The season-star crop pays double in its own season,
// which is always the current season when it is planted as the star crop.
export function sellValue(cropId) {
  const crop = CROPS[cropId];
  if (cropId === 'star') return crop.sellPrice * 2;
  return crop.sellPrice;
}
