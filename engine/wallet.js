// The wallet in the top-left corner: shows the current area's currency (coins, shells or
// crystals), and pays out at the end of every puzzle round with a coin shower.
// Prices and payouts follow the design doc's economy table.
import { game } from './game.js';
import { stage } from './stage.js';
import { el, S, O, tween, wait, rand, flash, sparkles } from './svg.js';
import { saveState } from './save.js';
import { sfx } from './sfx.js';

// Per finished round, by tier, and the bonus for a perfect round (no hints needed).
export const PAYOUT = {
  coins: { tier: [6, 8, 10], perfect: 2 },
  shells: { tier: [4, 5, 6], perfect: 1 },
  crystals: { tier: [3, 4, 5], perfect: 1 },
};

const COIN = `<circle r="17" fill="#ffd54a" stroke="${O}" stroke-width="3.5"/><circle r="11" fill="none" stroke="#e0a82c" stroke-width="2.5"/><path d="M-3-6h6M0-6v12" stroke="#e0a82c" stroke-width="3" stroke-linecap="round"/>`;
const SHELL = `<path d="M0 15l-16-14q-2-14 16-18q18 4 16 18z" fill="#ffb3c7" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 13v-26M-8 10l-4-20M8 10l4-20" stroke="#e57b98" stroke-width="2.5" stroke-linecap="round"/>`;
const CRYSTAL = `<path d="M0-18l12 10-4 24H-8l-4-24z" fill="#b5a6ff" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-12-8h24M0-18l-4 10 4 24 4-24z" fill="none" stroke="#8070e0" stroke-width="2"/>`;
export const MONEY_ART = { coins: COIN, shells: SHELL, crystals: CRYSTAL };

const WX = 86, WY = 46;
let box = null, icon = null, label = null, shown = 0;

function render() {
  if (!box) return;
  const c = game.currency || 'coins';
  icon.innerHTML = MONEY_ART[c];
  label.textContent = String(shown);
}

export function initWallet() {
  box = el('g', { id: 'wallet', transform: `translate(${WX},${WY})` }, stage.ui);
  S(`<rect x="-62" y="-28" width="136" height="56" rx="28" fill="#fffaf0" stroke="${O}" stroke-width="5"/>`, {}, box);
  icon = el('g', { transform: 'translate(-32,0)' }, box);
  label = el('text', { x: 26, y: 12, 'text-anchor': 'middle', 'font-size': 34, fill: O }, box);
  shown = game.state.wallet[game.currency || 'coins'] || 0;
  render();
  box.style.display = 'none';
}

export function showWallet(on) {
  if (!box) return;
  box.style.display = on ? '' : 'none';
  shown = game.state.wallet[game.currency || 'coins'] || 0;
  render();
}

/** Add money with a shower of coins flying from (x,y) into the wallet. */
export async function pay(amount, from = { x: 512, y: 380 }, currency = game.currency || 'coins') {
  if (amount <= 0) return;
  game.state.wallet[currency] = (game.state.wallet[currency] || 0) + amount;
  saveState(game.state);
  const n = Math.min(amount, 14);
  sfx('tada');
  sparkles(stage.fx, from.x, from.y, 10, 90);
  await Promise.all(Array.from({ length: n }, async (_, i) => {
    await wait(i * 70);
    const c = S(MONEY_ART[currency], { 'pointer-events': 'none' }, stage.fx);
    const x0 = from.x + rand(-90, 90), y0 = from.y + rand(-40, 40), up = rand(80, 170);
    await tween(720, (t) => {
      const x = x0 + (WX - 32 - x0) * t, y = y0 + (WY - y0) * t - Math.sin(Math.PI * t) * up;
      c.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${1.4 - 0.4 * t})`);
    }, (t) => t * t);
    c.remove();
    sfx('blip');
    shown += Math.ceil(amount / n);
    if (i === n - 1) shown = game.state.wallet[currency];
    shown = Math.min(shown, game.state.wallet[currency]);
    render();
    flash(box, 'wallet-pop', 240);
  }));
  shown = game.state.wallet[currency];
  render();
}

/** Spend money if there is enough. Returns false (and spends nothing) otherwise. */
export function spend(amount, currency = game.currency || 'coins') {
  if ((game.state.wallet[currency] || 0) < amount) return false;
  game.state.wallet[currency] -= amount;
  saveState(game.state);
  shown = game.state.wallet[currency];
  render();
  return true;
}
