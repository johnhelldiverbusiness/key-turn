import test from 'node:test'; import assert from 'node:assert/strict'; import { newShift, step, act, grade } from '../web/js/sim.js'; import { next } from '../web/js/help.js';
// a player who does only what the deputy says
export function follow(seed, o = {}) {
  const S = newShift(seed, o), G = { man: 'MFT', mask: true, combo: '' }; let same = 0, clicks = 0; const lines = new Set();
  const press = { sil: 'silence', surf: 'surface', lamp: 'lamp', purge: 'purge', spray: 'spray', sec: 'sector', chill: 'chiller', zero: 'zero', cmp: 'compare', dec: 'decode', rep: 'repeat', ins: 'insert', cb: 'cb103', oper: 'operate', pts: 'pts' };
  while (!S.end && S.t < 6000) {
    const h = next(S, G); h.say.forEach((x) => lines.add(x));
    if (h.wait) { step(S); same = 0; continue; }
    if (h.live) { if (S.commit && !S.seq && S.t >= S.commit) act(S, { do: 'turn' }); step(S); same = 0; continue; }
    if (++same > 60) throw new Error(`stuck: ${h.say[0]}`); clicks++; const id = h.hit; let r;
    if (!id) { const m = S.msg; if (h.view === 5 && m && !S.decoded) r = act(S, { do: 'pad', text: S.pad + m.text[S.pad.length] }); else if (h.view === 5) r = act(S, { do: 'auth', ok: S.cards[S.pad[2]] === S.pad.slice(3, 8) }); else if (S.safe !== 'OPEN') G.combo = S.combo; else r = act(S, { do: 'code', text: S.bvlc }); }
    else if (press[id]) r = act(S, { do: press[id] }); else if (id === 'open') r = act(S, { do: 'safe', combo: G.combo }); else if (id === 'mask') G.mask = true; else if (id.startsWith('man')) G.man = id.slice(3); else if (id.startsWith('go')) r = act(S, { do: 'send', who: G.man, to: id.slice(2), mask: G.mask });
    else if (id.startsWith('tank')) r = act(S, { do: 'tank', n: +id[4] }); else if (id.startsWith('sel')) r = act(S, { do: 'select', n: +id[3] }); else if (id.startsWith('rec')) r = act(S, { do: 'record', k: +id[3], v: 1 }); else if (id.startsWith('rep')) r = act(S, { do: 'report', cause: id.slice(3) }); else if (id === 'swap' || id === 'wash') r = act(S, { do: 'job', what: id, at: S.crew[0].at }); else throw new Error(`no such thing ${id}`);
    if (r) throw new Error(`refused after "${h.say[0]}": ${r}`);
  }
  return { S, clicks, lines };
}
test('the guided first shift can be finished by doing only what the deputy says', () => { for (let i = 1; i <= 60; i++) { const { S, clicks } = follow(i, { easy: true }); assert.equal(S.end.how, 'relief'); assert.ok(S.fixed); assert.equal(grade(S).mark, 'OUTSTANDING', JSON.stringify(grade(S).lines)); if (i === 1) console.log('steps', clicks, 'site time', S.t); } });
test('help never gets stuck or gives an order that is refused, on any shift', () => { const t = {}, bad = []; for (let i = 1; i <= 200; i++) { try { const { S, lines } = follow(i); const k = `${S.end.how} ${grade(S).mark}`; t[k] = (t[k] || 0) + 1; for (const l of lines) if (l.length > 77) bad.push(`${l.length} ${l}`); if (['lost', 'gassed'].includes(S.end.how) || S.crew.some((c) => c.hurt)) bad.push(`${i} ${S.cause} ${S.end.how}`); } catch (e) { bad.push(`${i} ${e.message}`); } } console.log(JSON.stringify(t)); assert.deepEqual([...new Set(bad)].slice(0, 12), []); });
