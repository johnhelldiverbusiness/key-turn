// The screen, the clock, the keyboard and the mouse. The shift itself is in sim.js, the panels in views.js.
import { screen, C } from './ega.js'; import { newShift, step, act, clock, grade, aftermath, siteStatus, tankReads, hmAt, K } from './sim.js';
import { DRAW, VIEWS, kit, binder } from './views.js'; import * as snd from './sound.js'; import { next as flatNext } from './help.js'; import { deskNext } from './deskhelp.js';
// on the 3D desk G.desk is set: the screen only shows, and the desk does the work
const next = (S, G) => (G.desk ? deskNext : flatNext)(S, G);
const q = new URLSearchParams(location.search), canvas = document.getElementById('c'), glass = document.getElementById('glass'), live = document.getElementById('live');
const s = await screen(canvas); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = { ms: 0, stage: 'boot', view: 0, page: 0, man: 'MFT', mask: true, combo: '', over: null, down: null, fast: false, say: '', sayAt: 0, sure: false, held: {}, turned: 0, t0: performance.now(), logs: ['', ''], who: 0 };
let S = null, last = 0, acc = 0, seenLog = 0, seed = 0;
const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code = () => Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
let cards = [code(), code()];

function fit() { const k = Math.max(1, Math.min(innerWidth / 640, innerHeight / 350)), n = k >= 2 ? Math.floor(k * devicePixelRatio) / devicePixelRatio : k; canvas.style.width = `${640 * n}px`; canvas.style.height = `${350 * n}px`; glass.style.setProperty('--s', n); G.k = n; } addEventListener('resize', fit); fit();
glass.hidden = localStorage.getItem('kt.glass') === '0';
const flash = (t) => { G.say = t; G.sayAt = G.ms; };
function give(a) { const r = act(S, a); if (r) { flash(r); snd.refuse(); } else { snd.click(); } return r; }
G.record = (i) => { let v; if (i < 4) { if (G.view !== 1 || S.tank !== i) return flash('SELECT THAT TANK ON THE CONSOLE FIRST.'), snd.refuse(); v = Math.round(tankReads(S, i) * 10) / 10; } else if (i === 4) { if (G.view !== 3) return flash('READ IT ON THE FACILITY BOARD.'), snd.refuse(); v = Math.round(S.temp * 10) / 10; } else { if (!S.tested) return flash('PRESS LAMP TEST ON THE CONSOLE FIRST.'), snd.refuse(); v = 1; } give({ do: 'record', k: i, v }); };
const done1 = () => localStorage.getItem('kt.done') === '1';
export function begin(n, easy = false) { seed = n; S = newShift(seed, { easy }); S.desk = !!G.desk; G.help = easy; G.helped = easy; G.pause = false; G.endAt = G.over1 = undefined; seenLog = 0; acc = 0; Object.assign(G, { stage: 'shift', view: 0, page: 0, man: 'MFT', mask: true, combo: '', fast: false, say: '', held: {}, turned: 0, grade: null }); }
const fresh = () => 1 + Math.floor(Math.random() * 99998);
const go = (i) => { G.view = (i + VIEWS.length) % VIEWS.length; snd.click(); };
const keysUp = () => S && !S.end && !S.seq && S.commit && S.inserted && S.said === true && S.operate === 'OK' && !S.late && S.t >= S.commit - 30 && !G.away;

