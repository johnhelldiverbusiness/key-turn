# ---- room
def pipe(g, m, pts, r, flg=()):
    tube(g, m, pts, r, 8, smooth=False)
with at(T(0, 6.2, 0)):
    with at(T(0, 0, 4) @ R('X', 90)): plate('room', 'concrete', 34, 20, .1, -1, 0, 0)
    for x in (-10.5, -4.2, 2.4, 9.2):          # steel ribs
        with at(T(x, 0, 4) @ R('X', 90)): plate('room', 'rack', .7, 20, .05, 0, .5, .06); [bolt('room', 0, y, .5, .11) for y in range(-6, 8)]
    for k, (z, r, m) in enumerate(((10.2, .34, 'pipe'), (9.35, .22, 'pipe2'), (8.75, .12, 'pipe'), (8.45, .12, 'pipe'))):
        with at(T(0, -.75 - r, z) @ R('Y', 90)):
            lathe('room', m, [(r, -16), (r, 16)], 28)
            for x in (-7.6, -.9, 5.8): lathe('room', m, [(r*1.0, x-.17), (r*1.5, x-.17), (r*1.5, x+.17), (r, x+.17)], 28, .02)
        for x in (-10.5, -4.2, 2.4, 9.2):
            with at(T(x, -.62, z)): plate('room', 'dark', .3, r*2+.4, .04, -.3, .3, .03)
    for x, r, m in ((-7.4, .3, 'pipe'), (-6.75, .16, 'pipe2'), (6.9, .24, 'pipe')):
        with at(T(x, -.5 - r, 0)): lathe('room', m, [(r, -6), (r, 14)], 24); [lathe('room', m, [(r, z), (r*1.55, z), (r*1.55, z+.3), (r, z+.3)], 24, .02) for z in (2.2, 6.6)]
    # valve
    with at(T(-7.4, -1.1, 5.2) @ R('X', 90)):
        lathe('room', 'steel', [(.12, -.2), (.12, .5), (0, .5)], 16); tube('room', 'red', [(.62*cos(rad(a)), .62*sin(rad(a)), .42) for a in range(0, 360, 30)], .075, 5, True)
        for a in (0, 60, 120): 
            with at(R('Z', a) @ T(0, 0, .42) @ R('Y', 90)): lathe('room', 'red', [(.05, -.6), (.05, .6)], 10)
    # electrical boxes and conduit
    for x, z, w, h, d in ((-1.6, 7.0, 2.2, 1.3, .8), (4.6, 7.1, 1.7, 1.5, .7), (.9, 7.1, 1.2, 1.0, .5)):
        with at(T(x, -.1, z) @ R('X', 90)):
            plate('room', 'rack', w, h, .08, 0, d, .05, seg=3); plate('room', 'rack', w-.24, h-.24, .06, d, d+.07, .03); corners(screw, 'room', w-.4, h-.4, d+.07, .07)
            with at(T(0, h/2-.42, d+.07)): plate('room', 'tag', w*.5, .22, .02, 0, .02, .005)
        tube('room', 'steel', [(x-.3, -.4, z+h/2), (x-.3, -.4, z+h/2+3)], .09, 4, smooth=False)
        tube('room', 'cable', [(x+.3, -.4, z+h/2), (x+.35, -.5, z+h/2+.5), (x+.9, -.75, z+h/2+.8), (x+1.8, -.9, z+h/2+.7), (x+2.9, -.75, z+h/2+1.4)], .075)
    for k in range(5): tube('room', 'cablered' if k == 2 else 'cable', [(-14, -.9-k*.16, 6.95), (-10.5, -.9-k*.16, 7.0), (-7, -.95-k*.16, 6.75-.05*k), (-4.2, -.9-k*.16, 7.0), (-.8, -.95-k*.15, 6.8-.04*k), (2.4, -.9-k*.16, 7.0), (6, -.95-k*.16, 6.72), (9.2, -.9-k*.16, 7.0), (14, -.9, 6.9)], .07, 4)
# caged bulb on the wall
with at(T(-3.0, 5.3, 9.0) @ R('X', 90)):
    lathe('room', 'gun', [(.4, -.8), (.4, .1), (.32, .18), (0, .18)], 32, .02); lathe('bulbs', 'fila', [(0, .18), (.17, .2), (.22, .45), (.17, .72), (0, .8)], 20)
    for a in range(0, 180, 45):
        a = rad(a); tube('room', 'gun', [(.34*cos(a), .34*sin(a), .15), (.36*cos(a), .36*sin(a), .6), (.2*cos(a), .2*sin(a), .95), (-.2*cos(a), -.2*sin(a), .95), (-.36*cos(a), -.36*sin(a), .6), (-.34*cos(a), -.34*sin(a), .15)], .025, 3)
    for z in (.4, .7): tube('room', 'gun', [(.35*cos(rad(a)), .35*sin(rad(a)), z) for a in range(0, 360, 30)], .022, 3, True)

for sx in (-1, 1):
    with at(T(sx*15.5, -2, 4) @ R('Z', -sx*62) @ R('X', 90)):
        plate('room', 'concrete', 22, 20, .1, -1, 0, 0)
        for x in (-7, -2, 3, 8):
            with at(T(x, 0, 0)): plate('room', 'rack', .7, 20, .05, 0, .5, .06); [bolt('room', 0, y, .5, .11) for y in range(-2, 8)]
        for z, r_, m in ((5.4, .3, 'pipe'), (4.6, .18, 'pipe2'), (4.1, .12, 'pipe')):
            with at(T(0, z, .75 + r_) @ R('Y', 90)): lathe('room', m, [(r_, -11), (r_, 11)], 24); [lathe('room', m, [(r_, x-.17), (r_*1.5, x-.17), (r_*1.5, x+.17), (r_, x+.17)], 24, .02) for x in (-4.5, .5, 5.5)]
        for x, y, w_, h_ in ((-4.6, 2.9, 2.4, 1.7), (.5, 2.8, 1.8, 2.0), (5.4, 3.0, 2.6, 1.5)):
            with at(T(x, y, 0)): plate('room', 'rack', w_, h_, .08, 0, .7, .05, seg=3); plate('room', 'rack', w_-.24, h_-.24, .06, .7, .77, .03); corners(screw, 'room', w_-.4, h_-.4, .77, .07)
