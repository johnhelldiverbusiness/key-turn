import { newShift, step, act, psi, tankReads, SELECT, CAUSES, MSG_LEN } from '../web/js/sim.js';
// plays by the book, using only what the panels show
export function book(S, o = {}) {
  const b = S.bot ??= { st: 'idle', cyc: -1 }, do_ = (a) => act(S, a), both = S.crew.every((c) => c.at === 'LCC' && !c.to && !c.hurt), man = S.crew.find((c) => c.at === 'VDAP' && !c.to);
  if (S.t === 20) for (let i = 0; i < 6; i++) do_({ do: 'record', k: i, v: i < 4 ? tankReads(S, i) : 1 });
  if (S.t === 60) do_({ do: 'lamp' });
  if (S.power === 'STANDBY' && !S.chiller && S.t % 10 === 0 && !b.tried) { b.tried = S.t; do_({ do: 'chiller' }); }
  if (S.sector) do_({ do: 'sector' });
  if (S.klaxon) do_({ do: 'silence' });
  // messages
  const m = S.msg;
  if (m && !m.done && m.over) { m.done = true; do_({ do: 'pad', text: m.text }); do_({ do: 'compare' }); if (!S.agree) { m.done = false; do_({ do: 'repeat' }); } else { do_({ do: 'decode' }); if (S.decoded === 'EXEC') { do_({ do: 'safe', combo: S.combo }); do_({ do: 'auth', ok: S.cards[S.pad[2]] === S.pad.slice(3, 8) || !!o.gullible }); } } }
  if (S.commit && S.said) {
    if (!both) S.crew.forEach((c) => c.at !== 'LCC' && c.to !== 'LCC' && do_({ do: 'send', who: c.id, to: 'LCC' }));
    else { if (!S.inserted) { do_({ do: 'insert' }); do_({ do: 'cb103' }); do_({ do: 'code', text: S.bvlc }); do_({ do: 'operate' }); } if (S.t >= S.commit && !S.seq) do_({ do: 'turn' }); }
    return;
  }
  if (!S.lit || S.fixed || o.lazy) { if (b.st !== 'idle' && S.fixed && !both) S.crew.forEach((c) => !c.to && c.at !== 'LCC' && !c.hurt && do_({ do: 'send', who: c.id, to: 'LCC' })); return; }
  if (b.st === 'idle') { do_({ do: 'surface' }); do_({ do: 'surface' }); do_({ do: 'send', who: 'MFT', to: 'VDAP', mask: true }); b.st = 'cycle'; b.ox = tankReads(S, 0); return; }
  if (b.st === 'cycle' && man) {
    if (b.cyc < 0) { b.cyc = 0; do_({ do: 'select', n: 0 }); return; } if (S.t - S.selAt < 18) return;
    if (++b.cyc < 6) return void do_({ do: 'select', n: b.cyc }); do_({ do: 'select', n: 0 });
    const v = SELECT.map((_, i) => S.seen[i]?.ppm ?? 0); b.v = v;
    b.say = v.every((x) => x > 3.5) ? 'drift' : v[3] > v[2] + 2 && v[3] > v[0] ? 'pump' : v[2] > v[0] ? 'leak' : 'warm'; if (o.always) b.say = o.always;
    do_({ do: 'report', cause: b.say }); b.st = 'fix'; b.at = S.t; return;
  }
  if (b.st === 'fix' && S.t > b.at + 16) {
    if (b.say === 'drift') { do_({ do: 'zero' }); b.st = 'end'; }
    else if (b.say === 'leak') { if (!S.purge) do_({ do: 'purge' }); do_({ do: 'pts' }); do_({ do: 'send', who: 'MFT', to: 'LCC' }); b.st = 'end'; }
    else { if (!S.purge) do_({ do: 'purge' }); if (b.say === 'warm' && !act(S, { do: 'chiller' }) && S.chiller) { b.st = 'end'; return; } do_({ do: 'send', who: 'MFT', to: 'LCC' }); b.st = 'pair'; }
  }
  if (b.st === 'pair' && both) { do_({ do: 'send', to: b.say === 'pump' ? 'L8' : 'L2', mask: true }); b.st = 'there'; }
  if (b.st === 'there' && S.crew.every((c) => ['L2', 'L8'].includes(c.at) && !c.to && !c.job)) { do_({ do: 'job', what: b.say === 'pump' ? 'wash' : 'swap', at: S.crew[0].at }); b.st = 'end'; }
}
export function run(seed, bot, o, tweak) { const S = newShift(seed); tweak?.(S); while (!S.end && S.t < 6000) { step(S); bot?.(S, o); } return S; }
