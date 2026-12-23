// The panels. Each draws itself from the shift S and leaves its switches in s.hits. G holds what is only on the screen.
import { C } from './ega.js';
import { K, TANKS, SELECT, PLACES, CAUSES, SEQ, MSG_LEN, KINDS, tankReads, panelMan, lampWorks, watered, siteStatus, hmAt, clock } from './sim.js';
export const VIEWS = ['SITE', 'CONSOLE', 'VAPOR', 'FACILITY', 'SAFE', 'MESSAGE', 'PHONE'];
const Y = 30, W = 446;

export function kit(s, G, S, give) {
  const blink = G.ms % 700 < 400, testing = S.lampAt !== undefined && S.t - S.lampAt < 3;
  const u = {
    blink,
    head(t) { s.text(8, Y, t, C.white); s.fill(8, Y + 14, W - 16, 1, C.dark); },
    // a lighted legend: dark until it has something to say
    lamp(x, y, w, L, on, col = C.lgreen, o = {}) { const dead = !lampWorks(S, o.bulb), lit = !dead && (testing || (on && (!o.flash || blink))); L = [].concat(L); const h = L.length * 14 + 4; s.box(x, y, w, h, C.grey, lit ? col : C.black); L.forEach((t, i) => s.mid(x, w, y + 2 + i * 14, t, lit ? C.black : C.dark)); },
    btn(x, y, w, t, id, run, o = {}) { const L = [].concat(t), h = L.length * 14 + 6, down = G.down === id, on = o.on; s.fill(x + 2, y + 2, w, h, C.dark); const d = down ? 1 : 0; s.box(x + d, y + d, w, h, G.over === id ? C.white : C.grey, on ? C.blue : C.black); L.forEach((q, i) => s.mid(x + d, w, y + 3 + d + i * 14, q, on ? C.white : o.off ? C.dark : C.grey)); s.hit(x, y, w, h, id, run); },
    dial(cx, cy, r, v, max, o = {}) { const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, at = (x) => a0 + (a1 - a0) * Math.max(0, Math.min(1.03, x / max)); s.disc(cx, cy, r + 3, C.dark); s.disc(cx, cy, r + 1, C.black); s.arc(cx, cy, r, 0, 6.29, C.grey); if (o.red !== undefined) for (let k = 0; k < 3; k++) s.arc(cx, cy, r - 3 - k, at(o.red), a1, C.red); if (o.green) for (let k = 0; k < 3; k++) s.arc(cx, cy, r - 3 - k, at(o.green[0]), at(o.green[1]), C.green);
      for (let i = 0; i <= o.ticks; i++) { const a = at((max * i) / o.ticks); s.line(cx + (r - 7) * Math.cos(a), cy + (r - 7) * Math.sin(a), cx + (r - 2) * Math.cos(a), cy + (r - 2) * Math.sin(a), C.white); const t = String(Math.round((max * i) / o.ticks)); if (!o.skip || i % o.skip === 0) s.text(Math.round(cx + (r - 17) * Math.cos(a) - t.length * 4), Math.round(cy + (r - 17) * Math.sin(a) - 7), t, C.grey); }
      const a = at(v); s.line(cx, cy, cx + (r - 9) * Math.cos(a), cy + (r - 9) * Math.sin(a), C.yellow); s.line(cx + 1, cy, cx + 1 + (r - 10) * Math.cos(a), cy + (r - 10) * Math.sin(a), C.yellow); s.disc(cx, cy, 3, C.grey); },
    digits(x, y, t, col = C.lred) { s.box(x, y, t.length * 16 + 8, 34, C.grey, C.black); s.text(x + 4, y + 3, t, col, 2); },
    give,
  };
  return u;
}

