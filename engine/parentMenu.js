// Parent / teacher menu: math and reading levels, captions, volume, coins, reset, jump to a screen,
// players (up to 4 profiles), the progress report, and backup codes.
import { game } from './game.js';
import { stage } from './stage.js';
import { saveState, freshState, listProfiles, currentProfile, switchProfile, addProfile, updateProfile, removeProfile, profileSummary, exportCode, importCode, MAX_PROFILES } from './save.js';
import { AREAS, PUZZLES, starsFor } from '../data/puzzleInfo.js';
import { speechSettings, stopSpeech } from './speech.js';
import { setSfxVolume, sfx } from './sfx.js';
import { JUMPS } from '../data/areas.js';
import { enterFullscreen, exitFullscreen, isHomeScreenApp, canFullscreen, isAppleTouch } from './lockdown.js';

const TIERS = [[1, 'Kindergarten'], [2, '1st grade'], [3, '2nd grade']];
const ICONS = { star: '⭐', moon: '🌙', heart: '❤️', sun: '☀️' };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let backup = '';          // the last backup code made (shown until the menu closes)

/** Rounds by skill, then each puzzle's mastery stars by area. */
function progressReport(st) {
  const s = st.stats || {}, star = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const rows = AREAS.map(([a, name]) => {
    const ps = Object.entries(PUZZLES).filter(([, p]) => p.area === a);
    if (!ps.length) return '';
    return `<tr><th colspan="2">${name}${a === 'hollow' || st.flags[`visited_${a}`] ? '' : ' <i>(not visited yet)</i>'}</th></tr>`
      + ps.map(([id, p]) => `<tr><td>${p.name}</td><td class="st">${star(starsFor(st, id))}</td></tr>`).join('');
  }).join('');
  return `<p>Math rounds: <b>${s.mathRounds || 0}</b> · Reading and phonics rounds: <b>${s.readingRounds || 0}</b></p>
    <p>A star is earned for each level (Kindergarten, 1st, 2nd grade) finished with a perfect visit.</p>
    <table class="prog">${rows}</table>`;
}

export function applySettings() {
  const s = game.state.settings;
  speechSettings.captions = s.captions;
  speechSettings.volume = s.volume;
  speechSettings.trim = s.trim !== false;
  setSfxVolume(s.volume);
  stage.captions.classList.toggle('off', !s.captions);
}

