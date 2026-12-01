// seasons.js — the four seasons of the market garden: calendar, festival day,
// and which season the garden is in on a given day. One job: season data only.
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', days: 7, festival: 'Seed Festival' },
  { id: 'summer', name: 'Summer', color: '#f2b234', days: 7, festival: 'Sun Festival' },
  { id: 'autumn', name: 'Autumn', color: '#d97b2e', days: 7, festival: 'Harvest Festival' },
  { id: 'winter', name: 'Winter', color: '#7ec8e8', days: 7, festival: 'Frost Festival' },
];

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;

// Day 1 is Spring day 1. Day 7 of each season is its festival day.
export function seasonForDay(day) {
  const idx = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  return SEASONS[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isFestivalDay(day) {
  return dayInSeason(day) === DAYS_PER_SEASON;
}

export function festivalName(day) {
  return seasonForDay(day).festival;
}

// Days left in the current season, festival day included.
export function daysLeftInSeason(day) {
  return DAYS_PER_SEASON - dayInSeason(day) + 1;
}

// Short label for the calendar bar, e.g. "Spring · Day 3 of 7".
export function seasonLabel(day) {
  const s = seasonForDay(day);
  return `${s.name} · Day ${dayInSeason(day)} of ${DAYS_PER_SEASON}`;
}