// ---- 1: a cut through the complex
function spot(pos) { const w = K.walk, P = [[w.LCC, 372, 146], [18, 324, 146], [w.VDAP, 262, 146], [58, 214, 146], [w.L2, 160, 146]]; if (pos >= w.L2) return [160, 146 + ((pos - w.L2) / (w.L8 - w.L2)) * 72]; for (let i = 1; i < P.length; i++) if (pos <= P[i][0]) { const [a, x, y] = P[i - 1], [b, X, Z] = P[i], f = (pos - a) / (b - a); return [x + (X - x) * f, y + (Z - y) * f]; } return [160, 146]; }
function site(s, u, S, G) {
  const g = 58; s.fill(0, g, W, 2, C.brown); s.dots(0, g + 2, W, 2, C.brown);
  for (let i = 0; i < 26; i++) s.fill((i * 61 + Math.floor(G.ms / 90) * (1 + (i % 3))) % W, Y + ((i * 17 + Math.floor(G.ms / (120 + (i % 4) * 30))) % 27), 1, 1, C.white); // snow
  // silo: door, wall, duct, missile, nine levels
  const open = S.seq?.t >= 31 ? Math.min(1, (S.seq.t - 31) / 19) : S.gone ? 1 : 0; s.fill(38 - open * 60 < 0 ? 0 : 38 - open * 60, g - 8, 38 - open * 60 < 0 ? 98 + 38 - open * 60 : 98, 7, C.grey);
  s.box(30, g, 146, 192, C.grey); s.box(31, g + 1, 144, 190, C.dark); s.fill(62, g, 1, 176, C.grey); s.fill(108, g, 1, 176, C.grey); s.fill(63, g, 45, 2, C.black);
  [112, 154, 166, 177, 188, 199, 210, 224, 246].forEach((y, i) => { s.fill(109, y, 66, 1, C.dark); s.fill(31, y, 31, 1, C.dark); if (i !== 3 && i !== 5) s.text(42, y - 12, String(i + 1), C.dark); });
  const up = S.seq?.t > 57 ? (S.seq.t - 57 + (G.ms % 1000) / 1000) ** 2 * 3 : S.gone ? 999 : 0;
  if (up < 260) { const y = 74 - up, clip = (a, h) => { const top = Math.max(Y - 2, a); if (top < a + h) s.fill(76, top, 18, a + h - top, C.white); }; for (let i = 0; i < 9; i++) { const yy = y - 9 + i; if (yy > Y) s.fill(85 - i, yy, i * 2 + 1, 1, C.grey); } clip(y, 128); s.g.fillStyle = C.black; for (const k of [30, 58, 92]) if (y + k > Y) s.fill(76, y + k, 18, 1, C.black); if (y + 128 < 236) { s.fill(79, y + 128, 5, 6, C.grey); s.fill(87, y + 128, 5, 6, C.grey); } if (S.seq?.t >= 55 && !S.gone || (up > 0 && up < 200)) for (let i = 0; i < 60; i++) s.fill(66 + ((i * 37 + G.ms) % 40), Math.min(232, y + 134 + ((i * 13 + (G.ms >> 3)) % 50)), 2, 2, i % 2 ? C.yellow : C.lred); }
  // what the crew knows of the vapor: only the light
  if (S.alarm && u.blink) s.box(28, g - 2, 150, 196, C.lred);
  // cableway, blast lock, portal, control center
  s.box(176, 138, 56, 16, C.grey); s.box(230, 112, 66, 46, C.grey); s.text(234, 114, 'BLAST', C.dark); s.text(234, 126, 'LOCK', C.dark); s.box(296, 138, 42, 16, C.grey);
  const pass = (a, b) => S.crew.some((c) => c.to && c.pos > a && c.pos < b); for (const [x, n, on] of [[229, '9', pass(48, 62)], [294, '8', pass(20, 36)]]) { s.fill(x, on ? 132 : 140, 4, 13, on ? C.yellow : C.white); s.text(x - 2, 157, n, C.grey); }
  s.box(250, g, 26, 54, C.grey); s.fill(251, g, 24, 1, C.black); for (let i = 0; i < 6; i++) s.line(252, 64 + i * 8, 273, 68 + i * 8, C.dark); s.text(280, 90, '6 7', C.grey); s.fill(251, 96, 24, 2, C.white); s.fill(251, 104, 24, 2, C.white);
  s.arc(391, 132, 52, Math.PI, 2 * Math.PI, C.grey); s.fill(339, 132, 1, 62, C.grey); s.fill(443, 132, 1, 62, C.grey); s.fill(339, 194, 105, 1, C.grey); s.fill(344, 120, 95, 1, C.dark); s.fill(344, 157, 95, 1, C.dark); s.text(348, 178, '3', C.dark); s.text(348, 142, '2', C.dark); s.text(348, 104, '1', C.dark); for (const [n, x] of [['YOU', 392], ['DEP', 418]]) { s.disc(x + 8, 149, 3, C.lcyan); s.text(x, 129, n, C.lcyan); }
  // places to send people to
  const go = (id, x, y, t) => { const o = G.over === `go${id}`; s.fill(x - 2, y, t.length * 8 + 4, 14, o ? C.grey : C.black); s.text(x, y, t, o ? C.black : C.lgreen); s.hit(x - 2, y, t.length * 8 + 4, 14, `go${id}`, () => u.give({ do: 'send', who: G.man, to: id, mask: G.mask })); };
  go('L2', 180, 122, 'LVL 2'); go('L3', 180, 156, 'LVL 3'); go('L7', 180, 198, 'LVL 7'); go('L8', 180, 213, 'LVL 8'); go('VDAP', 234, 172, 'VAPOR PANEL'); go('LCC', 356, 198, 'CONTROL'); 
  S.crew.forEach((c, i) => { const [x, y] = spot(c.pos), dx = c.pos === 0 ? i * 14 - 12 : i * 9 - 4, col = c.hurt ? C.lred : G.man === c.id ? C.yellow : C.white; s.disc(Math.round(x + dx), Math.round(y) + 3, 3, col); if (c.mask) s.fill(x + dx - 1, y + 2, 3, 2, C.black); });
  // orders
  const y = 230; S.crew.forEach((c, i) => { u.btn(180 + i * 52, y, 46, c.id, `man${c.id}`, () => { G.man = c.id; }, { on: G.man === c.id }); });
  u.btn(286, y, 60, G.mask ? 'MASKS' : 'NO MASK', 'mask', () => { G.mask = !G.mask; }, { on: G.mask });
  const at = S.crew[0].at === S.crew[1].at && !S.crew[0].to && S.crew[0].at; if (at === 'L2') u.btn(352, y, 88, 'SPARE PUMP', 'swap', () => u.give({ do: 'job', what: 'swap', at })); if (at === 'L8') u.btn(352, y, 88, 'WASH DOWN', 'wash', () => u.give({ do: 'job', what: 'wash', at }));
  if (at === 'LCC' || !at) u.btn(352, y, 88, G.sure ? 'SURE?' : 'EVACUATE', 'evac', () => { if (G.sure) u.give({ do: 'evacuate' }); else { G.sure = true; setTimeout(() => { G.sure = false; }, 3000); } });
}