export function openParentMenu() {
  stopSpeech();
  const box = stage.parent, st = game.state;
  const draw = () => {
    box.innerHTML = `<div class="pm">
      <button class="close" data-a="close">Close</button>
      <h1>Grown-ups' menu</h1>
      <h2>Math level</h2>
      <div class="row">${TIERS.map(([n, name]) => `<button data-skill="math" data-tier="${n}" class="${st.tiers.math === n ? 'sel' : ''}">${name}</button>`).join('')}</div>
      <h2>Reading and phonics level</h2>
      <div class="row">${TIERS.map(([n, name]) => `<button data-skill="reading" data-tier="${n}" class="${st.tiers.reading === n ? 'sel' : ''}">${name}</button>`).join('')}</div>
      <div class="cols">
        <div><h2>Captions</h2>
          <div class="row"><button data-cap="1" class="${st.settings.captions ? 'sel' : ''}">On</button><button data-cap="0" class="${st.settings.captions ? '' : 'sel'}">Off</button></div></div>
        <div><h2>Recorded voices</h2>
          <div class="row"><button data-trim="1" class="${st.settings.trim !== false ? 'sel' : ''}">Skip silence</button><button data-trim="0" class="${st.settings.trim !== false ? '' : 'sel'}">Play in full</button></div></div>
      </div>
      <h2>Keep full screen</h2>
      <div class="row"><button data-fs="1" class="${st.settings.fullscreen !== false ? 'sel' : ''}">On</button><button data-fs="0" class="${st.settings.fullscreen !== false ? '' : 'sel'}">Off</button></div>
      <small>${isHomeScreenApp() ? 'The game is running from the Home Screen, so there are no browser bars to tap by mistake.' : canFullscreen() ? 'When this is on, the game fills the screen and any tap brings full screen back. Turn it off to leave the game.' : (isAppleTouch() ? 'On iPad the game does not use browser full screen (it pops up a typing warning). Add the game to the Home Screen instead for a true full screen (see Tablet tips).' : 'This browser cannot go full screen. Add the game to the Home Screen instead (see Tablet tips).')}</small>
      <details class="tips"><summary>Tablet tips: keep a child in the game</summary>
        <p><b>Any tablet:</b> add the game to the Home Screen and open it from there. It then runs like an app, with no address bar, tabs or pull-to-refresh, and it works offline.</p>
        <p><b>iPad / iPhone (Safari or Chrome):</b> tap Share, then Add to Home Screen. Lock rotation in Control Center (Safari cannot lock it for the game). To stop the child leaving the app, turn on Guided Access: Settings &gt; Accessibility &gt; Guided Access, then triple-click the side or Home button while the game is open.</p>
        <p><b>Android (Chrome):</b> tap the ⋮ menu, then Install app or Add to Home screen. Full screen also locks the game sideways. To stop the child leaving the app, turn on App pinning (Settings &gt; Security, sometimes under Other security settings), then pin the game from the Recent apps screen.</p>
      </details>
      <h2>Volume</h2>
      <div class="row"><input type="range" min="0" max="1" step="0.05" value="${st.settings.volume}" data-vol></div>
      <h2>Jump to a place</h2>
      <div class="row">${JUMPS.map((a, i) => `<button data-area="${i}">${a.name}</button>`).join('')}</div>
      <h2>Wallet</h2>
      <div class="row"><span>${st.wallet.coins} coins · ${st.wallet.shells} shells · ${st.wallet.crystals} crystals</span><button data-a="coins">Add 50 coins (testing)</button></div>
      <h2>Players</h2>
      <div class="row">${listProfiles().map((p) => { const sm = profileSummary(p.n); return `<button data-prof="${p.n}" class="${p.n === currentProfile() ? 'sel' : ''}">${ICONS[p.icon] || ''} ${esc(p.name)}${sm ? ` <small>· ${sm.rounds} games</small>` : ''}</button>`; }).join('')}
        ${listProfiles().length < MAX_PROFILES ? '<button data-a="addProf">+ Add a player</button>' : ''}</div>
      <div class="row"><label>Name of this player <input data-name maxlength="12" value="${esc((listProfiles().find((p) => p.n === currentProfile()) || {}).name || '')}"></label><button data-a="rename">Save name</button>
        ${currentProfile() !== 1 ? '<button class="warn" data-a="removeProf">Remove this player</button>' : ''}</div>
      <small>Each player has their own save, levels and wallet. Tapping another player switches to them (the game restarts on the title screen). With two or more players, the title screen shows a badge for each.</small>
      <details class="tips"><summary>Progress report</summary>${progressReport(st)}</details>
      <details class="tips" ${backup ? 'open' : ''}><summary>Backup code (move or save progress)</summary>
        <p>Browsers can clear saved games (Safari does this to sites not opened for a few weeks). Make a backup code and keep it in a note or email to yourself. It also moves this player to another device.</p>
        <div class="row"><button data-a="makeCode">Make a backup code</button>${backup ? '<button data-a="copyCode">Copy</button><button data-a="saveCode">Download</button>' : ''}</div>
        ${backup ? `<textarea readonly rows="3" data-code>${backup}</textarea>` : ''}
        <p><b>Restore:</b> paste a code here. It replaces this player's progress.</p>
        <textarea rows="3" data-restore placeholder="BOM1..."></textarea>
        <div class="row"><button class="warn" data-a="restore">Restore from code</button><span data-msg></span></div>
      </details>
      <h2>Progress</h2>
      <div class="row"><button class="warn" data-a="reset">Reset this player's progress</button></div>
      <small>Level changes apply from the next puzzle. Jumping or resetting returns to the title screen.</small>
    </div>`;
  };
  draw();
  box.hidden = false;
  box.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tier) { st.tiers[b.dataset.skill] = +b.dataset.tier; }
    else if (b.dataset.a === 'coins') { st.wallet.coins += 50; }
    else if (b.dataset.cap) { st.settings.captions = b.dataset.cap === '1'; }
    else if (b.dataset.trim) { st.settings.trim = b.dataset.trim === '1'; }
    else if (b.dataset.fs) { st.settings.fullscreen = b.dataset.fs === '1'; if (st.settings.fullscreen) enterFullscreen(); else exitFullscreen(); }
    else if (b.dataset.area) {
      const a = JUMPS[+b.dataset.area];
      st.scene = a.scene; Object.assign(st.flags, a.flags || {});
      (a.inv || []).forEach((id) => { if (!st.inv.includes(id)) st.inv.push(id); });
      game.leaving = true; saveState(st); location.reload(); return;
    } else if (b.dataset.a === 'reset') {
      if (b.dataset.sure) {
        const f = freshState(); f.tiers = st.tiers; f.settings = st.settings;
        game.state = f; game.flags = f.flags;   // so the autosave on page-hide keeps the fresh state
        game.leaving = true; saveState(f); location.reload(); return;
      }
      b.dataset.sure = '1'; b.textContent = 'Tap again to erase all progress'; return;
    } else if (b.dataset.prof) {
      const n = +b.dataset.prof;
      if (n === currentProfile()) return;
      saveState(st); switchProfile(n); game.leaving = true; location.reload(); return;
    } else if (b.dataset.a === 'addProf') {
      const n = addProfile();
      if (n) { saveState(st); switchProfile(n); game.leaving = true; location.reload(); return; }
    } else if (b.dataset.a === 'rename') {
      const name = box.querySelector('[data-name]').value.trim();
      if (name) updateProfile(currentProfile(), { name });
    } else if (b.dataset.a === 'removeProf') {
      if (b.dataset.sure) { removeProfile(currentProfile()); game.leaving = true; location.reload(); return; }
      b.dataset.sure = '1'; b.textContent = "Tap again to remove this player and their progress"; return;
    } else if (b.dataset.a === 'makeCode') {
      saveState(st);
      exportCode(st).then((c) => { backup = c; draw(); });
      return;
    } else if (b.dataset.a === 'copyCode') {
      const ta = box.querySelector('[data-code]');
      const done = () => { b.textContent = 'Copied'; };
      if (navigator.clipboard) navigator.clipboard.writeText(backup).then(done, () => { ta.select(); document.execCommand('copy'); done(); });
      else { ta.select(); document.execCommand('copy'); done(); }
      return;
    } else if (b.dataset.a === 'saveCode') {
      const name = ((listProfiles().find((p) => p.n === currentProfile()) || {}).name || 'player').replace(/[^a-z0-9]+/gi, '-');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([backup + '\n'], { type: 'text/plain' }));
      a.download = `biscuit-over-the-moon-${name}-${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(a); a.click(); a.remove();
      return;
    } else if (b.dataset.a === 'restore') {
      const code = box.querySelector('[data-restore]').value, msg = box.querySelector('[data-msg]');
      importCode(code).then((s) => {
        if (!s) { msg.textContent = 'That is not a backup code from this game.'; return; }
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to replace this player\'s progress'; msg.textContent = ''; return; }
        game.state = s; game.flags = s.flags;
        game.leaving = true; saveState(s); location.reload();
      });
      return;
    } else if (b.dataset.a === 'close') { backup = ''; box.hidden = true; box.innerHTML = ''; saveState(st); return; }
    saveState(st); applySettings(); draw();
  };
  box.oninput = (e) => {
    if (e.target.matches('[data-vol]')) { st.settings.volume = +e.target.value; applySettings(); }
  };
  box.onchange = (e) => { if (e.target.matches('[data-vol]')) { saveState(st); sfx('chime'); } };
}
