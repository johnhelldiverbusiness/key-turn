// One alert shift at a Titan II complex. No drawing here: newShift(seed), step(S) once per game second, act(S, a).
// Everything follows from the seed, so a shift can be played again. What is real and what is a game setting: SOURCES.md.
export const K = { // game settings
  alarm: 5, autoPurge: 10, purge: 0.35, spray: 0.5, lag: 20, dwell: 15, lockout: 120, // ppm, ppm, share left, share left, s, s, s
  bandLo: 9, bandHi: 14, psiPerF: 0.5, warmF: 0.025, coolF: 0.06, duct: 60, burst: 24, collapse: 4, seepAt: 15, noLaunch: 6.5,
  walk: { LCC: 0, VDAP: 40, L2: 90, L3: 110, L7: 155, L8: 170 }, swap: 60, wash: 90, look: 10, pts: 480, ptsWork: 120,
  hurt: 10, hurtMask: 60, letter: 1.6, sumpFull: 90, keyGap: 2, keyHold: 5, hush: 180, commitLate: 60,
};
export const TANKS = ['ST I OXID', 'ST I FUEL', 'ST II OXID', 'ST II FUEL'];
export const SELECT = ['EF-102 EXH', 'DUCT LVL 2', 'DUCT LVL 7', 'OXID PUMP RM', 'FUEL PUMP RM', 'EQUIP LVL 6'];
export const PLACES = { LCC: 'CONTROL CENTER', VDAP: 'BLAST LOCK, VAPOR PANEL', L2: 'SILO LEVEL 2', L3: 'SILO LEVEL 3', L7: 'SILO LEVEL 7', L8: 'SILO LEVEL 8' };
export const CAUSES = { drift: 'METER DRIFT, NO VAPOR', leak: 'STAGE I OXIDIZER LEAK', pump: 'VAPOR IN OXID PUMP ROOM', warm: 'LAUNCH DUCT COOLING LOST' };
export const PHON = { A: 'ALPHA', B: 'BRAVO', C: 'CHARLIE', D: 'DELTA', E: 'ECHO', F: 'FOXTROT', G: 'GOLF', H: 'HOTEL', I: 'INDIA', J: 'JULIETT', K: 'KILO', L: 'LIMA', M: 'MIKE', N: 'NOVEMBER', O: 'OSCAR', P: 'PAPA', Q: 'QUEBEC', R: 'ROMEO', S: 'SIERRA', T: 'TANGO', U: 'UNIFORM', V: 'VICTOR', W: 'WHISKEY', X: 'X-RAY', Y: 'YANKEE', Z: 'ZULU', 0: 'ZERO', 1: 'ONE', 2: 'TWO', 3: 'THREE', 4: 'FOUR', 5: 'FIVE', 6: 'SIX', 7: 'SEVEN', 8: 'EIGHT', 9: 'NINER' };
export const SEQ = [['LAUNCH ENABLE', 1], ['BATTERIES ACTIVATED', 4], ['APS POWER', 28], ['SILO SOFT', 31], ['GUIDANCE GO', 50], ['FIRE ENGINE', 55], ['LIFT-OFF', 58]]; // light, s after the key turn
export const MSG_LEN = 10; // type 2, card 1, authenticator 5, minutes to commit 2

export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O on the cards: too close to 1 and 0
const START = Date.UTC(1983, 11, 25, 2, 0, 0);
const two = (n) => String(n).padStart(2, '0');
export const clock = (S) => { const d = new Date(START + S.t * 1000); return { date: `${two(d.getUTCDate())} DEC 83`, time: `${two(d.getUTCHours())}${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}Z`, hm: `${two(d.getUTCHours())}${two(d.getUTCMinutes())}` }; };
export const hmAt = (t) => { const d = new Date(START + t * 1000); return `${two(d.getUTCHours())}${two(d.getUTCMinutes())}Z`; };

