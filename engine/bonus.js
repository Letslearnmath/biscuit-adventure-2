// Two puzzle bonuses from the design doc:
//   Featured puzzle: each play session one puzzle per area wears a gold star and pays double.
//     It pays double once; then the star is gone until the next session.
//   Balance bonus: when a child has played mostly math, the reading and phonics puzzles show a
//     sparkle worth +3, and the other way round.
import { game } from './game.js';
import { PUZZLES } from '../data/puzzleInfo.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
let featured = null;
function pickFeatured() {
  featured = new Set();
  const byArea = {};
  for (const [id, p] of Object.entries(PUZZLES)) (byArea[p.area] = byArea[p.area] || []).push(id);
  for (const ids of Object.values(byArea)) featured.add(pick(ids));
}
export const isFeatured = (id) => { if (!featured) pickFeatured(); return featured.has(id); };
export const useFeatured = (id) => { if (featured) featured.delete(id); };

/** 'math' or 'reading' when that skill earns the balance bonus right now, else null. */
export function balanceSkill() {
  const s = game.state.stats, m = s.mathRounds || 0, r = s.readingRounds || 0;
  if (m - r >= 3) return 'reading';
  if (r - m >= 3) return 'math';
  return null;
}
export const BALANCE_BONUS = 3;
const SKILL = {};
export const setPuzzleSkill = (id, skill) => { SKILL[id] = skill; };
export const puzzleSkill = (id) => SKILL[id];

/** The badge to draw on a screen's hotspot: 'star', 'sparkle' or null. */
export function badgeFor(sceneId, hotspotId) {
  const id = Object.keys(PUZZLES).find((k) => PUZZLES[k].scene === sceneId && PUZZLES[k].spot === hotspotId);
  if (!id) return null;
  if (isFeatured(id)) return 'star';
  if (balanceSkill() && puzzleSkill(id) === balanceSkill()) return 'sparkle';
  return null;
}