// ---- before the shift
const BOOT = ['KEY TURN   ALERT SHIFT SIMULATION', '640K BASE MEMORY OK', 'EGA 640 X 350 OK', '', 'LAUNCH COMPLEX 374-10     LITTLE ROCK AFB', 'LGM-25C  STAGE I, STAGE II  LOADED', 'BLAST DOORS 6 7 8 9        LOCKED', 'BUTTERFLY VALVE LOCK       LOCKED', 'COMMERCIAL POWER           ON', 'PRIMARY ALERTING SYSTEM    ON', 'VAPOR DETECTION            ON', '', 'READY FOR CREW CHANGEOVER'];
function boot() { const n = Math.floor((G.ms - (G.bootAt ??= G.ms)) / (calm ? 40 : 260)); BOOT.slice(0, n).forEach((t, i) => s.text(24, 24 + i * 16, t, i === 0 ? C.white : C.grey)); if (n > BOOT.length + 4) { G.stage = 'title'; } }
function title() { s.mid(0, 640, 70, 'KEY TURN', C.white, 4); s.mid(0, 640, 140, 'TITAN II MISSILE COMBAT CREW', C.grey); s.mid(0, 640, 156, 'CHRISTMAS EVE 1983', C.grey); s.box(140, 196, 360, 62, C.dark); s.mid(0, 640, 204, 'FICTION. CODES, CARDS AND MESSAGES ARE INVENTED.', C.dark); s.mid(0, 640, 220, 'NOT MADE BY OR CONNECTED WITH', C.dark); s.mid(0, 640, 236, 'THE US AIR FORCE.', C.dark); if (G.ms % 1000 < 600) s.mid(0, 640, 286, 'PRESS ENTER', C.white); }
function logon() {
  s.text(24, 24, 'CREW CHANGEOVER', C.white); s.text(24, 40, 'TWO OFFICERS REQUIRED. BOTH CODES MUST BE ENTERED.', C.grey); ['COMMANDER', 'DEPUTY'].forEach((t, i) => { s.text(24, 84 + i * 28, `${t.padEnd(10)} CODE`, G.who === i ? C.white : C.grey); s.box(150, 81 + i * 28, 56, 20, G.who === i ? C.white : C.dark); s.text(162, 84 + i * 28, G.logs[i] + (G.who === i && G.ms % 800 < 500 && G.logs[i].length < 4 ? '_' : ''), C.lgreen); if (G.who > i) s.text(220, 84 + i * 28, 'ACCEPTED', C.lgreen); });
  s.box(380, 60, 220, 104, C.grey, C.brown); s.text(396, 68, 'CREW R-04    25 DEC 83', C.white); s.text(396, 92, `COMMANDER    ${cards[0]}`, C.white); s.text(396, 110, `DEPUTY       ${cards[1]}`, C.white); s.text(396, 136, 'DESTROY AFTER USE', C.yellow); if (G.bad) s.text(24, 150, G.bad, C.lred);
}
const FIRST = ['YOUR FIRST SHIFT IS GUIDED.', '', 'YOUR DEPUTY GIVES YOU ONE STEP AT A TIME, AT THE BOTTOM.', 'USE WHATEVER IS FLASHING.', 'THE CLOCK STOPS UNTIL YOU HAVE DONE IT. YOU CANNOT BE TOO SLOW.'];
const BRIEF = ['YOU HAVE THE SITE UNTIL THE RELIEF CREW COMES.', '', '1  TAKE THE DAILY READINGS. YOU WILL NEED THEM LATER.', '2  COPY EVERY MESSAGE ON THE SPEAKER, LETTER BY LETTER.', '3  WHEN THE VAPOR LIGHT COMES ON, FIND OUT WHY BEFORE YOU ACT.', '', 'STUCK? PRESS ?  THE CLOCK STOPS AND YOUR DEPUTY HELPS.', 'TAB    PAUSE            SPACE   WAIT, 10 TIMES FASTER', '1-7    PANELS           A-E     CHECKLISTS', 'F9     SCREEN GLASS     F10     SOUND'];
const DESK = [...BRIEF.slice(0, 5), '', 'STUCK? PRESS ? OR THE ASK DEPUTY BUTTON.', 'MOUSE   LOOK AROUND      SCROLL  LEAN IN', 'TAB     PAUSE            SPACE   WAIT, 10 TIMES FASTER', 'F10     SOUND', '', 'EVERYTHING IS DONE ON THE DESK. THIS SCREEN ONLY SHOWS.'];
function brief() { const f = !done1() && !q.get('shift'); s.text(24, 20, 'BRIEFING', C.white); s.fill(24, 35, 592, 1, C.dark); (f ? FIRST : G.desk ? DESK : BRIEF).forEach((t, i) => s.text(24, 50 + i * 18, t, i ? C.grey : C.white)); if (G.ms % 1000 < 600) s.text(24, 280, f ? 'PRESS ENTER TO START' : 'PRESS ENTER TO TAKE THE ALERT', C.white); s.text(24, 306, f ? 'S  SKIP, PLAY ON YOUR OWN' : 'G  GUIDED SHIFT', C.dark); }