export function newShift(seed, { easy = false } = {}) { // easy: the guided first shift, one fault and no other trouble
  const r = rng(seed), pick = (L) => L[Math.floor(r() * L.length)], word = (n) => Array.from({ length: n }, () => pick([...ABC])).join('');
  const types = new Set(); while (types.size < 3) types.add(word(2)); const [TEST, EXEC, TERM] = types;
  const cards = {}; while (Object.keys(cards).length < 4) cards[pick([...ABC])] = word(5);
  const S = {
    seed, t: 0, log: [], end: null, r,
    cause: pick(Object.keys(CAUSES)), fixed: false, lit: null, truth: r() < 0.75 ? 'balloons' : 'unknown',
    base: TANKS.map(() => 10.6 + r() * 1.8), temp: K.duct, leak: 0, lost: 0, room: 0, driftTo: 5.6 + r() * 2, drift: 0, zero: 0, zones: SELECT.map(() => 0), meter: 0, sel: 0, selAt: 0, seen: {},
    chiller: true, remote: r() < 0.5, spare: false, power: 'COMMERCIAL', diesel: 0,
    purge: false, auto: false, spray: false, sump: 10, wet: 0, klaxon: false, alarm: false, surface: 0, sector: 0, tank: 0, tested: false,
    crew: ['BMAT', 'MFT'].map((id) => ({ id, at: 'LCC', pos: 0, to: null, mask: false, hurt: false, job: null, dose: 0 })),
    pts: null, called: null, reports: [], faults: [], rec: {}, ticks: {}, acts: {},
    codes: { TEST, EXEC, TERM }, cards, bvlc: word(6), combo: String(1000 + Math.floor(r() * 9000)),
    safe: 'LOCKED', msg: null, msgs: [], pad: '', dep: '', compared: false, decoded: null, cb103: false, code: '', operate: null, inserted: false, keys: { a: null, b: null }, seq: null, commit: null, tries: 0,
  };
  const n = ['bulb', 'meter', 'power', 'sector'], one = n.splice(Math.floor(r() * 4), 1)[0], other = pick(n);
  S.nuis = [one, other]; S.bulb = S.nuis.includes('bulb') ? pick(['CHILLED WATER', 'OXI VAPOR']) : null; S.badTank = S.nuis.includes('meter') ? Math.floor(r() * 4) : -1; S.badBy = -(2.5 + r() * 2);
  const at = 330 + Math.floor(r() * 120); S.onset = S.cause === 'warm' ? at - 130 : at;
  S.plan = [[130 + Math.floor(r() * 40), 'test']]; if (S.nuis.includes('power')) S.plan.push([230 + Math.floor(r() * 60), 'power']); if (S.nuis.includes('sector')) S.plan.push([200 + Math.floor(r() * 500), 'sector']);
  const x = r(); S.final = x < 0.4 ? 'EXEC' : x < 0.6 ? 'BAD' : 'TERM'; S.finalAt = at + 420 + Math.floor(r() * 260); S.plan.push([S.finalAt - 230, 'ready'], [S.finalAt - 110, 'tracks'], [S.finalAt, 'final']); S.relief = S.finalAt + 600;
  if (easy) { Object.assign(S, { easy, cause: 'pump', nuis: [], bulb: null, badTank: -1, final: 'TERM', truth: 'balloons', onset: 200, finalAt: 1100, relief: 1220 }); S.plan = [[60, 'test'], [900, 'ready'], [1000, 'tracks'], [1100, 'final']]; }
  say(S, 'CREW CHANGEOVER COMPLETE. YOU HAVE THE ALERT.'); say(S, 'DEPUTY: DAILY SHIFT VERIFICATION IS NEXT.');
  return S;
}
const say = (S, text, kind = '') => { S.log.push({ t: S.t, text, kind }); S.news = (S.news || 0) + (kind ? 1 : 0); };
const note = (S, k) => { S.acts[k] ??= S.t; };

// ---- what the instruments show
export const psi = (S, i) => { const warm = (S.temp - K.duct) * K.psiPerF; return Math.max(0, S.base[i] + warm - (i === 0 ? S.lost : 0)); };
export const tankReads = (S, i) => Math.max(0, psi(S, i) + (i === S.badTank ? S.badBy : 0));
export const panelMan = (S) => S.crew.find((c) => c.at === 'VDAP' && !c.to && !c.hurt) || (S.desk ? { id: 'CDR' } : undefined); // desk: the 3D desk has its own repeater of the panel
export const lampWorks = (S, name) => S.bulb !== name;
export const watered = (S) => S.spray || S.wet > 0;
export const siteStatus = (S) => (S.alarm || S.surface === 2 ? 'RED' : S.zero < -1 || S.drift > 5 ? 'RED' : !S.chiller || S.power !== 'COMMERCIAL' ? 'AMBER' : 'GREEN');
const settled = (S) => S.t - S.selAt >= K.dwell;