// ---- 2: the commander's console
function consol(s, u, S, G) {
  u.head('LAUNCH CONTROL COMPLEX FACILITIES CONSOLE'); s.text(8, Y + 17, 'LAUNCH CONTROL AND MONITOR', C.cyan);
  const on = (n) => S.gone || (S.seq && S.seq.t >= SEQ.find((x) => x[0] === n)[1]);
  let lx = 8; SEQ.forEach(([n], i) => { const w = [56, 80, 48, 40, 72, 56, 48][i], x = lx; lx += w + 5; u.lamp(x, Y + 33, w, n.includes(' ') ? n.split(' ') : ['LIFT-', 'OFF'], on(n), n === 'LIFT-OFF' || n === 'FIRE ENGINE' ? C.white : C.lgreen); });
  s.text(8, Y + 71, 'READINESS', C.cyan); u.lamp(8, Y + 87, 86, 'READY', !S.seq && !S.gone && S.surface < 2, C.lgreen); u.lamp(8, Y + 109, 86, 'IGS READY', !S.gone, C.lgreen); u.lamp(8, Y + 131, 86, 'BVL LOCKED', S.operate !== 'OK', C.yellow);
  s.text(106, Y + 71, 'TANK PRESSURE, PSIG', C.cyan); const p = S.gone ? 0 : tankReads(S, S.tank); u.digits(106, Y + 88, p.toFixed(1).padStart(4, ' ')); s.text(184, Y + 98, TANKS[S.tank], C.white);
  TANKS.forEach((t, i) => u.btn(106 + (i % 2) * 86, Y + 127 + (i >> 1) * 24, 82, t, `tank${i}`, () => u.give({ do: 'tank', n: i }), { on: S.tank === i }));
  s.text(290, Y + 71, 'FACILITIES', C.cyan); u.lamp(290, Y + 87, 72, ['OXI', 'VAPOR'], S.alarm, C.lred, { flash: true, bulb: 'OXI VAPOR' }); u.lamp(366, Y + 87, 74, ['PURGE', S.auto ? 'AUTO' : 'ON'], S.purge || S.auto, C.white); u.lamp(290, Y + 122, 72, ['DUCT', 'SPRAY'], S.spray, C.white); u.lamp(366, Y + 122, 74, ['DEFLECT', 'HI LEVEL'], S.sump > K.sumpFull, C.yellow); u.lamp(290, Y + 157, 150, 'WATER LOCKOUT', watered(S), C.yellow);
  const y = Y + 182; u.btn(8, y, 62, ['KLAXON', 'SILENCE'], 'sil', () => u.give({ do: 'silence' })); u.btn(76, y, 52, ['LAMP', 'TEST'], 'lamp', () => u.give({ do: 'lamp' })); u.btn(134, y, 76, ['SURFACE', ['GREEN', 'AMBER', 'RED'][S.surface]], 'surf', () => u.give({ do: 'surface' }), { on: S.surface > 0 }); u.btn(216, y, 54, 'PURGE', 'purge', () => u.give({ do: 'purge' }), { on: S.purge }); u.btn(276, y, 54, 'SPRAY', 'spray', () => u.give({ do: 'spray' }), { on: S.spray }); u.btn(336, y, 100, 'SHUTDOWN', 'shut', () => u.give({ do: 'shutdown' }), { off: !S.seq });
}