// ---- the shift
function shift() {
  const c = clock(S), st = siteStatus(S), u = kit(s, G, S, give); s.fill(0, 0, 640, 14, C.grey); s.text(8, 0, 'COMPLEX 374-10  CREW R-04', C.black); s.text(232, 0, `${c.date}  ${c.time}`, C.black); s.fill(410, 0, 88, 14, { GREEN: C.green, AMBER: C.yellow, RED: C.red }[st]); s.mid(410, 88, 0, st, st === 'AMBER' ? C.black : C.white); if (S.klaxon && u.blink) { s.fill(504, 0, 72, 14, C.red); s.mid(504, 72, 0, 'KLAXON', C.white); } s.text(584, 0, G.fast ? 'WAIT' : '', C.black);
  if (G.desk) { s.hits = []; if (G.help) G.next = next(S, G); G.desk.page(s, u, S, G); s.hits = []; log(); if (G.pause) { s.box(230, 120, 180, 40, C.white, C.blue); s.mid(230, 180, 134, 'PAUSED', C.white); } return; }
  if (keysUp()) { keys(u); if (G.help) deputy(); return; }
let tx = 4; VIEWS.forEach((t, i) => { const w = t.length * 8 + 22, x = tx, on = G.view === i, call = i === 5 && S.msg && !S.msg.over && u.blink && !on; tx += w + 2; if (on) s.fill(x, 14, w, 14, C.blue); s.text(x + 3, 14, i + 1, on ? C.white : C.dark); s.text(x + 15, 14, t, call ? C.yellow : on || G.over === `v${i}` ? C.white : C.grey); s.hit(x, 14, w, 14, `v${i}`, () => go(i)); });
  [['WAIT', 496, G.fast, wait], ['PAUSE', 538, G.pause, pause], ['HELP', 588, G.help, help]].forEach(([t, x, on, run]) => { const w = t.length * 8 + 6; s.fill(x, 14, w, 14, on ? C.blue : C.black); s.text(x + 3, 14, t, on ? C.white : G.over === t ? C.white : C.grey); s.hit(x, 14, w, 14, t, run); }); s.fill(0, 28, 640, 1, C.grey);
  DRAW[G.view](s, u, S, G); binder(s, u, S, G); log(); if (G.help) deputy(); if (G.pause) { s.box(230, 120, 180, 40, C.white, C.blue); s.mid(230, 180, 126, 'PAUSED', C.white); s.mid(230, 180, 142, 'TAB TO GO ON', C.grey); }
}
// the deputy's box and the yellow frame around the thing to click: the tab first, then the checklist page, then the thing
function deputy() {
  let h = (G.next = next(S, G)); const off = h.view !== undefined && h.view !== null && h.view !== G.view && !keysUp(); if (off && !h.live) h = { ...h, say: [`CLICK ${h.view + 1} ${VIEWS[h.view]} AT THE TOP.`, h.wait || !h.hit ? h.view === 5 ? 'A MESSAGE IS COMING IN.' : '' : 'THE NEXT STEP IS ON THAT PANEL.'] }; G.line = h.say[0]; s.fill(0, 292, 640, 58, C.black); s.box(4, 293, 632, 40, C.yellow); s.text(12, 297, h.say[0], C.white); if (h.say[1]) s.text(12, 314, h.say[1], C.grey); if (G.say && G.ms - G.sayAt < 3500) s.text(8, 336, G.say, C.yellow); else s.text(8, 336, G.easy || S.easy ? 'DEPUTY' : 'DEPUTY.  ? TURNS HELP OFF', C.dark);
  const id = h.view !== undefined && h.view !== null && h.view !== G.view ? `v${h.view}` : h.page !== undefined && h.page !== G.page ? `pg${h.page}` : h.hit, b = id && s.hits.find((x) => x.id === id); G.target = b ? id : null;
  if (b && G.ms % 600 < 400) { s.box(b.x - 2, b.y - 2, b.w + 4, b.h + 4, C.yellow); s.box(b.x - 1, b.y - 1, b.w + 2, b.h + 2, C.yellow); }
}
const pause = () => { if (S.end) return; G.pause = !G.pause; G.fast = false; snd.klaxon(!G.pause && S.klaxon); }, help = () => { G.help = !G.help; if (G.help) G.helped = true; G.fast = false; };
function log() { s.fill(0, 251, 640, 1, C.grey); S.log.slice(G.help ? -3 : -6).forEach((l, i) => { const col = { red: C.lred, warn: C.yellow, good: C.lgreen, info: C.lcyan, msg: C.white }[l.kind] || C.grey; s.text(8, 253 + i * 13, hmAt(l.t).slice(0, 4), G.desk ? C.grey : C.dark); s.text(48, 253 + i * 13, l.text.slice(0, 73), col); }); s.fill(0, 334, 640, 1, C.dark); if (G.say && G.ms - G.sayAt < 3500) s.text(8, 336, G.say, C.yellow); }
function keys(u) {
  const left = S.commit - S.t, both = G.held.q && G.held.p, now = performance.now(), gap = both ? Math.abs(G.held.q - G.held.p) / 1000 : 0, held = both && gap <= K.keyGap ? (now - Math.max(G.held.q, G.held.p)) / 1000 : 0;
  s.mid(0, 640, 34, 'COMMIT TIME', C.grey); s.mid(0, 640, 50, clock({ t: S.commit }).time, C.white, 2); s.mid(0, 640, 86, left > 0 ? `${left}` : 'NOW', left > 0 ? C.yellow : C.lred, 3);
  [['COMMANDER', 'Q', 120, G.held.q], ['DEPUTY', 'P', 520, G.held.p]].forEach(([t, k, x, on]) => { s.box(x - 70, 92, 140, 132, C.grey); s.disc(x, 158, 34, C.dark); s.disc(x, 158, 30, C.grey); if (on) { s.fill(x - 24, 155, 48, 7, C.black); s.fill(x - 14, 148, 28, 20, C.yellow); } else { s.fill(x - 3, 134, 7, 48, C.black); s.fill(x - 10, 144, 20, 28, C.yellow); } s.mid(x - 70, 140, 96, t, C.white); s.mid(x - 70, 140, 204, `HOLD ${k}`, on ? C.lgreen : C.grey); });
  s.box(220, 190, 200, 16, C.grey); s.fill(222, 192, 196 * Math.min(1, held / K.keyHold), 12, C.lred); s.mid(0, 640, 212, both && gap > K.keyGap ? 'NOT TOGETHER. RELEASE BOTH.' : 'WITHIN 2 SECONDS. HOLD FOR 5.', C.grey); s.mid(0, 640, 232, 'ESC  STEP AWAY FROM THE KEYS', C.dark); log();
  if (held >= K.keyHold) { G.held = {}; const r = give({ do: 'turn' }); if (!r) { snd.clunk(); G.view = 1; G.page = 4; } }
}
function ending() {
  const g = (G.grade ??= grade(S)), a = aftermath(S); s.fill(0, 0, 640, 350, C.black); s.text(24, 14, { relief: 'SHIFT COMPLETE', launch: 'MISSILE AWAY', lost: 'MISSILE LOST', gassed: 'CONTROL CENTER LOST', evacuated: 'COMPLEX EVACUATED' }[S.end.how], S.end.how === 'relief' ? C.lgreen : C.lred, 2); const n = Math.floor((G.ms - (G.endAt ??= G.ms)) / (calm ? 60 : 420));
  a.slice(0, n).forEach((t, i) => s.text(24, 50 + i * 15, t, C.white)); const y = 60 + a.length * 15, k = n - a.length; if (k > 0) { s.text(24, y, 'INSPECTION REPORT', C.cyan); s.fill(24, y + 15, 592, 1, C.dark); }
  g.lines.slice(0, Math.max(0, k - 1)).forEach(([ok, t], i) => { s.text(24, y + 19 + i * 14, ok ? 'OK' : 'NO', ok ? C.lgreen : C.lred); s.text(56, y + 19 + i * 14, t.slice(0, 71), C.grey); });
  if (k > g.lines.length + 1) { localStorage.setItem('kt.done', '1'); s.text(400, 14, G.helped ? 'RATING, WITH HELP' : 'RATING', C.grey); s.text(400, 28, g.mark, g.mark === 'UNSATISFACTORY' ? C.lred : C.lgreen); s.text(24, 334, S.easy ? 'N  NEXT SHIFT, ON YOUR OWN     R  GUIDED SHIFT AGAIN' : `N  NEW SHIFT     R  SAME SHIFT AGAIN     SHIFT ${seed}`, C.white); }
}
// fast time never runs from 40 s before commit time until the order has expired
const nearCommit = () => S && !S.end && S.commit && !S.late && S.said !== false && S.t >= S.commit - 40;
const wait = () => { if (nearCommit()) { G.fast = false; return flash('COMMIT TIME IS CLOSE. NORMAL TIME ONLY.'); } if (S?.msg && !S.msg.over) return flash('MESSAGE IN PROGRESS.'); if (G.help) return flash('TIME RUNS BY ITSELF WHILE HELP IS ON.'); if (S?.seq) return flash('NOT NOW.'); G.pause = false; G.fast = !G.fast; G.newsAt = S.news || 0; };