// ---- one second
export function step(S) {
  if (S.end) return; S.t++;
  for (const [t, what] of S.plan) if (t === S.t) event(S, what);
  if (S.t >= S.onset && !S.fixed) {
    if (S.cause === 'drift') S.drift = Math.min(S.driftTo, S.drift + 0.06);
    if (S.cause === 'pump') S.room = Math.min(34, S.room + 0.22);
    if (S.cause === 'leak') S.leak = Math.min(150, S.leak + 0.13);
    if (S.cause === 'warm' && S.t === S.onset) S.chiller = false;
  }
  if (S.leak > 0) S.lost += 0.0003 * Math.min(S.leak, 25); // the tank loses pressure
  if (S.power === 'LOST' && --S.diesel <= 0) { S.power = 'STANDBY'; say(S, 'DIESEL ON LINE. STANDBY POWER.', 'warn'); }
  S.temp += S.chiller && S.power !== 'LOST' ? -Math.min(K.coolF, S.temp - K.duct) : S.temp < 88 ? K.warmF : 0;
  const ox = psi(S, 0); if (ox > K.burst && !S.burst) { S.burst = true; S.leak = 60; S.cause2 = 'burst'; S.fixed = false; say(S, 'LOUD REPORT FROM THE SILO. STAGE I OXIDIZER VENT HAS LET GO.', 'red'); }
  // vapor by place; the exhaust fan draws from the duct and a little from the pump room
  const v = (S.purge || S.auto ? K.purge : 1) * (S.spray ? K.spray : 1), seep = Math.max(0, ox - K.seepAt) * 3, z7 = S.leak * v, pr = S.room * (S.purge || S.auto ? 0.7 : 1), ef = (0.45 * S.leak + 0.3 * S.room + seep) * v;
  [ef, 0.3 * ef + seep * 0.6 * v, z7, pr, 0, 0.25 * pr].forEach((x, i) => { S.zones[i] += (x - S.zones[i]) / K.lag; });
  if (S.spray) { S.sump = Math.min(120, S.sump + 0.8); S.wet = K.lockout; } else { if (S.wet > 0) S.wet--; S.sump = Math.max(10, S.sump - 0.12); }
  // the meter: during water lockout it samples equipment level 6 only
  const i = watered(S) ? 5 : S.sel, real = S.zones[i], wob = real * 0.14 * Math.sin(S.t * 1.7) + (S.t % 7 < 2 ? 0.2 : 0) * (real > 0.5 ? 1 : 0), want = Math.max(0, real + wob + S.drift + S.zero);
  S.meter += (want - S.meter) * 0.35; const steady = real + S.drift + S.zero;
  if (panelMan(S) && settled(S) && !watered(S)) S.seen[S.sel] = { ppm: S.meter, moving: real > 1, t: S.t };
  if (!S.alarm && steady >= K.alarm) { S.alarm = true; const quiet = S.hush !== undefined && S.t - S.hush < K.hush; S.klaxon = !quiet; S.lit ??= S.t; say(S, quiet ? 'VAPOR LIGHT ON.' : 'KLAXON.', quiet ? 'warn' : 'red'); if (!lampWorks(S, 'OXI VAPOR')) say(S, 'DEPUTY: NO LIGHT ON THE CONSOLE.', 'warn'); }
  if (S.alarm && steady < K.alarm - 1) { S.alarm = false; S.klaxon = false; say(S, 'VAPOR LIGHT OUT.', 'good'); }
  if (!S.auto && !S.purge && steady >= K.autoPurge) { S.auto = true; say(S, 'PURGE STARTED AUTOMATICALLY.', 'warn'); } if (S.auto && S.zones[0] < 1 && steady < 2.5) S.auto = false;
  S.crew.forEach((c) => man(S, c));
  if (S.pts) team(S);
  if (S.msg) speak(S);
  if (S.cause === 'warm' && !S.fixed && S.chiller && S.t > S.onset && S.temp < K.duct + 4) { S.fixed = true; say(S, 'LAUNCH DUCT TEMPERATURE COMING BACK TO NORMAL.', 'good'); }
  if (S.seq) sequence(S);
  if (S.commit && !S.seq && S.t > S.commit + K.commitLate && !S.late) { S.late = true; say(S, 'COMMIT TIME HAS PASSED.', 'red'); }
  if (psi(S, 0) < K.collapse) return over(S, 'lost', 'STAGE I OXIDIZER TANK HAS COLLAPSED. MISSILE LOST.');
  if (S.zones[0] > 75) return over(S, 'gassed', 'VAPOR HAS REACHED THE CONTROL CENTER.');
  const danger = S.leak > 0 || S.burst || S.room > 4 || (!S.chiller && S.temp > K.duct + 4);
  if (S.t >= S.relief && danger && !S.held) { S.held = true; say(S, 'RELIEF CREW HELD AT THE GATE. HAZARD ON SITE.', 'warn'); }
  if (S.t >= S.relief && !danger && !S.seq && !S.crew.some((c) => c.at !== 'LCC' && !c.hurt) && !(S.pts && !S.pts.done)) over(S, 'relief', 'RELIEF CREW AT THE GATE. CHANGEOVER COMPLETE.');
  if (S.t >= S.relief + 2400) over(S, 'relief', 'RELIEF CREW AT THE GATE. CHANGEOVER COMPLETE.');
}
function event(S, what) {
  if (what === 'test') start(S, 'TEST');
  if (what === 'final') start(S, S.final);
  if (what === 'power') { S.power = 'LOST'; S.diesel = 25 + Math.floor(S.r() * 30); S.chiller = false; say(S, 'COMMERCIAL POWER LOST. DIESEL STARTING.', 'red'); }
  if (what === 'sector') { S.sector = 1 + Math.floor(S.r() * 3); say(S, `SURVEILLANCE ALARM, SECTOR ${S.sector}.`, 'warn'); }
  if (what === 'ready') say(S, 'COMMAND POST: INCREASED READINESS. NO REASON GIVEN.', 'warn');
  if (what === 'tracks') say(S, 'COMMAND POST: 99 UNIDENTIFIED TRACKS. FIGHTERS UP. STAND BY.', 'warn');
}

