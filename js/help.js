// The deputy's help: from the state of the shift, the one next thing to do. next() gives { say: lines, hit: id of the thing
// to click, view: panel it is on, page: checklist it is on, wait: let time run, live: run at normal speed }.
import { TANKS, SELECT, CAUSES, PHON, MSG_LEN, K, panelMan, watered } from './sim.js';
const WHY = { drift: 'SAME STEADY NUMBER EVERYWHERE. THE METER IS WRONG, THERE IS NO VAPOR.', leak: 'HIGH IN THE LAUNCH DUCT AT LEVEL 7. STAGE I IS LEAKING OXIDIZER.', pump: 'HIGHEST IN THE OXIDIZER PUMP ROOM. A DRAIN VALVE DOWN THERE IS WEEPING.', warm: 'THE DUCT IS WARM AND THE TANKS ARE UP. WE LOST COOLING.' };
export const cause = (S) => (S.leak > 0 || S.burst ? 'leak' : S.cause);
export function next(S, G) {
  const on = (view, hit, ...say) => ({ view, hit, say }), wait = (...say) => ({ wait: true, say }), m = S.msg, crew = S.crew.filter((c) => !c.hurt), out = crew.find((c) => c.at !== 'LCC' && c.to !== 'LCC'), moving = crew.some((c) => c.to), busy = crew.some((c) => c.job);
  const home = (why) => { if (out && !busy) return G.man !== out.id && out.pos < 46 ? on(0, `man${out.id}`, `PICK ${out.id}.`, 'WE NEED HIM BACK.') : on(0, 'goLCC', 'CALL THEM BACK. CLICK CONTROL.', why); return moving || busy ? wait('THEY ARE WALKING BACK. TIME IS RUNNING FAST.') : null; };
  const pair = (to, name, why) => { if (crew.length < 2) return wait('WE NEED TWO MEN FOR THE SILO, AND WE DO NOT HAVE THEM.'); if (crew.every((c) => c.at === to)) return busy ? wait('THEY ARE LOOKING AROUND. WAIT FOR THEM.') : null; if (crew.every((c) => c.to === to)) return wait(`THEY ARE ON THE WAY TO ${name}. TIME IS RUNNING FAST.`); const h = home('MEN GO INTO THE SILO IN PAIRS, SO BOTH MUST BE HERE FIRST.'); if (h) return h; return G.mask ? on(0, `go${to}`, `CLICK ${name}. BOTH MEN WILL GO.`, why) : on(0, 'mask', 'TURN MASKS ON FIRST.'); };
  if (S.klaxon) return on(1, 'sil', 'THAT NOISE IS THE KLAXON. CLICK KLAXON SILENCE.', S.lit && S.t - S.lit < 5 ? 'THE METER IN THE SILO SAYS THERE IS OXIDIZER VAPOR. WE WILL FIND OUT WHY.' : 'VAPOR IS ABOVE 5 AGAIN.');
  if (S.seq) return { live: true, view: 1, say: ['KEYS TURNED. THE LIGHTS COME ON ONE BY ONE.', 'SHUTDOWN STILL WORKS UNTIL FIRE ENGINE.'] };
  // ---- a message
  if (m && !S.decoded) {
    const n = S.pad.length, good = m.text.startsWith(S.pad);
    if (!good) return on(5, null, 'ONE LETTER IS WRONG. PRESS BACKSPACE UNTIL IT IS GONE.');
    if (n < MSG_LEN) { if (!m.over && m.k !== n && !(m.k > n)) return { wait: true, view: 5, say: ['A MESSAGE IS COMING IN ON THE SPEAKER.', 'IT IS READ ONE LETTER AT A TIME. WE WRITE DOWN EACH ONE.'] }; return on(5, null, `THE WORD IS ${PHON[m.text[n]]}. PRESS THE ${/\d/.test(m.text[n]) ? 'NUMBER' : 'LETTER'} ${m.text[n]} ON YOUR KEYBOARD.`, n ? `${n} OF ${MSG_LEN} DONE.` : 'EACH WORD STANDS FOR ITS FIRST LETTER.'); }
    if (!m.over) return wait('YOU HAVE ALL OF IT. IT IS BEING READ A SECOND TIME.');
    if (!S.compared) return on(5, 'cmp', 'CLICK COMPARE.', 'I WROTE IT DOWN TOO. BOTH COPIES MUST BE THE SAME.');
    if (!S.agree) return on(5, 'rep', 'OUR COPIES DIFFER. I MISHEARD ONE. CLICK REPEAT.');
    return on(5, 'dec', 'WE AGREE. CLICK DECODE TO SEE WHAT IT MEANS.');
  }
  if (S.decoded === 'EXEC' && S.commit && !S.late) {
    if (S.said === undefined) {
      if (S.safe !== 'OPEN') return G.combo === S.combo ? on(4, 'open', 'NOW CLICK OPEN BOTH LOCKS.') : on(4, null, `IT IS A LAUNCH ORDER. WE CHECK THAT IT IS REAL. TYPE ${S.combo}.`, 'THAT IS YOUR LOCK ON THE SAFE. BACKSPACE IF YOU MISTYPE.');
      return { view: 5, say: [`CARD ${S.pad[2]} IN THE SAFE SAYS ${S.cards[S.pad[2]] || 'NOTHING'}. THE MESSAGE SAYS ${S.pad.slice(3, 8)}.`, 'EXACTLY THE SAME: CLICK AUTHENTIC. ANY DIFFERENCE: CLICK REJECT.'] };
    }
    if (S.said) {
      const h = home('BOTH TECHNICIANS ARE NEEDED AT THE VALVE LOCK.'); if (h) return h;
      if (!S.inserted) return on(4, 'ins', 'BREAK THE SEALS AND PUT THE KEYS IN.', 'NOTHING HAPPENS UNTIL THEY ARE TURNED.'); if (!S.cb103) return on(4, 'cb', 'CLICK CIRCUIT BREAKER 103.');
      if (S.operate !== 'OK') return S.code === S.bvlc ? on(4, 'oper', 'CLICK OPERATE.') : S.bvlc.startsWith(S.code) ? on(4, null, `TYPE THE VALVE CODE: ${S.bvlc}.`, 'IT UNLOCKS THE FUEL VALVE.') : on(4, null, 'WRONG LETTER. PRESS BACKSPACE.');
      return S.t < S.commit - 12 ? wait('READY. WE WAIT FOR COMMIT TIME.') : { live: true, view: null, say: ['AT COMMIT TIME, HOLD Q AND P TOGETHER FOR 5 SECONDS.', 'OR PRESS ESC AND DO NOT. THAT IS YOUR DECISION.'] };
    }
  }
  // ---- small troubles
  if (S.sector) return on(3, 'sec', 'THE FENCE ALARM WENT OFF. CLICK CHECK, RESET.'); if (S.power === 'LOST') return wait('POWER IS OUT. THE DIESEL IS STARTING.');
  if (!S.chiller) { if (!S.tripped) return on(3, 'chill', 'THE COOLING PUMP IS OFF. CLICK RESTART PUMP.', 'WITHOUT IT THE SILO WARMS UP AND TANK PRESSURE RISES.'); const p = pair('L2', 'LVL 2', 'THE PUMP WILL NOT RESTART. THERE IS A SPARE ON LEVEL 2.'); return p || on(0, 'swap', 'CLICK SPARE PUMP.'); }
  // ---- the daily sheet
  if (!S.lit) for (let i = 0; i < 6; i++) if (S.rec[i] === undefined) {
    const line = { view: i === 4 ? 3 : 1, page: 0, hit: `rec${i}` };
    if (i < 4) return S.tank !== i ? on(1, `tank${i}`, `NOW ${TANKS[i]}. CLICK ITS BUTTON TO PUT IT ON THE METER.`) : { ...line, say: [`CLICK THE ${TANKS[i]} LINE ON THE RIGHT TO WRITE IT DOWN.`, i ? '9 TO 14 IS NORMAL.' : 'WE NOTE WHAT IS NORMAL NOW, SO WE CAN SEE LATER IF IT CHANGED.'] };
    if (i === 4) return { ...line, say: ['THIS DIAL IS THE SILO TEMPERATURE. CLICK THE DUCT TEMP LINE.', '60 IS NORMAL.'] }; return S.tested ? { ...line, say: ['ALL LIGHTS WORK. CLICK THE LAMP TEST LINE.'] } : on(1, 'lamp', 'CLICK LAMP TEST. IT SHOWS IF A BULB IS DEAD.');
  }
  // ---- the vapor light
  if (S.lit && !S.fixed) {
    if (S.surface !== 2) return on(1, 'surf', `CLICK SURFACE UNTIL IT SAYS RED.${S.surface ? ' ONCE MORE.' : ''}`, 'IT WARNS PEOPLE ABOVE GROUND TO STAY AWAY.'); if (S.spray) return on(1, 'spray', 'TURN THE SPRAY OFF. IT BLINDS THE VAPOR METER.');
    const c = cause(S), man = panelMan(S), todo = SELECT.findIndex((_, i) => !S.seen[i] || S.seen[i].t < S.lit);
    if (todo >= 0 && S.called !== c) {
      if (!man) { const w = crew.find((x) => x.to === 'VDAP'); if (w) return wait(`${w.id} IS WALKING TO THE VAPOR PANEL. TIME IS RUNNING FAST.`); if (moving || busy) return wait('WAITING FOR THE CREW.'); if (crew.some((x) => x.pos > 45)) return home('WE NEED A MAN AT THE VAPOR PANEL.'); return !crew.length ? wait('NO ONE LEFT TO SEND.') : !G.mask ? on(0, 'mask', 'TURN MASKS ON FIRST.') : crew.some((x) => x.id === G.man) ? on(0, 'goVDAP', 'CLICK VAPOR PANEL. IT IS OUTSIDE THIS ROOM, SO WE SEND A MAN.') : on(0, `man${crew[0].id}`, `PICK ${crew[0].id}.`); }
      if (watered(S)) return wait('THE SPRAY BLINDED THE METER. IT NEEDS TWO MINUTES.'); if (S.sel !== todo) return on(2, `sel${todo}`, `CLICK ${SELECT[todo]}. WE MEASURE THE AIR IN SIX PLACES.`, 'WHERE IT IS HIGHEST TELLS US WHAT IS WRONG.'); return { wait: true, view: 2, say: [`MEASURING ${SELECT[todo]}. IT TAKES 15 SECONDS.`] };
    }
    if (S.called !== c) return on(6, `rep${c}`, WHY[c], 'TELL THE COMMAND POST. CLICK THE FLASHING LINE.');
    if (man && S.sel !== 0) return on(2, 'sel0', 'PUT THE SELECTOR BACK ON EF-102.', 'THAT IS THE ALARM\'S NORMAL PLACE.');
    if (c === 'drift') { if (!man) { const w = crew.find((x) => x.to === 'VDAP'); return w || moving ? wait('WALKING TO THE PANEL.') : on(0, 'goVDAP', 'CLICK VAPOR PANEL.'); } return S.t - S.selAt < K.dwell || watered(S) ? wait('LET THE METER SETTLE.') : on(2, 'zero', 'CLICK ZERO METER.'); }
    if (c === 'leak') { if (!S.purge) return on(1, 'purge', 'CLICK PURGE. FANS BLOW THE VAPOR OUT.'); if (!S.pts) return on(6, 'pts', 'WE CANNOT FIX A LEAK. CALL THE TRANSFER TEAM.'); return home('THE TEAM NEEDS THE SILO EMPTY.') || wait('THE TEAM IS COMING. IT TAKES A WHILE.'); }
    if (c === 'pump') { const p = pair('L8', 'LVL 8', 'THE PUMP ROOM IS AT THE BOTTOM OF THE SILO.'); return p || on(0, 'wash', 'CLICK WASH DOWN. THEY CLOSE THE VALVE AND WASH THE FLOOR.'); }
    return home('THE PUMP RUNS. WE WAIT FOR THE SILO TO COOL.') || wait('THE SILO IS COOLING DOWN.');
  }
  // ---- tidy up
  const h = home('THE JOB IS DONE.'); if (h) return h;
  if (S.lit && S.fixed && !S.alarm) { if (S.purge) return on(1, 'purge', 'VAPOR IS GONE. TURN PURGE OFF.'); if (S.surface) return on(1, 'surf', 'FIXED. SET SURFACE BACK TO GREEN.'); }
  return wait(S.lit ? 'ALL IS WELL. NOTHING TO DO UNTIL SOMETHING HAPPENS.' : 'GOOD. NOW WE WAIT. TIME IS RUNNING FAST.');
}