function tick(ms) {
  requestAnimationFrame(tick); const dt = Math.min(0.1, (ms - last) / 1000); last = ms; G.ms = ms; s.hits = [];
  if (G.stage === 'shift' && !S.end && !G.pause) { const rate = () => { if (!G.help) return G.fast ? 10 : 1; const h = next(S, G); return h.live ? 1 : h.wait ? (S.msg && !S.msg.over ? 12 : 30) : 0; }; acc += dt * rate(); while (acc >= 1 && !S.end) { acc -= 1; second(); if (!rate()) acc = 0; if (G.fast && nearCommit()) { G.fast = false; acc = 0; flash('COMMIT TIME IS CLOSE. BACK TO NORMAL TIME.'); } if (G.fast && (S.news || 0) !== G.newsAt) { G.fast = false; acc = 0; } } }
  s.fill(0, 0, 640, 350, C.black); if (G.stage === 'shift') { if (S.end && (G.over1 ??= ms) + 2500 < ms) ending(); else shift(); } else ({ boot, title, logon, brief })[G.stage]();
}
function second() {
  step(S); if (G.away && S.t > G.away + 10) G.away = 0; snd.klaxon(S.klaxon && !S.end); const m = S.msg; if (m && m.now !== G.word) { G.word = m.now; if (m.now) snd.word(m.now.length); }
  for (; seenLog < S.log.length; seenLog++) { const l = S.log[seenLog]; live.textContent = l.text; if (l.kind === 'msg') { snd.warble(); G.away = 0; G.page = 3; } else if (l.kind === 'red' || l.kind === 'warn') { snd.beep(600); if (l.text === 'KLAXON.') G.page = 1; } else snd.beep(900); if (l.text === 'FIRE ENGINE.') snd.rumble(); }
}