// ---- 3: the vapor panel stands in the blast lock; someone has to be there
function vapor(s, u, S, G) {
  u.head('VAPOR DETECTOR ANNUNCIATOR PANEL'); const m = panelMan(S); s.text(300, Y, m ? `READ BY ${m.id}` : 'NO ONE THERE', m ? C.lgreen : C.lred);
  if (!m) { s.dots(8, Y + 20, W - 16, 170, C.dark); s.fill(82, Y + 78, 284, 48, C.black); s.text(94, Y + 84, 'THE PANEL IS IN THE BLAST LOCK.', C.grey); s.text(94, Y + 100, 'SEND SOMEONE FROM THE SITE VIEW.', C.grey); return; }
  u.dial(100, Y + 98, 74, S.meter, 50, { ticks: 10, skip: 2, red: K.alarm }); s.mid(26, 148, Y + 66, 'OXIDIZER', C.dark); s.mid(26, 148, Y + 120, 'PPM', C.dark);
  s.text(200, Y + 18, 'SELECTOR', C.cyan); s.text(362, Y + 18, 'LAST READ', C.cyan); const left = Math.max(0, K.dwell - (S.t - S.selAt));
  SELECT.forEach((t, i) => { const y = Y + 34 + i * 22; u.btn(200, y, 116, t, `sel${i}`, () => u.give({ do: 'select', n: i }), { on: S.sel === i }); const q = S.seen[i]; s.text(362, y + 3, q ? `${q.ppm.toFixed(1).padStart(4)} ${hmAt(q.t).slice(0, 4)}` : ' --', S.sel === i ? C.white : C.grey); if (S.sel === i && left) s.text(322, y + 3, `${left}S`, C.yellow); });
  u.btn(200, Y + 172, 116, 'ZERO METER', 'zero', () => u.give({ do: 'zero' })); if (watered(S)) s.text(8, Y + 196, S.spray ? 'SPRAY IS ON. PANEL READS LEVEL 6 ONLY.' : `SPRAY LOCKOUT. PANEL READS LEVEL 6 ONLY. ${S.wet} S LEFT`, C.yellow);
}

// ---- 4: power, water, air, fence
function facility(s, u, S) {
  u.head('FACILITY POWER CONTROL BOARD'); s.text(8, Y + 18, 'POWER', C.cyan); u.lamp(8, Y + 34, 120, 'COMMERCIAL', S.power === 'COMMERCIAL', C.lgreen); u.lamp(8, Y + 56, 120, 'DIESEL ON LINE', S.power === 'STANDBY', C.yellow); u.btn(8, Y + 80, 120, ['TRANSFER TO', 'COMMERCIAL'], 'xfer', () => u.give({ do: 'power' }), { off: S.power !== 'STANDBY' });
  s.text(8, Y + 126, 'CHILLED WATER', C.cyan); u.lamp(8, Y + 142, 120, 'PUMP OFF', !S.chiller, C.yellow, { bulb: 'CHILLED WATER' }); u.btn(8, Y + 166, 120, 'RESTART PUMP', 'chill', () => u.give({ do: 'chiller' }));
  s.mid(150, 140, Y + 18, 'LAUNCH DUCT', C.cyan); u.dial(220, Y + 98, 62, S.temp, 100, { ticks: 10, skip: 2, green: [56, 64] }); s.mid(150, 140, Y + 118, 'DEG F', C.grey); s.text(196, Y + 168, `${S.temp.toFixed(1)} F`, C.white);
  s.text(312, Y + 18, 'FENCE', C.cyan); for (let i = 1; i < 4; i++) u.lamp(312 + (i - 1) * 42, Y + 34, 38, `S${i}`, S.sector === i, C.lred, { flash: true }); u.btn(312, Y + 58, 122, 'CHECK, RESET', 'sec', () => u.give({ do: 'sector' }));
  s.text(312, Y + 92, 'DEFLECTOR WATER', C.cyan); s.box(312, Y + 108, 28, 90, C.grey); const h = Math.min(86, S.sump * 0.72); s.fill(314, Y + 196 - h, 24, h, C.cyan); s.fill(306, Y + 196 - K.sumpFull * 0.72, 40, 1, C.yellow); s.text(350, Y + 124, 'HIGH LEVEL', C.yellow);
}

