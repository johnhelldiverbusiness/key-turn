# KEY TURN

One alert shift in a Titan II missile complex, Christmas Eve 1983. You are the crew commander.

**Play it: https://johnhelldiverbusiness.github.io/key-turn/** (a computer with a mouse and keyboard; about 40 MB to load)

![The desk](art/shots/desk.png)

Fiction. Not made by or connected with the US Air Force; all codes, cards and messages are invented. See [SOURCES.md](SOURCES.md).

    python3 serve.py        then open http://localhost:8768/
    npm test                the automated players and rule checks

A shift is about 25 minutes of site time; SPACE makes the quiet parts run ten times faster.

The first shift is guided: the deputy gives one step at a time and the clock stops until it is done (`web/js/help.js`).
Later, `?` brings that help back at any moment and TAB pauses. `?boot=0&guide=1` starts the guided shift directly.

1. Take the daily readings. A gauge can be wrong from the start, and later you need something to compare with.
2. Copy every message letter by letter, compare with the deputy, decode. Most are tests.
3. When the vapor light comes on, find out why. Four causes light the same light. The vapor panel is in the blast lock, so
   somebody has to walk there. Zeroing the meter over real vapor only hides it.
4. If an order comes: safe, card, authentic or not, valve code, keys. On the flat screen hold Q and P together at commit time; on the desk, the key.

`?shift=123` plays a given shift, `?boot=0` leaves out the start. `web/js/sim.js` is the whole simulation, without any
drawing; `views.js` draws the panels, `ega.js` is the 640 x 350 screen, `sound.js` makes every sound.

This is the small first version: one shift, one fault, two messages, the key turn. Not built: a tour of several shifts, crew
who tire or refuse, inspections, getting in through the gate, fuel leaks and fires.

The 99 tracks are a nod to the 1983 song "99 Luftballons" by Nena. No words or music from it are used.

## The 3D desk

`index.html` is the desk in 3D; `flat.html` is the plain 2D game with its own rules for clicking.

Everything is done with the hands: turn the knobs, lift the red covers and flip the switches under them, press the buttons,
pick up the phone before you press its buttons, spin the safe and code wheels, type on the message machine (your own
keyboard works too), write on the clipboard, hold the launch key for five seconds. The amber monitor only shows. Look round
with the mouse, scroll to lean in, right-click to lean back. The deputy lights up the part he means.

Shapes, wear and light are made in Blender by `art/scene.py`, `art/room.py`, `art/lib.py` and `art/bake.py` and end up in
`web/desk/`. `places.json` lists every moving part. `js/desk.js` makes them move and runs the same shift; `js/deskhelp.js`
is what the deputy says here. three.js (MIT) is in `web/vendor/`.

Rebuild: `blender -b --factory-startup -P art/bake.py -- 1` (about fifteen minutes). A quick still: `art/preview.py`.

The playable page is the `gh-pages` branch, made from `web/`: `git subtree push --prefix web origin gh-pages`.