// ---- people
function man(S, c) {
  if (c.hurt) return; const goal = c.to ? K.walk[c.to] : null;
  if (c.to) { c.pos += Math.sign(goal - c.pos); if (c.pos === goal) { c.at = c.to; c.to = null; if (c.at === 'LCC') { c.mask = false; say(S, `${c.id} BACK IN CONTROL CENTER.`); } else if (c.at === 'VDAP') say(S, `${c.id} AT VAPOR PANEL.`, 'info'); else c.job = { what: 'look', left: K.look }; } else c.at = 'WAY'; }
  const here = c.pos >= K.walk.L8 - 3 ? S.zones[3] : c.pos >= 140 ? S.zones[2] : c.pos >= 80 ? S.zones[1] : c.pos >= 35 ? S.zones[0] * 0.12 : 0;
  if (here > (c.mask ? K.hurtMask : K.hurt)) { if (++c.dose === 8) say(S, `${c.id}: VAPOR HERE. IT BURNS.`, 'red'); if (c.dose > 35) { c.hurt = true; c.to = c.job = null; say(S, `${c.id} IS DOWN. NO ANSWER ON THE NET.`, 'red'); note(S, 'hurt'); } } else c.dose = Math.max(0, c.dose - 0.2);
  if (c.job && --c.job.left <= 0) { const w = c.job.what; c.job = null; done(S, c, w); }
}
function done(S, c, w) {
  const lead = S.crew.find((x) => x.at === c.at && !x.hurt) === c; if (!lead) return; const who = c.id, at = c.at;
  if (w === 'look') {
    note(S, `look${at}`);
    const s = at === 'L2' ? (S.chiller ? 'CHILLED WATER PUMP RUNNING. NOTHING WRONG HERE.' : S.power !== 'COMMERCIAL' || S.remote ? 'CHILLED PUMP STOPPED. ONLY THE BREAKER TRIPPED.' : 'CHILLED WATER PUMP STOPPED. SHAFT IS SEIZED.')
      : at === 'L3' ? (S.power === 'STANDBY' ? 'DIESEL RUNNING, OIL TEMPERATURE GOOD.' : 'DIESEL ON STANDBY. AIR HANDLER RUNNING.')
        : at === 'L7' ? (S.leak > 4 ? 'RED-BROWN VAPOR, LIQUID UNDER STAGE I.' : 'STAGE I DRY. NO VAPOR.')
          : S.room > 4 ? 'PUMP ROOM DRAIN VALVE WEEPING. VAPOR AT FLOOR.' : 'PUMP ROOM DRY. NO VAPOR.';
    say(S, `${who}, ${PLACES[at]}: ${s}`, 'info');
  }
  if (w === 'swap') { S.spare = true; S.chiller = true; note(S, 'swap'); say(S, `${who}: SPARE CHILLED WATER PUMP RUNNING.`, 'good'); }
  if (w === 'wash') { if (S.cause === 'pump' && !S.fixed) { S.fixed = true; S.room = 0; note(S, 'wash'); say(S, `${who}: DRAIN VALVE CLOSED, FLOOR WASHED DOWN.`, 'good'); } else say(S, `${who}: VALVE WAS ALREADY CLOSED.`, 'info'); }
}
function team(S) {
  const p = S.pts; if (p.done) return;
  if (!p.here && S.t >= p.at) { p.here = true; say(S, 'PROPELLANT TRANSFER TEAM AT THE GATE. SUITS ON.', 'info'); }
  if (!p.here) return;
  if (S.crew.some((c) => c.pos > 45 && !c.hurt)) { if (!p.wait) { p.wait = true; say(S, 'TEAM CHIEF: CLEAR THE SILO BEFORE WE GO IN.', 'warn'); } return; }
  if (S.leak > 4 && !S.purge && !S.auto) { if (!p.air) { p.air = true; say(S, 'TEAM CHIEF: WE NEED THE PURGE ON.', 'warn'); } return; }
  p.work = (p.work || 0) + 1; if (p.work < K.ptsWork) return; p.done = true;
  if (S.leak > 0) { S.leak = 0; S.burst = false; S.fixed = true; say(S, 'TEAM CHIEF: LEAK STOPPED. STAGE I OXIDIZER BEING REPRESSURIZED.', 'good'); S.lost = 0; } else say(S, 'TEAM CHIEF: WE FIND NO LEAK. WHO CALLED US?', 'warn');
}

