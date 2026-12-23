"""The whole desk: three bays round the commander. Everything he works is a moving part with an id; the monitor only shows.
Groups: centre, left, right, ledge, props, room (still). MOV: moving parts, copies of a few prototypes. SPOT: places the browser fills in (paper, wheels, flaps)."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import lib; from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True)
paint('enamel', '7d8d78', seed=1, r=.13); paint('enamel2', '6d7d6b', seed=4, wear=.8); paint('housing', '4a5248', '2c2a26', seed=7, rough=.5, r=.1); paint('casting', '8a9782', seed=12, wear=1.2, r=.13)
paint('red', '74150d', '3a2a22', seed=20, wear=1.15, rough=.36, r=.075); paint('black', '16171a', '4d4c48', seed=24, wear=.55, rough=.45, grime=.5, r=.035); paint('dark', '262b2a', '54544e', seed=26, wear=.55, r=.035)
paint('pipe', '5b6a5c', '5a4632', seed=31, r=.06); paint('pipe2', '7a4a2c', '3a2f28', seed=33); paint('rack', '47524b', seed=36); paint('lampgreen', '1f4d36', '39332a', seed=38, rough=.28, wear=.7); paint('desk', '59614f', seed=43, rough=.5, r=.12)
metal('steel', '8f8d86'); metal('brass', 'b98a3c', .3, '4a3416', seed=3, grime=.35); metal('tag', 'b9b4a4', .38, '2b261d', True, .55, seed=5); metal('chrome', 'c8c8c4', .16, seed=8, grime=.45); metal('gun', '3a3a3c', .35, seed=9)
plain('rubber', '1b1b1c', .75); plain('bakelite', '161412', .34, .4, .12, bump=.0015); plain('ivory', 'b5a784', .38, .75, .25, bump=.002); plain('capred', '86170d', .32, .7, .2, bump=.002); plain('capgrey', '6f716a', .42, .8, .3, bump=.002); plain('capamber', '9c5f12', .34, .7, .2, bump=.002); plain('capgreen', '2c5234', .36, .7, .2, bump=.002)
plain('paper', 'd9cda8', .85, .35, bump=.003, scale=4); plain('board', '6a4326', .7, .6, .4); plain('mug', 'cfc9b8', .25, .6, .3); plain('coffee', '1a0d06', .08, 0); plain('face', 'e3d9b8', .7, .3, bump=.001, scale=5); plain('cable', '17181a', .55, .5); plain('cablered', '6a1c14', .5, .6); plain('concrete', '6b675d', .9, .8, bump=.09, scale=3); plain('inkbase', '0e0d0b', .7, 0); plain('white', 'd8d4c4', .6, .2); plain('redink', '9c1f14', .6, .2)
glow('bulb', 'ffb45a', 60); glow('fila', 'ffc070', 14)
for a, b in (('ink', 'inkbase'), ('inkw', 'white'), ('inkr', 'redink')): MATS[a] = MATS[b]

TILT, WING, D, W, H = 24, 48, 3.9, 11.6, 5.7
def bay(x, y, deg):
    m = T(x, y, 0) @ R('Z', deg); return m @ frame((0, 0, .85), (1, 0, 0), (0, sin(rad(TILT)), cos(rad(TILT)))), m @ frame((0, -D*cos(rad(11)), .85 - D*sin(rad(11)) - .05), (1, 0, 0), (0, cos(rad(11)), sin(rad(11))))
WW = 7.8; c_, s_ = cos(rad(WING)), sin(rad(WING)); hx = W/2 + .1
P, L = bay(0, 0, 0); PL, LL = bay(-hx - WW/2*c_, -WW/2*s_, WING); PR, LR = bay(hx + WW/2*c_, -WW/2*s_, -WING)
MOV, SPOT, PROTO = [], {}, {}
def world(): return lib._M[-1].copy()
def flip(me):
    if me.polygons[0].normal.z < 0: me.flip_normals()
    return me
def bar(x, y, w, h, a=0, z=.004, mat='inkw', g='ink'):
    with at(T(x, y, z) @ Matrix.Rotation(a, 4, 'Z')): put(flip(mesh([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)], [(0,1,2,3)])), g, mat, name='txt')
def tag(g, t, x, y, w, h=.3, th=.12, z=0, s=.028, lines=None, mat='tag', ink='ink'):
    with at(T(x, y, z)):
        plate(g, mat, w, h, .04, 0, .035, .008); L_ = lines or [t]; n = len(L_)
        for i, q in enumerate(L_): text('ink', q, 0, (n-1)/2*th*1.6 - i*th*1.6, th, .0375, mat=ink)
        if s: [screw(g, sx*(w/2 - .065), 0, .035, s) for sx in (-1, 1)]
def mover(id, proto, inks=()):
    """a moving part here; inks: lettering that rides on it, [(text, x, y, h, z, mat)]"""
    n = 'mi_' + id
    for t in inks: 
        with at(T()): text(n, *t[:4], z=t[4], mat=t[5] if len(t) > 5 else 'ink')
    MOV.append((id, proto, world()))
def casting(g, w, h, title, tw=2.2, mat='casting', bolts=True):
    ring(g, 'rubber', w + .13, h + .12, .4, w - .42, h - .4, .3, 0, .07, .03); plate(g, mat, w, h, .38, .03, .3, .1, .05, seg=4); corners(bolt, g, w - .4, h - .4, .29, .085)
    if bolts: [bolt(g, x*(w/2 - .2), 0, .29, .085) for x in (-1, 1)]
    if title: tag(g, title, 0, h/2 - .24, tw, .3, .14, .3)
def push(g, id, x, y, lab, proto='cap_grey', w=.5, lz=.0, below=True, th=.09, ink='ink', lines=None):
    """square push button in a black well, with its name under it"""
    with at(T(x, y, 0)):
        w = .3 if proto == 'cap_s' else .5; rnd_ = proto.startswith('mush')
        if rnd_:                 # round palm button in a turned steel collar
            w = .56; lathe(g, 'steel', [(.37, 0), (.37, .05), (.34, .085), (.3, .085), (.285, .06), (.285, .005), (0, .005)], 56, .008)
        else:                    # thin metal frame, dark slot, tight gap
            q = .05 if w > .4 else .035; ring(g, 'steel', w + q*2 + .03, w + q*2 + .03, .055, w + .03, w + .03, .035, 0, .055, .012); plate(g, 'black', w + .04, w + .04, .03, 0, .006, 0)
        L_ = lines or ([lab] if lab else [])
        for i, q in enumerate(L_): text('ink', q, 0, (-(w/2 + .2) - i*th*1.55) if below else (w/2 + .2 + (len(L_)-1-i)*th*1.55), th, .004, mat=ink)
        with at(T(0, 0, .03)): mover(id, proto)
def window(g, id, x, y, w, h, L_, th=.115):
    with at(T(x, y, 0)):
        ring(g, 'black', w + .18, h + .16, .07, w, h, .04, -.05, .1, .02, iz=.075)
        with at(T(0, 0, .03)): plate('lens_' + id, None, w + .02, h + .02, .04, 0, .025, .012)
        for k, q in enumerate(L_): text('ink', q, 0, ((len(L_)-1)/2 - k)*th*1.62, th, .058, .18)
def jewel(g, id, x, y, r=.07, z=0):
    with at(T(x, y, z)): lathe(g, 'chrome', [(r*1.6, 0), (r*1.6, .03), (r*1.25, .06), (r*1.1, .03)], 20, .005); lathe('lens_' + id, None, [(r*1.1, 0), (r, r*.7), (r*.6, r*1.15), (0, r*1.3)], 18)
def toggle(g, id, x, y, up, dn, name=None, guard=False, th=.085):
    with at(T(x, y, 0)):
        plate(g, 'tag', .52, .98, .05, 0, .03, .008); screw(g, 0, .41, .03, .03); screw(g, 0, -.41, .03, .03); lathe(g, 'steel', [(.15, .03), (.15, .09), (.1, .1), (.1, .16), (0, .16)], 6, .008)
        if guard:
            for sx in (-1, 1): 
                with at(T(sx*.255, .36, .03)): plate(g, 'red', .05, .2, .02, 0, .3, .01)
        if up: text('ink', up, 0, .6, th, .004)
        if dn: text('ink', dn, 0, -.6, th, .004)
        if name and not guard: text('ink', name, 0, -.66, .1, .004)
        with at(T(0, 0, .12)): mover(id, 'bat')
        if guard:
            with at(T(0, .4, .26)): mover(id + '_g', 'guard', [(name, 0, -.38, .1 if len(name) < 7 else .066, .335, 'inkw')] if name else [])
def dialplate(g, r=.72):
    lathe(g, 'black', [(r, 0), (r, .05), (r*.92, .09), (r*.55, .09), (0, .09)], 64, .012); [screw(g, r*.78*cos(rad(a)), r*.78*sin(rad(a)), .085, .04*r/.72) for a in (0, 90, 180, 270)]
def rotary(g, id, x, y, names, a0, da, proto='knob', r=.72, rx=1.18, ry=1.02, tw=.62, th=.092, tick=.79):
    with at(T(x, y, 0)):
        dialplate(g, r)
        for i, nm in enumerate(names):
            a = rad(a0 - i*da); tag(g, '', rx*cos(a), ry*sin(a) + .03*(r > .6), tw, .34 if len(nm) > 1 else .22, th, 0, 0, nm); bar((tick+.045)*cos(a), (tick+.045)*sin(a), .09, .036, a)
        with at(T(0, 0, .1)): mover(id, proto)
def gauge(g, id, x, y, k, lo, hi, major, minor, red, unit, name, a0=212, a1=-32, fmt=str):
    """red: range(s) drawn in red"""
    with at(T(x, y, 0) @ Matrix.Scale(k, 4)):
        lathe(g, 'black', [(1.06, 0), (1.06, .1), (.98, .2), (.98, .42), (.92, .5), (.8, .5), (.77, .44), (.77, .12), (0, .12)], 72, .02)
        for a in range(4):
            with at(R('Z', 45 + 90*a) @ T(1.0, 0, .1)): screw(g, 0, 0, 0, .055)
        with at(T(0, 0, .125)): lathe(g, 'face', [(.765, 0), (.765, .01), (0, .01)], 64)
        with at(T(0, -.06, .14)):
            ang = lambda p: rad(a0 + (a1 - a0)*(p - lo)/(hi - lo)); isred = lambda p: any(a - 1e-6 <= p <= b + 1e-6 for a, b in red); n = round((hi - lo)/minor)
            for i in range(n + 1):
                p = lo + i*minor; a = ang(p); big = abs((p - lo)/major - round((p - lo)/major)) < 1e-6; l = .13 if big else .065; w = .024 if big else .012; bar((.59 - l/2)*cos(a), (.59 - l/2)*sin(a), l, w, a, 0, 'inkr' if isred(p) else 'ink')
                if big: text('ink', fmt(int(p)), .36*cos(a), .36*sin(a), .105, 0, .16, 'inkr' if isred(p) else 'ink')
            for ra, rb in red:
                m = 20; pts = [ang(ra + (rb - ra)*i/m) for i in range(m + 1)]; put(flip(mesh([(q*cos(a), q*sin(a), -.001) for a in pts for q in (.605, .632)], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(m)])), 'ink', 'inkr', name='txt')
            text('ink', unit, 0, -.25, .1, 0); 
            if name: text('ink', name, 0, -.41, .06, 0)
            lathe(g, 'black', [(.1, 0), (.1, .05), (.07, .09), (0, .1)], 24)
            with at(T(0, 0, .07)): mover(id, 'needle')
        with at(T(0, 0, .43)): lathe('glass', None, [(.775, 0), (.6, .05), (.35, .085), (0, .1)], 48)
def spot(id, w, h): SPOT[id] = (world(), w, h)
def panel(g, w, seams=()):
    with at(T(0, H/2, 0)):
        plate(g, 'enamel', w, H, .3, -1.6, 0, .09, seg=3); ring(g, 'housing', w + .3, H + .34, .45, w - .12, H - .12, .3, -.9, .16, .06, seg=3)
        n = round(w/2.2)
        for i in range(n): [bolt(g, (i + .5 - n/2)*w/n, y*(H/2 + .05), .15, .07) for y in (-1, 1)]
        for x in (-1, 1): [bolt(g, x*(w/2 + .05), y, .15, .07) for y in (-1.6, 0, 1.6)]
def ledge(w_back, w_front_l, w_front_r):
    pts = [(-w_front_l, 0), (w_front_r, 0), (w_back/2, D), (-w_back/2, D)]; k = 4
    put(mesh([(x, y, -.55) for x, y in pts] + [(x, y, 0) for x, y in pts], [(3,2,1,0), (4,5,6,7)] + [(i, (i+1) % k, k + (i+1) % k, k + i) for i in range(k)]), 'ledge', 'desk', bevel=.06, seg=3)
    with at(T((w_front_r - w_front_l)/2, -.02, -.2) @ R('Y', 90)): plate('ledge', 'rubber', .5, .42, .2, -(w_front_l + w_front_r)/2 - .02, (w_front_l + w_front_r)/2 + .02, .06, seg=3)

# ================ centre bay
SEL = [['EF-102', 'EXH'], ['DUCT', 'LVL 2'], ['DUCT', 'LVL 7'], ['OXID', 'PUMP'], ['FUEL', 'PUMP'], ['EQUIP', 'LVL 6']]
with at(P):
    panel('centre', W)
    with at(T(-3.82, H/2 + .02, 0)):
        casting('centre', 3.42, 5.1, 'VAPOR DETECTOR', 2.1)
        with at(T(0, 0, .3)):
            gauge('centre', 'n_ppm', 0, 1.08, .92, 0, 20, 5, .5, [(5, 20)], 'PPM', 'OXIDIZER'); rotary('centre', 'sel', 0, -1.16, SEL, 198, 43.2)
            text('ink', 'SAMPLE POINT', -.62, -2.2, .11, .004); push('centre', 'zero', 1.05, -2.1, None, w=.36, proto='cap_s'); text('ink', 'ZERO', .55, -2.2, .1, .004)
    with at(T(0, H/2 + .02, 0)):
        casting('centre', 3.78, 5.1, 'FACILITIES', 1.6, bolts=False)
        with at(T(0, 0, .3)):
            gauge('centre', 'n_psi', -.9, 1.28, .74, 0, 30, 10, 1, [(14, 30)], 'PSIG', 'TANK'); gauge('centre', 'n_temp', .9, 1.28, .74, 40, 100, 20, 2, [(66, 100)], 'DEG F', 'DUCT')
            rotary('centre', 'tank', -.9, -.42, [['ST I', 'OXID'], ['ST I', 'FUEL'], ['ST II', 'OXID'], ['ST II', 'FUEL']], 162, 48, 'knobS', .46, .72, .72, .46, .068, .5)
            rotary('centre', 'surf', .9, -.42, [['GREEN'], ['AMBER'], ['RED']], 145, 55, 'knobS', .46, .7, .68, .5, .075, .5); text('ink', 'TANK SELECT', -.9, -1.03, .09, .004); text('ink', 'SURFACE WARNING', .9, -1.03, .09, .004)
            toggle('centre', 'purge', -1.3, -1.66, None, None, 'PURGE', True); toggle('centre', 'spray', -.45, -1.66, None, None, 'SPRAY', True); push('centre', 'lamp', .42, -1.6, None, 'cap_ivory', lines=['LAMP', 'TEST']); push('centre', 'chill', 1.3, -1.6, None, 'cap_green', lines=['WATER PUMP', 'RESTART'], th=.08)
    with at(T(3.82, H/2 + .02, 0)):
        casting('centre', 3.42, 5.1, None, mat='housing', bolts=False)
        LAMPS = [('oxi', 'OXI', 'VAPOR'), ('pump', 'WATER PUMP', 'OFF'), ('purge', 'PURGE', 'ON'), ('com', 'COMMERCIAL', 'POWER'), ('spray', 'DUCT', 'SPRAY'), ('dsl', 'DIESEL', 'ON LINE'), ('wet', 'WATER', 'LOCKOUT'), ('fence', 'FENCE', 'ALARM'), ('sump', 'DEFLECT', 'HI LEVEL'), ('msg', 'MESSAGE', 'INCOMING'), ('surf', 'SURFACE', 'WARNING'), ('bvl', 'VALVE', 'LOCKED')]
        with at(T(0, 0, .3)):
            for i, (id, *t) in enumerate(LAMPS): window('centre', id, (-.76, .76)[i % 2], 2.12 - (i//2)*.62, 1.3, .44, t, .1)
            push('centre', 'sil', -1.0, -1.68, None, 'mush_red', .62, lines=['KLAXON', 'SILENCE'], ink='inkw', th=.1); push('centre', 'sec', .02, -1.68, None, 'cap_amber', .5, lines=['FENCE', 'RESET'], ink='inkw', th=.1); push('centre', 'help', 1.02, -1.68, None, 'cap_ivory', .5, lines=['ASK', 'DEPUTY'], ink='inkw', th=.1)
# red beacon on top
BEACON = P @ T(1.95, H + .1, -.5) @ R('X', -TILT)
with at(BEACON):
    lathe('centre', 'black', [(.46, -.2), (.46, .08), (.4, .16), (0, .16)], 40, .02); lathe('lens_beacon', None, [(.34, .16), (.34, .5), (.27, .68), (.12, .77), (0, .78)], 40); tube('centre', 'steel', [(.39*cos(rad(a)), .39*sin(rad(a)), .42) for a in range(0, 360, 30)], .022, 3, True)
    for a in range(0, 360, 90): a = rad(a); tube('centre', 'steel', [(.4*cos(a), .4*sin(a), .12), (.39*cos(a), .39*sin(a), .5), (.29*cos(a), .29*sin(a), .74), (.12*cos(a), .12*sin(a), .84), (0, 0, .85)], .022, 3)
# corner plates between the bays: they lean back with the panels and sit behind their edges
for sx, wing in ((-1, PL), (1, PR)):
    q = [P @ Vector((sx*(W/2 - .1), -.25, -.3)), wing @ Vector((-sx*(WW/2 - .1), -.25, -.3)), wing @ Vector((-sx*(WW/2 - .1), H - .15, -.3)), P @ Vector((sx*(W/2 - .1), H - .15, -.3))]; nn = (q[1] - q[0]).cross(q[3] - q[0]).normalized()
    if nn.y > 0: nn = -nn
    f = [tuple(p) for p in q] + [tuple(p - nn*.5) for p in q]; m_ = mesh(f, [(0,1,2,3), (7,6,5,4)] + [(i, i+4, (i+1) % 4 + 4, (i+1) % 4) for i in range(4)]); bm = bmesh.new(); bm.from_mesh(m_); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m_); bm.free(); put(m_, 'room', 'housing')
    lo, hi = (q[0] + q[1])/2, (q[2] + q[3])/2; up = (hi - lo).normalized()
    for t in (.35, .62, .88):
        with at(frame(tuple(lo.lerp(hi, t)), tuple(up.cross(nn)), tuple(up))): bolt('room', 0, 0, 0, .085)

# ================ ledge in front: message machine, keyboard, launch box
cut = D*math.tan(rad(WING/2))
with at(L): ledge(W + .2, hx - cut, hx - cut)
with at(L @ T(-1.9, 2.98, .36) @ R('X', 50)):
    plate('ledge', 'casting', 5.25, 1.74, .16, -.9, .36, .08, seg=3); corners(screw, 'ledge', 5.0, 1.5, .36, .06)
    for id, y, t in (('you', .36, 'YOU'), ('dep', -.38, 'DEPUTY')):
        with at(T(.36, y, .36)): ring('ledge', 'black', 4.3, .66, .08, 4.1, .5, .04, 0, .09, .02, iz=.03); plate('ledge', 'black', 4.14, .54, .03, 0, .008, 0)
        with at(T(.36, y, .376)): spot('flap_' + id, 4.1, .5)
        text('ink', t, -2.2, y, .1, .364)
KEYS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']; kp = .43
with at(L @ T(-1.9, 1.12, 0) @ R('X', 5)):
    plate('ledge', 'housing', 5.25, 2.02, .16, -.3, .2, .07, seg=3); plate('ledge', 'black', 4.95, 1.76, .06, .15, .206, 0)
    for r_, row in enumerate(KEYS):
        for i, ch in enumerate(row):
            with at(T(-2.29 + i*kp + r_*.13, .63 - r_*kp, .24)): mover('key_' + ch, 'key', [(ch, -.0, 0, .14, .166, 'inkw')])
    for id, r_, lab in (('Backspace', 1, 'BACK'), ('Enter', 2, 'ENTER')):
        with at(T(2.17, .63 - r_*kp - (.0), .24)): mover('key_' + id, 'keywide' if r_ == 2 else 'keywide', [(lab, 0, 0, .08, .166, 'inkw')])
with at(L @ T(1.62, 1.72, 0)):
    plate('ledge', 'casting', 1.42, 3.2, .14, -.2, .14, .05, seg=3); [screw('ledge', x, y, .14, .05) for x, y in ((-.6, 1.49), (.6, 1.49), (0, -1.47))]
    with at(T(0, 0, .14)):
        for id, x, y, t, c in (('cmp', -.35, 1.27, ['COMPARE'], 'cap_grey'), ('rep', .35, 1.27, ['REPEAT'], 'cap_grey'), ('dec', 0, .24, ['DECODE'], 'cap_ivory'), ('yes', -.35, -.98, ['AUTHENTIC'], 'cap_green'), ('no', .35, -.98, ['REJECT'], 'cap_red')): push('ledge', id, x, y, None, c, .5, lines=t, th=.072)
        for id, x, t in (('test', -.42, 'TEST'), ('exec', 0, 'EXEC'), ('term', .42, 'TERM')): jewel('ledge', id, x, -.56, .05); text('ink', t, x, -.42, .06, .004)
with at(L @ T(3.62, 1.75, 0) @ R('Z', -3) @ R('X', 10)):
    plate('ledge', 'red', 2.36, 3.3, .22, -.6, .36, .1, .08, seg=4); corners(bolt, 'ledge', 1.94, 2.86, .35, .07); tag('ledge', 'LAUNCH', 0, 1.42, 1.1, .26, .13, .36, .024)
    with at(T(0, 0, .36)):
        for i, t in enumerate(('ENABLE', 'BATTERIES', 'APS POWER', 'SILO SOFT', 'GUIDANCE', 'ENGINE', 'LIFT-OFF')): jewel('ledge', f'seq{i}', -.86, 1.02 - i*.2, .05); text('ink', t, -.7, 1.02 - i*.2, .072, .004, mat='inkw', align='l')
        with at(T(.44, .32, 0)):
            lathe('ledge', 'gun', [(.52, 0), (.52, .06), (.47, .12), (.4, .12), (0, .12)], 64, .015); [bolt('ledge', .46*cos(rad(a)), .46*sin(rad(a)), .1, .03, 'brass') for a in range(30, 390, 60)]
            lathe('ledge', 'brass', [(.32, .1), (.32, .22), (.27, .28), (.1, .28), (.1, .2), (0, .2)], 48, .015); text('ink', 'SET', 0, .66, .09, .004, mat='inkw'); text('ink', 'TURN', .0, -.68, .09, .004, mat='inkw')
            with at(T(0, 0, .28)): mover('key', 'key_launch')
        toggle('ledge', 'shut', -.42, -.98, None, None, None, True); text('ink', 'SHUTDOWN', .53, -.98, .1, .004, mat='inkw')

# ================ left bay: intercom, small monitor; phone and clipboard on the ledge
with at(PL):
    panel('left', WW)
    with at(T(1.85, H/2 + .02, 0)):
        casting('left', 3.6, 5.1, 'CREW INTERCOM', 1.9)
        with at(T(0, 0, .3)):
            text('ink', 'BMAT', -1.14, 1.82, .08, .004); text('ink', 'MFT', -.74, 1.82, .08, .004); text('ink', 'SEND TO', .55, 1.82, .08, .004)
            for i, (id, t) in enumerate((('LCC', 'CONTROL'), ('VDAP', 'VAPOR PANEL'), ('L2', 'SILO LVL 2'), ('L3', 'SILO LVL 3'), ('L7', 'SILO LVL 7'), ('L8', 'SILO LVL 8'))):
                y = 1.5 - i*.46; bar(.05, y - .23, 3.0, .012, 0, .003, 'ink'); jewel('left', 'B' + id, -1.14, y, .065); jewel('left', 'M' + id, -.74, y, .065); push('left', 'go' + id, -.2, y, None, 'cap_s', .3); text('ink', t, .12, y, .115, .004, align='l')
            toggle('left', 'man', -1.2, -1.75, 'BMAT', 'MFT'); toggle('left', 'mask', -.42, -1.75, 'MASKS', 'NONE'); push('left', 'job', .36, -1.68, None, 'cap_amber', .5, lines=['DO THE', 'WORK']); toggle('left', 'evac', 1.12, -1.7, None, None, 'EVACUATE', True)
    with at(T(-2.05, 3.1, 0) @ Matrix.Scale(.72, 4)):
        ring('left', 'rubber', 5.5, 4.95, .5, 5.0, 4.4, .4, 0, .12, .04); ring('left', 'housing', 5.3, 4.75, .45, 4.3, 3.7, .3, 0, .62, .1, seg=3); plate('left', 'dark', 4.4, 3.8, .1, 0, .06, 0); ring('left', 'casting', 5.0, 4.42, .42, 4.36, 3.42, .34, .5, .98, .09, seg=4)
        with at(T(0, .14, 0)):
            ring('left', 'black', 4.42, 3.5, .34, 3.98, 3.04, .3, .12, .96, .05, iz=.82, seg=3, cut=.03); n = 40; sw, sh = 4.02, 3.08
            v = [(a*sw/2, b*sh/2, .80 - .27*(a*a) - .21*(b*b)) for j in range(n+1) for i in range(n+1) for a, b in ((i/n*2-1, j/n*2-1),)]; me = mesh(v, [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(n) for i in range(n)]); uv = me.uv_layers.new(name='UVMap')
            for l in me.loops: q = me.vertices[l.vertex_index].co; uv.data[l.index].uv = (q.x/sw + .5, q.y/sh + .5)
            put(flip(me), 'tube', None)
        corners(bolt, 'left', 4.68, 4.1, .97, .06)
        with at(T(0, 2.06, .92)): plate('left', 'housing', 4.9, .16, .07, 0, .62, .05, seg=3)
        with at(T(0, -1.86, .98)): tag('left', 'STATUS', -1.5, .02, 1.1, .26, .12, 0, .022); jewel('left', 'mon', .6, .04, .06); [lathe('left', 'bakelite', [(.15, 0), (.15, .05), (.11, .07, 1), (.1, .2, 1), (0, .22)], 40, .008, 12, .018) if 0 else None for _ in (0,)]
    with at(T(-2.05, .72, 0)):
        ring('left', 'black', 3.3, .78, .1, 3.06, .56, .05, 0, .1, .02); plate('left', 'dark', 3.1, .6, .05, 0, .02, 0)
        for i in range(9): 
            with at(T(-1.32 + i*.33, 0, .02)): plate('left', 'dark', .1, .5, .03, 0, .07, .015)
with at(LL):
    ledge(WW + .2, WW/2 + .1, WW/2 + .1 - cut)
with at(LL @ T(-1.75, 1.95, .02) @ R('Z', 5)):          # clipboard: the paper is drawn in the browser
    plate('props', 'board', 2.86, 3.6, .1, 0, .05, .015)
    with at(T(.03, -.09, .052) @ R('Z', -1.4)): plate('props', 'paper', 2.6, 3.2, .01, 0, .012, 0)
    with at(T(0, -.09, .07)): spot('paper', 2.6, 3.2)
    with at(T(0, 1.66, .06)): plate('props', 'steel', 1.2, .3, .08, 0, .07, .02, .02); plate('props', 'steel', .7, .16, .06, .05, .2, .03, .06)
with at(LL @ T(1.18, 2.1, 0) @ R('Z', -6)):             # the phone
    with at(R('X', 9)):
        with_ = T(0, -.2, 0)
        with at(with_): plate('props', 'black', 2.05, 2.7, .22, -.2, .42, .12, .1, seg=4)
        for y in (.86, .2): 
            for x in (-.62, .62):
                with at(T(x, .72, .4)): plate('props', 'black', .2, .5, .06, 0, .2, .04)
        with at(T(0, .72, .62)): mover('hand', 'handset')
        for i, (id, t) in enumerate((('repdrift', ['METER', 'DRIFT']), ('repleak', ['STAGE I', 'LEAK']), ('reppump', ['PUMP', 'ROOM']), ('repwarm', ['COOLING', 'LOST']), ('pts', ['TRANSFER', 'TEAM']), ('conf', ['ANY', 'TRAFFIC']))):
            with at(T((i % 3 - 1)*.62, .1 - (i//3)*.86, .42)): push('props', id, 0, 0, None, 'cap_s', .3, lines=t, th=.075, ink='inkw')
        text('ink', 'COMMAND POST', 0, -1.34, .075, .432, mat='inkw')
    n = 90; tube('props', 'cable', [(-1.0 - i/n*1.0 + .07*cos(i*1.25), .5 - .9*sin(i/n*3.1)*.5 + .07*sin(i*1.25), .12) for i in range(n)], .022, 2)

# ================ right bay: safe, clock and power; valve lock on the ledge
with at(PR):
    panel('right', WW)
    with at(T(-1.95, 3.0, 0)):
        ring('right', 'red', 3.5, 4.3, .22, 2.8, 3.56, .1, 0, .84, .09, seg=4); plate('right', 'dark', 2.9, 3.66, .05, 0, .05, 0); corners(bolt, 'right', 3.16, 3.94, .83, .075); tag('right', 'TWO PERSONS REQUIRED', 0, 1.965, 2.1, .2, .09, .84, .018)
        with at(T(0, .62, .07)): plate('right', 'paper', 2.4, 1.86, .03, 0, .02, 0)
        with at(T(0, .62, .1)): spot('cards', 2.4, 1.86)
        with at(T(0, -.42, .05)): plate('right', 'steel', 2.74, .06, .01, 0, .55, .01)
        with at(T(0, -1.7, .05)): plate('right', 'steel', 2.74, .06, .01, 0, .55, .01)
        text('ink', 'LAUNCH KEYS', 0, -1.53, .1, .056, mat='inkw')
        for x, id in ((-.5, 'skey'), (.5, 'skey2')):
            with at(T(x, -1.1, .2) @ R('X', -90) @ T(0, 0, -.2)): mover(id, 'key_launch')
        with at(T(-1.42, 0, .62)): mover('door', 'safedoor')
    with at(T(1.95, H/2 + .02, 0)):
        casting('right', 3.5, 5.1, None)
        with at(T(0, 0, .3)):
            with at(T(-.62, 1.5, 0) @ Matrix.Scale(.86, 4)):
                lathe('right', 'black', [(1.06, 0), (1.06, .1), (.98, .2), (.98, .36), (.92, .42), (.8, .42), (.77, .38), (.77, .12), (0, .12)], 72, .02)
                with at(T(0, 0, .125)): lathe('right', 'face', [(.765, 0), (.765, .01), (0, .01)], 64)
                with at(T(0, 0, .14)):
                    for i in range(60): a = rad(90 - i*6); l = .1 if i % 5 == 0 else .045; bar((.72 - l/2)*cos(a), (.72 - l/2)*sin(a), l, .024 if i % 5 == 0 else .01, a, 0, 'ink')
                    for i in range(1, 13): a = rad(90 - i*30); text('ink', str(i), .52*cos(a), .52*sin(a), .12, 0)
                    text('ink', 'ZULU', 0, -.27, .075, 0)
                    for k, id in enumerate(('h_hour', 'h_min', 'h_sec')):
                        with at(T(0, 0, .03 + k*.03)): mover(id, id)
                with at(T(0, 0, .34)): lathe('glass', None, [(.775, 0), (.6, .05), (.35, .085), (0, .1)], 48)
            push('right', 'wait', 1.02, 1.62, None, 'cap_ivory', .5, lines=['WAIT', 'X 10'], th=.1)
            tag('right', 'POWER TRANSFER', 0, .2, 2.2, .28, .13, 0)
            with at(T(-.55, -1.1, 0)):
                plate('right', 'dark', 1.0, 1.9, .1, 0, .14, .04); [plate('right', 'black', .1, 1.5, .03, .14, .17, 0) for _ in (0,)]
                for sx in (-1, 1): 
                    with at(T(sx*.24, 0, .14)): plate('right', 'steel', .08, .7, .03, 0, .3, .015)
                with at(T(0, 0, .3)): mover('xfer', 'lever')
                corners(screw, 'right', .8, 1.7, .14, .05)
            for id, y, t in (('pcom', -.5, 'COMMERCIAL'), ('pstb', -1.7, 'STANDBY')): jewel('right', id, .2, y, .08); text('ink', t, .36, y, .11, .004, align='l')
            text('ink', 'PULL UP WHEN', .36, -1.0, .07, .004, align='l'); text('ink', 'CITY POWER IS BACK', .36, -1.14, .07, .004, align='l')
with at(LR): ledge(WW + .2, WW/2 + .1 - cut, WW/2 + .1)
with at(LR @ T(-.2, 2.2, 0) @ R('X', 20)):
    plate('ledge', 'casting', 4.9, 2.3, .2, -.9, .34, .09, .05, seg=4); corners(bolt, 'ledge', 4.52, 1.92, .33, .075); tag('ledge', 'BUTTERFLY VALVE LOCK', .1, .9, 2.7, .28, .13, .34)
    with at(T(-.85, .1, .34)):
        ring('ledge', 'black', 2.86, .92, .1, 2.6, .66, .05, 0, .12, .03); plate('ledge', 'black', 2.64, .7, .03, 0, .01, 0)
        for i in range(6): 
            with at(T(-1.075 + i*.43, 0, -.12)): spot(f'let{i}', .36, .36)
        text('ink', 'CODE WORD', 0, -.62, .1, .004)
    with at(T(0, 0, .34)):
        toggle('ledge', 'cb', 1.86, .12, 'ON', None, None); text('ink', 'CB 103', 1.86, -.5, .1, .004); push('ledge', 'oper', 1.06, .14, None, 'mush_red', .5, lines=['OPERATE'], th=.09)
        for id, x, t in (('init', -.2, 'INITIATE'), ('ok', .8, 'OPERATE OK')): jewel('ledge', id, x, -.86, .07); text('ink', t, x + .15, -.86, .085, .004, align='l')
with at(LR @ T(3.1, 1.9, .0)):       # mug
    lathe('props', 'mug', [(.36, 0), (.4, .04), (.41, .85), (.43, .9), (.4, .93), (.37, .9), (.36, .66), (0, .66)], 64, .01)
    with at(T(0, 0, .675)): lathe('props', 'coffee', [(.365, 0), (0, .002)], 48)
    tube('props', 'mug', [(.36, -.16, .72), (.62, -.27, .7), (.7, -.31, .48), (.6, -.26, .24), (.38, -.17, .2)], .06)

# ================ prototypes of the moving parts, each round its own pivot
def proto(name): lib.HERO[0] = False; return 'p_' + name
def cap(g, mat, w):
    """hard moulded cap: straight sides, small crisp shoulder, top hollowed for a finger"""
    L_ = [(0, 0, .03), (0, .125, .03), (.006, .142, .03), (.018, .152, .028), (.032, .153, .025), (.06, .147, .03), (.11, .138, .05), (.17, .132, .07)]; L_ = [(i*w/.5, z, r*w/.5) for i, z, r in L_]; v, f = [], []; k = 0
    for i, z, r in L_: p = rr(w - 2*i, w - 2*i, r, 6); k = len(p); v += [(x, y, z) for x, y in p]
    for j in range(len(L_) - 1): f += [(j*k + i, j*k + (i+1) % k, (j+1)*k + (i+1) % k, (j+1)*k + i) for i in range(k)]
    f.append(tuple(range((len(L_)-1)*k, len(L_)*k))); put(mesh(v, f), g, mat, smooth=50)
for nm, m, w in (('cap_grey', 'capgrey', .5), ('cap_red', 'capred', .5), ('cap_amber', 'capamber', .5), ('cap_green', 'capgreen', .5), ('cap_ivory', 'ivory', .5), ('cap_s', 'capgrey', .3)): cap(proto(nm), m, w)
g = proto('mush_red'); lathe(g, 'steel', [(.15, -.03), (.15, .1), (0, .1)], 32); lathe(g, 'capred', [(.2, .07), (.262, .075), (.278, .095), (.28, .13), (.268, .16), (.24, .182), (.19, .194), (.12, .19), (.05, .184), (0, .183)], 64)
g = proto('key'); plate(g, 'bakelite', .37, .37, .05, 0, .16, .025, .045, seg=3)
g = proto('keywide'); plate(g, 'bakelite', .56, .37, .05, 0, .16, .025, .045, seg=3)
g = proto('bat'); lathe(g, 'chrome', [(.05, -.05), (.05, .08), (.06, .24), (.08, .32), (.066, .38), (0, .41)], 24, .01)
g = proto('guard')
with at(T(0, -.38, .28)): plate(g, 'red', .5, .8, .05, 0, .05, .015)
for sx in (-1, 1):
    with at(T(sx*.225, -.38, 0)): plate(g, 'red', .04, .8, .02, -.12, .3, .01)
with at(T(0, -.76, .0)): plate(g, 'red', .46, .04, .01, 0, .3, .01)
g = proto('knob'); lathe(g, 'bakelite', [(.5, 0), (.5, .06), (.44, .13), (.33, .17), (.31, .2, 1), (.3, .5, 1), (.27, .57), (0, .58)], 96, .012, 12, .035)
with at(T(0, 0, .33)): plate(g, 'bakelite', .92, .23, .11, -.12, .29, .05, seg=4)
with at(T(.33, 0, .621)): plate(g, 'white', .22, .035, .015, 0, .006, 0)
screw(g, -.05, 0, .62, .05, 'brass')
g = proto('knobS'); lathe(g, 'bakelite', [(.31, 0), (.31, .04), (.27, .09), (.2, .11), (.2, .3), (0, .32)], 64, .01)
with at(T(.05, 0, .18)): plate(g, 'bakelite', .62, .16, .075, -.08, .2, .035, seg=3)
with at(T(.25, 0, .381)): plate(g, 'white', .17, .03, .012, 0, .005, 0)
g = proto('needle'); put(mesh([(-.014, -.16, 0), (.014, -.16, 0), (.004, .57, 0), (-.004, .57, 0), (-.014, -.16, .012), (.014, -.16, .012), (.004, .57, .012), (-.004, .57, .012)], [(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]), g, 'black')
for nm, l, w in (('h_hour', .4, .05), ('h_min', .6, .034), ('h_sec', .66, .012)):
    g = proto(nm); m = 'redink' if nm == 'h_sec' else 'black'
    with at(T(0, l/2 - .07, 0)): plate(g, m, w, l + .14, w*.3, 0, .012, 0)
    lathe(g, m, [(.05, 0), (.05, .016), (0, .016)], 20)
g = proto('lever'); lathe(g, 'steel', [(.075, 0), (.06, .75), (0, .76)], 20, .01)
with at(T(0, 0, .92)): lathe(g, 'capred', [(.21*sin(rad(a)), -.21*cos(rad(a))) for a in range(0, 181, 12)], 36)
with at(R('Y', 90)): lathe(g, 'gun', [(.13, -.2), (.13, .2), (0, .2)], 28, .015)
g = proto('handset')
with at(R('Y', 90)): plate(g, 'black', .3, .34, .12, -.95, .95, .06, seg=3)
for x in (-.82, .82):
    with at(T(x, 0, 0)): lathe(g, 'black', [(.36, -.3), (.4, -.24), (.38, -.05), (.26, .14), (0, .18)], 44, .02)
g = proto('key_launch'); lathe(g, 'chrome', [(.09, -.1), (.09, 0), (.12, .0), (.12, .05), (.09, .07), (0, .07)], 32, .006)
with at(R('X', 90)):
    plate(g, 'chrome', .15, .42, .02, -.028, .028, .01)
    with at(T(0, .5, 0)): ring(g, 'chrome', .5, .46, .18, .18, .13, .06, -.036, .036, .016, seg=3)
with at(T(.0, 0, .16)): plate(g, 'brass', .2, .09, .02, 0, .06, .01)
g = proto('safedoor')          # pivot on the left edge
with at(T(1.42, 0, 0)):
    plate(g, 'red', 2.74, 3.5, .1, 0, .24, .07, seg=3); plate(g, 'red', 2.2, 2.9, .12, .2, .3, .05, .05, seg=3); corners(screw, g, 1.96, 2.62, .3, .055)
    with at(T(0, .52, .3)): ring(g, 'black', 1.96, .86, .1, 1.7, .6, .05, 0, .14, .03); plate(g, 'black', 1.74, .64, .03, 0, .01, 0)
for y in (-1.2, 1.2): 
    with at(T(-.02, y, .12) @ R('X', 90)): lathe(g, 'steel', [(.1, -.28), (.1, .28)], 24, .015)
g = proto('safehandle'); lathe(g, 'gun', [(.34, 0), (.34, .06), (.2, .1), (.12, .12), (.12, .3), (0, .3)], 40, .015)
for a in (0, 120, 240):
    with at(R('Z', a + 90) @ T(0, 0, .22) @ R('Y', 90)): lathe(g, 'chrome', [(.05, 0), (.05, .52), (.09, .56), (.09, .66), (0, .7)], 20, .01)
DOOR = [m for i, p, m in MOV if i == 'door'][0]
with at(DOOR @ T(1.42, -.62, .3)): mover('handle', 'safehandle')
for i in range(4):
    with at(DOOR @ T(1.42 - .615 + i*.41, .52, .3 - .1)): spot(f'dig{i}', .34, .36)
with at(DOOR @ T(1.42, 1.22, .306)): text('mi_door2', 'ENTRY RESTRICTED', 0, 0, .13, mat='inkw')

# ================ lights
LAMP = P @ Vector((.2, H + 1.7, 5.4)); aim = (P @ Vector((0, 1.9, 0)) - LAMP).normalized(); LM = Matrix.Translation(LAMP) @ (-aim).to_track_quat('Z', 'Y').to_matrix().to_4x4()
def shade(m, k=1):
    with at(m @ Matrix.Scale(k, 4)):
        lathe('props', 'lampgreen', [(.0, .3), (.16, .3), (.2, .22), (.24, .02), (.55, -.32), (.86, -.56), (.89, -.59), (.85, -.58), (.52, -.33), (.2, .0), (0, .02)], 64, .006); lathe('bulbs', 'bulb', [(0, -.52), (.1, -.5), (.15, -.4), (.12, -.25), (.07, -.1), (0, -.1)], 20)
shade(LM); tube('props', 'cable', [tuple(LM @ Vector((0, 0, .3))), tuple(LAMP + Vector((0, .5, 1.6))), tuple(LAMP + Vector((0, 1.2, 5)))], .06, 4)
BARS = []
for m, g in ((PL, 'left'), (PR, 'right')):            # a hooded strip light along the top of each wing
    with at(m @ T(0, H + .22, 0)):
        plate(g, 'housing', 6.2, .2, .08, -.3, 1.25, .05, seg=3)
        with at(T(0, -.2, 1.12)): plate(g, 'housing', 6.2, .34, .06, 0, .1, .03)
        for x in (-2.7, 0, 2.7): 
            with at(T(x, -.14, .1)): plate(g, 'housing', .12, .3, .04, -.1, 1.1, .03)
        with at(T(0, -.17, .72) @ R('Y', 90)): lathe('bulbs', 'fila', [(.06, -2.6), (.06, 2.6), (0, 2.6)], 14)
    BARS.append(m @ T(0, H - .06, .8))
SETS = {'lamp': [], 'red': [], 'crt': []}
def light(kind, set_, loc, col, power, size=.2, rot=None, **k):
    d = bpy.data.lights.new(set_, kind); d.color = hexc(col)[:3]; d.energy = power; o = bpy.data.objects.new(set_, d); bpy.context.collection.objects.link(o); o.location = loc
    if kind == 'AREA': d.shape = 'RECTANGLE'; d.size, d.size_y = size
    else: d.shadow_soft_size = size
    for a, b in k.items(): setattr(d, a, b)
    if rot: o.rotation_euler = rot.to_euler()
    SETS[set_].append(o); return o
light('SPOT', 'lamp', LM @ Vector((0, 0, -.4)), 'ffa347', 5200, .2, LM, spot_size=rad(146), spot_blend=.6)
for b in BARS: light('AREA', 'lamp', b.translation, 'ffad58', 230, (5.2, .25), (b @ R('X', -66 - 0)).to_3x3().to_4x4())
light('POINT', 'lamp', (-3.0, 4.75, 9.0), 'ff9a3e', 3600, .15); light('POINT', 'lamp', (6.2, 4.4, 9.4), 'ff9a3e', 2400, .15); light('AREA', 'lamp', (0, -5.5, 13), 'd8b48a', 600, (9, 1.4), R('X', -14))
for x in (-1, 1): light('AREA', 'lamp', (x*6.4, -4.6, 9.2), 'ffad58', 260, (3.2, 1.2), R('Y', x*14))
light('POINT', 'red', BEACON @ Vector((0, 0, .5)), 'ff2010', 900, .2); light('POINT', 'red', (-8.5, 2.5, 9.5), 'ff2010', 1500, .3); light('POINT', 'red', (9.5, 1.5, 9.5), 'ff2010', 1500, .3)
SCR = PL @ Vector((-2.05, 3.2, .72)); light('AREA', 'crt', PL @ Vector((-2.05, 3.2, .78)), 'ffffff', 900, (2.8, 2.1), PL.to_3x3().to_4x4() @ R('X', 180)).visible_camera = False
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'room.py')).read())

sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.004, .005, .006, 1)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); sc.camera = cam
def look(p, t, fov): cam.location = p; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.angle = rad(fov)
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; sc.cycles.device = 'GPU'; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [l.name for l in sc.view_settings.bl_rna.properties['look'].enum_items] else 'None'
EYE = (0, -9.6, 7.3); AIM = (0, 0, 3.0)