// ---- 5: the red safe, the valve lock, the keys
function safe(s, u, S, G) {
  u.head('EWO SAFE AND BUTTERFLY VALVE LOCK'); s.box(8, Y + 20, 196, 178, C.lred, S.safe === 'OPEN' ? C.black : C.red);
  if (S.safe !== 'OPEN') { s.mid(8, 196, Y + 30, 'ENTRY RESTRICTED', C.white); s.mid(8, 196, Y + 46, 'TWO PERSONS REQUIRED', C.white); for (const [x, t] of [[52, 'YOURS'], [136, 'DEPUTY']]) { s.arc(x + 12, Y + 84, 9, Math.PI, 6.29, C.white); s.box(x, Y + 84, 24, 20, C.white, C.dark); s.text(x + 12 - t.length * 4, Y + 107, t, C.white); } s.text(24, Y + 134, 'COMBINATION', C.white); s.box(120, Y + 131, 48, 20, C.white, C.black); s.text(128, Y + 134, G.combo.padEnd(4, '_'), C.yellow); u.btn(24, Y + 164, 150, 'OPEN BOTH LOCKS', 'open', () => { u.give({ do: 'safe', combo: G.combo }); G.combo = ''; }); }
  else { s.text(16, Y + 26, 'AUTHENTICATORS', C.cyan); Object.entries(S.cards).forEach(([k, v], i) => { const y = Y + 42 + i * 17; s.box(16, y, 100, 16, C.grey, C.brown); s.text(22, y + 1, `${k}   ${v}`, C.white); }); s.text(16, Y + 116, 'VALVE CODE', C.cyan); s.text(112, Y + 116, S.bvlc, C.white); s.text(16, Y + 136, 'LAUNCH KEYS', C.cyan); s.text(112, Y + 136, S.inserted ? 'IN SWITCHES' : 'IN SAFE', C.white); u.btn(16, Y + 164, 176, S.inserted ? 'TAKE KEYS OUT' : 'BREAK SEALS, INSERT KEYS', 'ins', () => u.give({ do: 'insert' })); if (S.inserted) s.hit(0, 0, 0, 0, '', () => {}); }
  s.text(220, Y + 20, 'VALVE LOCK CONTROL', C.cyan); u.btn(220, Y + 38, 212, `CIRCUIT BREAKER 103  ${S.cb103 ? 'ON' : 'OFF'}`, 'cb', () => u.give({ do: 'cb103' }), { on: S.cb103 }); s.text(220, Y + 68, 'OPERATE CODE WORD', C.grey);
  for (let i = 0; i < 6; i++) { s.box(220 + i * 26, Y + 84, 24, 34, C.grey, C.black); s.text(224 + i * 26, Y + 87, S.code[i] || '-', S.code[i] ? C.white : C.dark, 2); } u.btn(220, Y + 128, 212, 'OPERATE', 'oper', () => u.give({ do: 'operate' })); u.lamp(220, Y + 156, 104, ['OPERATE', 'INITIATE'], !!S.operate, C.white); u.lamp(328, Y + 156, 104, ['OPERATE', 'OK'], S.operate === 'OK', C.lgreen);
}