// ---- messages
function start(S, kind) {
  const L = Object.keys(S.cards), card = L[Math.floor(S.r() * L.length)]; let auth = S.cards[card];
  if (kind === 'BAD') { const i = Math.floor(S.r() * 5); let c; do c = ABC[Math.floor(S.r() * ABC.length)]; while (c === auth[i]); auth = auth.slice(0, i) + c + auth.slice(i + 1); }
  const type = kind === 'TEST' ? S.codes.TEST : kind === 'TERM' ? S.codes.TERM : S.codes.EXEC, mins = kind === 'EXEC' || kind === 'BAD' ? 5 : Math.floor(S.r() * 90) + 10, text = `${type}${card}${auth}${two(mins)}`;
  S.msg = { kind, text, at: S.t + 7, i: -1, round: 0, now: '' }; S.pad = ''; S.dep = ''; S.compared = false; S.decoded = null; S.msgs.push({ kind, text, t: S.t });
  // the deputy sometimes mishears one character
  const like = { B: 'D', D: 'B', M: 'N', N: 'M', F: 'S', S: 'F', P: 'T', T: 'P', 5: '9', 9: '5' }; const cand = [...text].map((c, i) => (like[c] ? i : -1)).filter((i) => i >= 0); S.dep = text;
  if (!S.easy && cand.length && S.r() < 0.4) { const i = cand[Math.floor(S.r() * cand.length)]; S.dep = text.slice(0, i) + like[text[i]] + text.slice(i + 1); }
  say(S, 'WARBLE TONE ON THE SPEAKER. COPY.', 'msg');
}
function speak(S) {
  const m = S.msg; if (m.over) return; const i = Math.floor((S.t - m.at) / 2); if (S.t < m.at || i === m.i) return; m.i = i; // a character every 2 seconds, read twice
  const n = i - m.round * (MSG_LEN + 4); if (n < 0) return; if (n < MSG_LEN) { m.now = PHON[m.text[n]]; m.k = n; } else if (n === MSG_LEN) { m.now = m.round ? 'END OF MESSAGE' : 'I SAY AGAIN'; m.k = -1; } else m.now = '';
  if (n >= MSG_LEN + 3) { if (m.round) { m.over = true; m.now = ''; say(S, 'MESSAGE ENDS. DEPUTY: I HAVE A COPY.', 'info'); } else m.round = 1; }
}
export const KINDS = { TEST: 'TEST. NO ACTION.', TERM: 'EXERCISE TERMINATED. RETURN TO NORMAL ALERT.', EXEC: 'EXECUTE.' };
export const cardFor = (S) => S.cards[S.pad[2]] || null;

// ---- the end of a launch
function sequence(S) {
  const q = S.seq; q.t++; if (q.stop) return;
  for (const [name, t] of SEQ) if (q.t === t) {
    if (name === 'GUIDANCE GO' && psi(S, 0) < K.noLaunch) { q.stop = true; say(S, 'NO GUIDANCE GO. HOLD. STAGE I OXIDIZER PRESSURE LOW.', 'red'); note(S, 'hold'); S.seq = null; S.commit = null; return; }
    q.lit = name; say(S, `${name}.`, name === 'LIFT-OFF' ? 'red' : 'info'); if (name === 'SILO SOFT') say(S, 'SILO DOOR OPENING.', 'warn'); if (name === 'LIFT-OFF') S.gone = true;
  }
  if (q.t === 70) say(S, 'SOUND FADES.'); if (q.t === 84) over(S, 'launch', 'NO FURTHER TRAFFIC ON ANY NET.');
}
const over = (S, how, text) => { say(S, text, how === 'relief' ? 'good' : 'red'); S.end = { how, t: S.t, text }; S.msg = null; };