// ---- hands
const at = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 640, ((e.clientY - r.top) / r.height) * 350]; };
const find = (e) => { const [x, y] = at(e); return s.hits.findLast((h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h); };
canvas.addEventListener('mousemove', (e) => { const h = find(e); G.over = h?.id ?? null; canvas.style.cursor = h ? 'pointer' : 'default'; });
canvas.addEventListener('mousedown', (e) => { snd.wake(); const h = find(e); G.down = h?.id ?? null; if (G.pause && h?.id !== 'PAUSE') return pause(); if (h) h.run(); else if (G.stage === 'title') enter(); }); addEventListener('mouseup', () => { G.down = null; });
function enter() { if (G.stage === 'boot') G.stage = 'title'; else if (G.stage === 'title') G.stage = 'logon'; else if (G.stage === 'brief') begin(seed, !done1() && !q.get('shift')); }
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; snd.wake(); const k = e.key, u = k.length === 1 ? k.toUpperCase() : k;
  if (k === 'F9') { glass.hidden = !glass.hidden; localStorage.setItem('kt.glass', glass.hidden ? '0' : '1'); return e.preventDefault(); } if (k === 'F10') { snd.mute(); flash(snd.sound.on ? 'SOUND ON.' : 'SOUND OFF.'); return e.preventDefault(); }
  if ([' ', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Tab'].includes(k)) e.preventDefault(); if (e.repeat && k !== 'Backspace') return;
  if (G.stage === 'logon') { const i = G.who; if (k === 'Backspace') G.logs[i] = G.logs[i].slice(0, -1); else if (/^[A-Z0-9]$/.test(u) && G.logs[i].length < 4) { G.logs[i] += u; snd.beep(1200); G.bad = ''; if (G.logs[i].length === 4) { if (G.logs[i] === cards[i]) { G.who++; if (G.who === 2) { seed = +q.get('shift') || fresh(); setTimeout(() => { G.stage = 'brief'; }, 700); } } else { G.bad = 'CODE NOT ACCEPTED.'; G.logs[i] = ''; snd.refuse(); } } } return; }
  if (G.stage === 'brief' && (u === 'S' || u === 'G')) return begin(seed, u === 'G');
  if (G.stage !== 'shift') { if (k === 'Enter' || k === ' ' || k === 'Escape') enter(); return; }
  if (S.end) { if (u === 'N' || u === 'R') begin(u === 'N' ? fresh() : seed, u === 'R' && S.easy); return; }
  if (G.desk && k !== 'Tab' && k !== '?' && k !== '/' && k !== ' ') { if (!G.pause) G.desk.key(k, u); return; }
  if (k === 'Tab') return pause(); if (k === '?' || k === '/') return help(); if (G.pause) return;
  if (keysUp()) { if (u === 'Q') G.held.q ??= performance.now(); if (u === 'P') G.held.p ??= performance.now(); if (k === 'Escape') { G.away = S.t; G.held = {}; } return; }
  if (k === ' ') return wait(); if (k === 'Escape') return go(0); if (k === 'ArrowRight') return go(G.view + 1); if (k === 'ArrowLeft') return go(G.view - 1);
  if (G.view === 5 && S.msg && !S.decoded) { if (k === 'Backspace') return give({ do: 'pad', text: S.pad.slice(0, -1) }); if (k === 'Enter') return S.compared ? give({ do: 'decode' }) : give({ do: 'compare' }); if (/^[A-Z0-9]$/.test(u)) { if (S.pad.length < 10) { const want = S.msg.text[S.pad.length]; if (G.help && S.msg.text.startsWith(S.pad) && (G.next?.wait || u !== want)) return flash(G.next?.wait ? 'WAIT FOR THE NEXT WORD.' : `NOT ${u}. PRESS ${want}.`), snd.refuse(); return give({ do: 'pad', text: S.pad + u }); } } }
  if (G.view === 4) { if (S.safe !== 'OPEN') { if (/^\d$/.test(u) && G.combo.length < 4) { G.combo += u; return snd.click(); } if (k === 'Backspace') { G.combo = G.combo.slice(0, -1); return; } if (k === 'Enter') { give({ do: 'safe', combo: G.combo }); G.combo = ''; return; } } else { if (/^[A-Z]$/.test(u)) { if (S.code.length < 6) give({ do: 'code', text: S.code + u }); return; } if (k === 'Backspace') return give({ do: 'code', text: S.code.slice(0, -1) }); if (k === 'Enter') return give({ do: 'operate' }); } }
  if (/^[1-7]$/.test(u)) return go(+u - 1); if (/^[A-E]$/.test(u)) { G.page = 'ABCDE'.indexOf(u); snd.click(); }
});
addEventListener('keyup', (e) => { const u = e.key.toUpperCase(); if (u === 'Q') G.held.q = undefined; if (u === 'P') G.held.p = undefined; }); addEventListener('blur', () => { G.held = {}; });
if (q.get('boot') === '0') { begin(+q.get('shift') || 1, q.get('guide') === '1'); }
G.hitOf = (id) => { const h = s.hits.find((x) => x.id === id); return h && [h.x + h.w / 2, h.y + h.h / 2]; };
window.__kt = { G, flash, pause, help, wait, get S() { return S; }, begin, act: (a) => give(a), run: (n) => { for (let i = 0; i < n && !S.end; i++) second(); }, cards };
requestAnimationFrame(tick);