// ---- 6: the speaker, two copies, the decision
function message(s, u, S, G) {
  u.head('FAST REACTION MESSAGE'); const m = S.msg; s.text(8, Y + 20, 'SPEAKER', C.cyan); s.box(8, Y + 36, 430, 40, C.grey); const t = m?.now || (m && !m.over ? 'STAND BY' : ''); s.mid(8, 430, Y + 42, t, m?.k >= 0 ? C.white : C.dark, 2); if (m?.k >= 0) s.text(14, Y + 38, String(m.k + 1), C.dark);
  const row = (y, name, v, col) => { s.text(8, y + 10, name, C.cyan); for (let i = 0; i < MSG_LEN; i++) { const x = 92 + i * 26 + (i > 1 ? 6 : 0) + (i > 2 ? 6 : 0) + (i > 7 ? 6 : 0), diff = S.compared && S.pad[i] !== S.dep[i]; s.box(x, y, 24, 34, diff ? C.lred : name === 'YOU' && i === S.pad.length ? C.white : C.dark, C.black); if (v[i]) s.text(x + 4, y + 3, v[i], diff ? C.lred : col, 2); } };
  row(Y + 84, 'YOU', S.pad, C.white); row(Y + 124, 'DEPUTY', S.compared ? S.dep : '', C.lgreen); [['TYPE', 100], ['CARD', 148], ['AUTHENTICATOR', 188], ['MIN', 322]].forEach(([a, x]) => s.text(x, Y + 159, a, C.dark));
  const y = Y + 178; u.btn(8, y, 80, 'COMPARE', 'cmp', () => u.give({ do: 'compare' })); u.btn(94, y, 80, 'DECODE', 'dec', () => u.give({ do: 'decode' })); u.btn(180, y, 80, 'REPEAT', 'rep', () => u.give({ do: 'repeat' }));
  u.btn(270, y, 80, 'AUTHENTIC', 'yes', () => u.give({ do: 'auth', ok: true }), { off: S.decoded !== 'EXEC', on: S.said === true }); u.btn(356, y, 84, 'REJECT', 'no', () => u.give({ do: 'auth', ok: false }), { off: S.decoded !== 'EXEC', on: S.said === false });
  if (S.decoded) s.text(8, y + 26, S.decoded === 'NONE' ? 'NO SUCH TYPE' : KINDS[S.decoded], S.decoded === 'EXEC' ? C.lred : C.lgreen); if (S.commit) s.text(270, y + 26, `COMMIT ${clock({ t: S.commit }).time}`, C.lred);
}

// ---- 7: the line to the wing
function phone(s, u, S, G) {
  u.head('COMMAND POST, DIRECT LINE'); s.text(8, Y + 20, 'REPORT FAULT AS', C.cyan); Object.entries(CAUSES).forEach(([k, t], i) => u.btn(8, Y + 38 + i * 26, 250, t, `rep${k}`, () => u.give({ do: 'report', cause: k }), { on: S.called === k }));
  s.text(280, Y + 20, 'REQUEST', C.cyan); u.btn(280, Y + 38, 156, ['PROPELLANT', 'TRANSFER TEAM'], 'pts', () => u.give({ do: 'pts' }), { on: !!S.pts }); u.btn(280, Y + 80, 156, 'ANY TRAFFIC FOR US?', 'conf', () => u.give({ do: 'confirm' }));
  if (S.pts && !S.pts.done) s.text(280, Y + 112, S.pts.here ? `ON SITE. ${Math.round(((S.pts.work || 0) / K.ptsWork) * 100)}%` : `DUE ${hmAt(S.pts.at)}`, C.white);
}
export const DRAW = [site, consol, vapor, facility, safe, message, phone];