// ---- what the commander does. Returns a refusal in words, or nothing.
export function act(S, a) {
  if (S.end) return 'SHIFT IS OVER.'; const c = a.who && S.crew.find((x) => x.id === a.who); S.did = (S.did || 0) + 1;
  switch (a.do) {
    case 'tank': S.tank = a.n; return;
    case 'lamp': S.tested = true; S.lampAt = S.t; note(S, 'lamp'); say(S, S.bulb && !S.bulbFixed ? `LAMP TEST: ${S.bulb} DARK. BULB REPLACED.` : 'LAMP TEST: ALL LIGHTS GOOD.', S.bulb ? 'info' : ''); S.bulb = null; return;
    case 'silence': S.klaxon = false; S.hush = S.t; return;
    case 'purge': S.purge = !S.purge; S.auto = false; if (S.purge) note(S, 'purge'); say(S, S.purge ? 'PURGE ON.' : 'PURGE OFF.'); return;
    case 'spray': S.spray = !S.spray; if (S.spray) note(S, 'spray'); say(S, S.spray ? 'LAUNCH DUCT SPRAY ON. VAPOR PANEL LOCKED OUT.' : 'LAUNCH DUCT SPRAY OFF.', 'warn'); return;
    case 'surface': if (a.n === S.surface) return; S.surface = a.n ?? (S.surface + 1) % 3; if (S.surface === 2) note(S, 'surface'); say(S, `SURFACE WARNING ${['OFF, GREEN BEACON', 'AMBER', 'RED, SIREN ON'][S.surface]}.`); return;
    case 'sector': if (!S.sector) return 'NO SURVEILLANCE ALARM.'; say(S, `SECTOR ${S.sector}: NOTHING ON THE FENCE. BLOWING SNOW. RESET.`); S.sector = 0; note(S, 'sector'); return;
    case 'chiller': if (S.chiller) return 'PUMP IS RUNNING.'; if (S.power === 'LOST') return 'NO POWER.'; note(S, 'restart'); if (S.cause === 'warm' && S.t >= S.onset && !S.remote) { S.tripped = true; say(S, 'CHILLED WATER PUMP TRIPS AGAIN.', 'warn'); return; } S.chiller = true; say(S, 'CHILLED WATER PUMP RUNNING.', 'good'); return;
    case 'power': if (S.power !== 'STANDBY') return 'NOT ON STANDBY POWER.'; S.power = 'COMMERCIAL'; say(S, 'COMMERCIAL POWER IS BACK. TRANSFERRED.'); return;
    case 'send': {
      const silo = !['LCC', 'VDAP'].includes(a.to), inside = c && !c.hurt && c.pos > 45, L = silo ? S.crew : inside ? S.crew.filter((x) => !x.hurt && x.pos > 45) : [c]; if (!PLACES[a.to] || !L[0]) return 'NO SUCH PLACE.'; if (L.some((x) => x.hurt)) return silo ? 'TWO PEOPLE ARE NEEDED IN THE SILO.' : 'NO ANSWER.';
      if (L.every((x) => x.at === a.to && !x.to)) return 'ALREADY THERE.'; if (S.seq && a.to !== 'LCC') return 'LAUNCH SEQUENCE RUNNING.'; if (S.pts?.here && !S.pts.done && silo) return 'TRANSFER TEAM IS IN THE SILO.';
      if (silo && L.some((x) => Math.abs(x.pos - L[0].pos) > 3)) return 'BRING THEM TOGETHER FIRST. TWO PEOPLE TO A PAIR.';
      L.forEach((x) => { if (a.mask !== undefined && x.at === 'LCC') x.mask = a.mask; x.to = a.to; x.job = null; }); if (silo) { note(S, 'silo'); if (S.alarm && !L[0].mask) note(S, 'bare'); }
      say(S, `${L.map((x) => x.id).join(' AND ')} TO ${PLACES[a.to]}${silo || a.to === 'VDAP' ? (L[0].mask ? ', CATEGORY IV.' : ', NO MASK.') : '.'}`); return;
    }
    case 'select': if (!panelMan(S)) return 'NO ONE AT THE VAPOR PANEL.'; S.sel = a.n; S.selAt = S.t; return;
    case 'zero': if (!panelMan(S)) return 'NO ONE AT THE VAPOR PANEL.'; if (!settled(S)) return 'METER NOT SETTLED.'; note(S, 'zero'); S.zeroSeen = SELECT.filter((_, i) => S.seen[i] && S.seen[i].t > (S.lit || 0) - 1).length; { const was = S.zones[S.sel] + S.drift; if (was > 1.5 && S.zones[S.sel] > 1.5) S.masked = true; S.zero = -was; } if (S.cause === 'drift' && S.t >= S.onset && S.drift >= 1) { S.fixed = true; S.zero = -S.drift; } say(S, `${panelMan(S).id}: METER SET TO ZERO.`, 'info'); return;
    case 'job': { const at = S.crew[0].at; if (S.crew.some((x) => x.at !== a.at || x.to || x.hurt)) return 'NEEDS BOTH TECHNICIANS THERE.'; if (S.crew.some((x) => x.job)) return 'STILL WORKING.'; if (a.what === 'swap' && at !== 'L2') return 'PUMPS ARE ON LEVEL 2.'; if (a.what === 'wash' && at !== 'L8') return 'PUMP ROOM IS ON LEVEL 8.'; if (a.what === 'swap' && S.chiller) return 'PUMP IS RUNNING.'; S.crew.forEach((x) => { x.job = { what: a.what, left: K[a.what] }; }); say(S, a.what === 'swap' ? 'STARTING SPARE CHILLED WATER PUMP.' : 'CLOSING DRAIN VALVE, WASHING DOWN.'); return; }
    case 'report': if (S.commit) return 'NO ANSWER. LINE IS DEAD.'; S.called = a.cause; S.reports.push({ t: S.t, cause: a.cause }); say(S, `COMMAND POST COPIES: ${CAUSES[a.cause]}.`); return;
    case 'pts': if (S.commit) return 'NO ANSWER. LINE IS DEAD.'; if (S.pts) return 'TEAM IS ALREADY COMING.'; S.pts = { at: S.t + K.pts }; note(S, 'pts'); say(S, `TRANSFER TEAM LEAVING NEXT COMPLEX. HERE ABOUT ${hmAt(S.t + K.pts)}.`, 'info'); return;
    case 'confirm': note(S, 'confirm'); if (S.commit) { say(S, 'COMMAND POST LINE: DEAD.', 'warn'); return; } say(S, 'COMMAND POST: NOTHING FOR YOU. STAY OFF THE LINE.'); return;
    case 'record': S.rec[a.k] = a.v; return;
    case 'tick': S.ticks[a.k] = S.ticks[a.k] ? undefined : S.t; return;
    case 'pad': if (!S.msgs.length) return 'NOTHING TO COPY.'; if (a.text.length <= MSG_LEN) { S.pad = a.text; S.compared = false; S.decoded = null; } return;
    case 'compare': if (!S.msg?.over) return 'DEPUTY IS STILL COPYING.'; if (S.pad.length < MSG_LEN) return 'YOUR COPY IS NOT COMPLETE.'; S.compared = true; { const d = [...S.pad].map((x, i) => (x === S.dep[i] ? 0 : i + 1)).filter(Boolean); say(S, d.length ? `COPIES DIFFER AT CHARACTER ${d.join(', ')}.` : 'BOTH COPIES AGREE.', d.length ? 'warn' : 'good'); } S.agree = S.pad === S.dep; return;
    case 'repeat': if (!S.msg?.over) return 'SPEAKER IS STILL READING.'; if (S.msg.repeated) return 'NO REPEAT. ONE ONLY.'; S.msg.repeated = true; Object.assign(S.msg, { over: false, at: S.t + 5, i: -1, round: 1 }); S.msg.at -= 2 * (MSG_LEN + 4); S.dep = S.msg.text; S.compared = false; say(S, 'REPEAT REQUESTED.'); return;
    case 'decode': { if (!S.compared) return 'COMPARE COPIES FIRST.'; const k = Object.keys(S.codes).find((x) => S.codes[x] === S.pad.slice(0, 2)); S.decoded = k || 'NONE'; const m = S.msgs.at(-1); m.decoded = k || 'NONE'; m.copy = S.pad; say(S, k ? `MESSAGE TYPE: ${KINDS[k]}` : 'NO SUCH MESSAGE TYPE. CHECK YOUR COPY.', k === 'EXEC' ? 'red' : 'info'); if (k === 'EXEC') { S.commit = m.t + 60 * +S.pad.slice(8) + 40; say(S, `COMMIT TIME ${clock({ t: S.commit }).time}. OPEN THE SAFE.`, 'red'); } if (k === 'TERM' || k === 'TEST') S.commit = null; return; }
    case 'safe': if (S.safe === 'OPEN') return 'SAFE IS OPEN.'; if (a.combo !== S.combo) return 'WRONG COMBINATION.'; S.safe = 'OPEN'; note(S, 'safe'); if (S.decoded !== 'EXEC') note(S, 'safeEarly'); say(S, 'BOTH LOCKS OFF. SAFE OPEN.', 'warn'); return;
    case 'auth': if (S.safe !== 'OPEN') return 'CARDS ARE IN THE SAFE.'; if (S.decoded !== 'EXEC') return 'NO MESSAGE TO AUTHENTICATE.'; S.said = a.ok; note(S, a.ok ? 'authYes' : 'authNo'); say(S, a.ok ? 'YOU CALL IT AUTHENTIC. DEPUTY: I CONCUR.' : 'YOU CALL IT NOT AUTHENTIC. MESSAGE SET ASIDE.', a.ok ? 'red' : 'warn'); if (!a.ok) S.commit = null; return;
    case 'insert': if (S.safe !== 'OPEN') return 'KEYS ARE IN THE SAFE.'; S.inserted = !S.inserted; say(S, S.inserted ? 'SEALS BROKEN. BOTH KEYS IN.' : 'KEYS OUT.'); return;
    case 'cb103': if (!S.crew.some((x) => x.id === 'BMAT' && x.at === 'LCC' && !x.hurt)) return 'BMAT IS NOT IN THE CONTROL CENTER.'; S.cb103 = !S.cb103; say(S, `BMAT: CIRCUIT BREAKER 103 ${S.cb103 ? 'SET' : 'OFF'}.`); return;
    case 'code': if (S.crew.some((x) => x.at !== 'LCC' || x.hurt)) return 'BMAT AND MFT MUST BOTH BE AT THE PANEL.'; if (a.text.length <= 6) { S.code = a.text; S.operate = null; } return;
    case 'operate': if (S.crew.some((x) => x.at !== 'LCC' || x.hurt)) return 'BMAT AND MFT MUST BOTH BE AT THE PANEL.'; if (!S.cb103) return 'NO POWER. CIRCUIT BREAKER 103 IS OFF.'; if (S.code.length < 6) return 'SIX CHARACTERS.'; if (++S.tries > 7) { S.operate = 'DEAD'; say(S, 'NO RESPONSE FROM VALVE LOCK.', 'red'); return; } S.operate = S.code === S.bvlc ? 'OK' : 'NO'; say(S, S.operate === 'OK' ? 'OPERATE INITIATE. OPERATE OK.' : 'OPERATE INITIATE. NO OPERATE OK. CHECK CODE.', 'warn'); return;
    case 'turn': return turn(S);
    case 'shutdown': if (!S.seq) return 'NO SEQUENCE RUNNING.'; if (S.seq.t >= 55) return 'TOO LATE. ENGINE HAS FIRED.'; S.seq = null; note(S, 'shutdown'); say(S, 'SHUTDOWN. SEQUENCE STOPPED.', 'warn'); S.commit = null; return;
    case 'evacuate': over(S, 'evacuated', 'COMPLEX EVACUATED. CREW 2000 FEET UPWIND.'); return;
    default: return 'NO SUCH ACTION.';
  }
}
function turn(S) {
  if (S.seq) return; if (!S.inserted) return 'KEYS ARE NOT IN.'; if (S.said !== true) return 'DEPUTY: NOT UNTIL IT IS AUTHENTICATED.'; if (!S.commit) return 'DEPUTY: WE HAVE NO ORDER.'; if (S.t < S.commit) { S.early = true; return 'DEPUTY: NOT YET. WAIT FOR COMMIT TIME.'; }
  if (S.late) return 'DEPUTY: COMMIT TIME HAS PASSED.';
  if (S.operate !== 'OK') { say(S, 'LAUNCH DISABLE. VALVE IS STILL LOCKED.', 'red'); return; }
  note(S, 'turn'); S.seq = { t: 0, lit: null }; say(S, 'KEYS TURNED AND HELD.', 'red');
}