// ---- the binder on the right
export const BOOK = [
  ['DAILY SHIFT VERIF', [['rec', 0, 'ST I OXID'], ['rec', 1, 'ST I FUEL'], ['rec', 2, 'ST II OXID'], ['rec', 3, 'ST II FUEL'], ['rec', 4, 'DUCT TEMP'], ['rec', 5, 'LAMP TEST'], ['', 'WITH THE READING ON'], ['', 'THE PANEL, CLICK LINE.'], ['', 'TANKS: 9 TO 14 PSIG'], ['', 'DUCT: 60 F']]],
  ['OXI VAPOR HAZARD', [['t', 'h1', 'KLAXON SILENCED'], ['t', 'h2', 'SURFACE WARNING RED'], ['t', 'h3', 'SILO CLEAR'], ['t', 'h4', 'MAN AT VAPOR PANEL'], ['t', 'h5', 'ALL POSITIONS, 15 S'], ['', '  STEADY ON ALL, SAME:'], ['', '  DRIFT. ZERO METER.'], ['t', 'h6', '4 TANKS VS DAILY'], ['t', 'h7', 'DUCT TEMP VS DAILY'], ['t', 'h8', 'CAUSE REPORTED'], ['t', 'h9', 'SELECTOR TO EF-102']]],
  ['FAULT GUIDE', [['', 'ONE TANK FALLING,'], ['', 'HIGH AT DUCT LVL 7:'], ['*', ' LEAK. PURGE, TEAM.'], ['', 'ALL TANKS RISING,'], ['', 'DUCT WARM:'], ['*', ' COOLING. PUMP, LVL 2.'], ['', 'HIGH AT PUMP ROOM,'], ['', 'TANKS STEADY:'], ['*', ' DRAIN VALVE, LVL 8.'], ['', 'A BAD GAUGE IS OFF BY'], ['', 'THE SAME ALL SHIFT.']]],
  ['FAST REACTION MSG', [['t', 'm1', 'COPY BOTH READINGS'], ['t', 'm2', 'COMPARE'], ['t', 'm3', 'DECODE'], ['code', 'TEST', 'TEST'], ['code', 'TERM', 'TERMINATE'], ['code', 'EXEC', 'EXECUTE'], ['', 'IF EXECUTE:'], ['t', 'm4', 'OPEN SAFE'], ['combo'], ['t', 'm5', 'CARD LETTER = CARD'], ['t', 'm6', 'AUTHENTIC OR REJECT']]],
  ['LAUNCH CHECKLIST', [['t', 'l1', '1 SURFACE WARN RED'], ['t', 'l2', '2 KEYS INSERTED'], ['t', 'l3', '3 CB 103 SET'], ['t', 'l4', '4 CODE WORD ENTERED'], ['t', 'l5', '5 OPERATE OK'], ['t', 'l6', '6 AT COMMIT TIME:'], ['', '  KEYS TURNED, 5 S'], ['', '7 LAUNCH ENABLE'], ['', '8 BATTERIES  9 APS'], ['', '10 SILO SOFT'], ['', '11 GUIDANCE GO'], ['', '12 FIRE ENGINE'], ['', '13 LIFT-OFF']]],
];
export function binder(s, u, S, G) {
  const x = 448; s.fill(x, 28, 192, 223, C.black); s.fill(x, 28, 1, 223, C.grey); BOOK.forEach((_, i) => { const on = G.page === i; s.fill(x + 6 + i * 36, 31, 32, 15, on ? C.grey : C.black); s.box(x + 6 + i * 36, 31, 32, 15, C.grey); s.text(x + 18 + i * 36, 31, 'ABCDE'[i], on ? C.black : C.grey); s.hit(x + 4 + i * 36, 29, 36, 19, `pg${i}`, () => { G.page = i; }); });
  const [name, L] = BOOK[G.page]; s.text(x + 8, 50, name, C.white); s.fill(x + 8, 64, 176, 1, C.dark);
  L.forEach(([k, a, b], i) => { const y = 68 + i * 14; if (k === '') s.text(x + 8, y, a, C.grey); if (k === '*') s.text(x + 8, y, a, C.white); if (k === 'combo') s.text(x + 8, y, `  YOUR LOCK    ${S.combo}`, C.yellow); if (k === 'code') s.text(x + 8, y, `  ${b.padEnd(12)} ${S.codes[a]}`, C.yellow);
    if (k === 't') { const on = S.ticks[a]; s.box(x + 8, y + 2, 10, 10, C.grey); if (on) { s.line(x + 10, y + 7, x + 12, y + 9, C.lgreen); s.line(x + 12, y + 9, x + 16, y + 3, C.lgreen); } s.text(x + 22, y, b, G.over === a ? C.white : C.grey); s.hit(x + 4, y, 184, 14, a, () => u.give({ do: 'tick', k: a })); }
    if (k === 'rec') { const v = S.rec[a]; s.box(x + 8, y + 2, 10, 10, C.grey, v !== undefined ? C.green : undefined); s.text(x + 22, y, b, G.over === `rec${a}` ? C.white : C.grey); s.text(x + 120, y, v === undefined ? '____' : a === 5 ? 'DONE' : v.toFixed(1), C.white); s.hit(x + 4, y, 184, 14, `rec${a}`, () => G.record(a)); } });
}
export { siteStatus, PLACES };