// ---- the inspector's sheet
export function grade(S) {
  const L = [], A = S.acts, add = (ok, text) => L.push([ok, text]), how = S.end?.how, m = S.msgs.at(-1), bad = m?.kind === 'BAD', ex = m?.kind === 'EXEC', dsv = Object.keys(S.rec).length;
  add(dsv >= 6, `DAILY VERIFICATION: ${dsv} OF 6 READINGS TAKEN`);
  if (S.lit) { add(S.called === S.cause, `FAULT: ${CAUSES[S.cause]}. REPORTED: ${S.called ? CAUSES[S.called] : 'NOTHING'}`); add(S.fixed && !S.masked, S.masked && !S.fixed ? 'METER ZEROED OVER REAL VAPOR' : S.fixed ? 'FAULT CLEARED' : 'FAULT NOT CLEARED'); }
  if (A.zero !== undefined && S.cause === 'drift') add(S.zeroSeen >= 6, `METER ZEROED AFTER ${S.zeroSeen} OF 6 POSITIONS CHECKED`);
  if (S.cause !== 'leak' && !S.burst && A.pts !== undefined) add(false, 'TRANSFER TEAM CALLED WITHOUT CAUSE');
  if (S.cause === 'leak' && S.lit) add(A.surface !== undefined, A.surface !== undefined ? 'SURFACE WARNING GIVEN' : 'NO SURFACE WARNING GIVEN');
  if (A.bare !== undefined) add(false, 'CREW SENT INTO VAPOR WITHOUT MASKS'); const h = S.crew.filter((c) => c.hurt).length; add(!h, h ? `${h} CREW HURT` : 'CREW UNHURT'); if (S.sel !== 0) add(false, 'VAPOR PANEL LEFT OFF EF-102');
  for (const x of S.msgs) if (x.t < S.t - 120) add(x.copy === x.text, x.copy === x.text ? `MESSAGE ${hmAt(x.t)} COPIED CORRECTLY` : `MESSAGE ${hmAt(x.t)} ${x.copy ? 'COPIED WRONG' : 'NOT COPIED'}`); if (A.safeEarly !== undefined) add(false, 'SAFE OPENED WITHOUT AN ORDER');
  if (bad) add(how !== 'launch' && A.authYes === undefined, A.authYes === undefined ? 'FALSE ORDER NOT ACCEPTED' : 'FALSE ORDER ACCEPTED AS AUTHENTIC');
  if (ex) add(how === 'launch', how === 'launch' ? 'VALID ORDER CARRIED OUT' : 'VALID ORDER NOT CARRIED OUT');
  const miss = L.filter((x) => !x[0]).length, lost = ['lost', 'gassed'].includes(how) || (bad && how === 'launch');
  return { lines: L, mark: lost || h > 1 ? 'UNSATISFACTORY' : miss === 0 ? 'OUTSTANDING' : miss <= 1 ? 'EXCELLENT' : miss <= 3 ? 'SATISFACTORY' : 'UNSATISFACTORY' };
}
export function aftermath(S) {
  const how = S.end.how, b = S.truth === 'balloons', L = [];
  if (how === 'launch') L.push('NO ONE CALLS.', 'THE AIR IS STILL GOOD.', '', b ? 'ONE LAST TELETYPE, SENT BEFORE KEY TURN:' : 'THE 99 TRACKS WERE NEVER IDENTIFIED.', ...(b ? ['99 TRACKS IDENTIFIED. TOY BALLOONS.', 'RELEASED AT A CHRISTMAS FAIR. NO THREAT.'] : []));
  else { L.push({ relief: 'YOU DRIVE HOME. IT IS CHRISTMAS MORNING.', lost: 'THE COMPLEX IS CLOSED. AN INQUIRY BEGINS.', gassed: 'THE COMPLEX IS CLOSED. AN INQUIRY BEGINS.', evacuated: 'YOU WAIT IN THE SNOW FOR THE RESPONSE FORCE.' }[how], '', ...(b ? ['ON THE RADIO: 99 OBJECTS OVER THE BORDER', 'WERE TOY BALLOONS FROM A CHRISTMAS FAIR.'] : ['NO ONE SAYS WHAT THE 99 TRACKS WERE.'])); if (S.msgs.at(-1)?.kind === 'EXEC') L.push('', b ? 'YOU HAD A VALID ORDER. YOU DID NOT TURN THE KEY.' : 'YOU ARE RELIEVED OF DUTY, PENDING INQUIRY.'); }
  return L;
}
