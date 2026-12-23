"""Shapes, engraved lettering and worn materials. 1 unit = 10 cm. x right, y away, z up."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
from math import sin, cos, pi, radians as rad

GROUPS, MATS = {}, {}
_M = [Matrix.Identity(4)]
class at:
    """with at(matrix): everything made inside is placed in that frame"""
    def __init__(s, m): s.m = m
    def __enter__(s): _M.append(_M[-1] @ s.m)
    def __exit__(s, *a): _M.pop()
def T(x=0, y=0, z=0): return Matrix.Translation((x, y, z))
def R(axis, deg): return Matrix.Rotation(rad(deg), 4, axis)
def frame(o, u, v):
    u, v = Vector(u).normalized(), Vector(v).normalized(); w = u.cross(v); m = Matrix((u, v, w)).transposed().to_4x4(); m.translation = Vector(o); return m

HERO = [False]
def put(me, group, mat, name='o', smooth=40, bevel=0, seg=2):
    if group == 'console' and HERO[0]: group = 'hero'      # the parts you lean in to get their own texture
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.matrix_world = _M[-1].copy()
    if mat: me.materials.append(MATS[mat])
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = rad(35); b.use_clamp_overlap = True
    for p in me.polygons: p.use_smooth = True
    o['smooth'] = smooth; GROUPS.setdefault(group, []).append(o); return o

def mesh(verts, faces, name='m'):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.validate()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return me

def rr(w, h, r, n=6):
    """rounded rectangle outline"""
    r = min(r, w / 2 - 1e-4, h / 2 - 1e-4); pts = []
    for cx, cy, a in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1): t = rad(a + 90 * i / n); pts.append((cx + r * cos(t), cy + r * sin(t)))
    return pts

def plate(g, mat, w, h, r, z0, z1, bevel=.03, taper=0, seg=2, n=6):
    a, b = rr(w, h, r, n), rr(w - taper*2, h - taper*2, max(.005, r - taper*.5), n); k = len(a)
    v = [(x, y, z0) for x, y in a] + [(x, y, z1) for x, y in b]
    f = [tuple(range(k))[::-1], tuple(range(k, 2*k))] + [(i, (i+1) % k, k + (i+1) % k, k + i) for i in range(k)]
    return put(mesh(v, f), g, mat, bevel=bevel, seg=seg)

def ring(g, mat, w, h, r, iw, ih, ir, z0, z1, bevel=.03, iz=None, seg=2, n=6, cut=0):
    """frame with a window; iz: height of the inner lip (sloped bezel); cut: how much the window narrows on its way down"""
    a, b = rr(w, h, r, n), rr(iw, ih, ir, n); c = rr(iw - cut*2, ih - cut*2, max(.01, ir - cut*.5), n); k = len(a); iz = z1 if iz is None else iz
    v = [(x, y, z0) for x, y in a] + [(x, y, z1) for x, y in a] + [(x, y, iz) for x, y in b] + [(x, y, z0) for x, y in c]; f = []
    for L in range(4):
        M = (L + 1) % 4
        for i in range(k): j = (i + 1) % k; f.append((L*k + i, L*k + j, M*k + j, M*k + i))
    return put(mesh(v, f), g, mat, bevel=bevel, seg=seg)

def lathe(g, mat, prof, n=48, bevel=0, flute=0, depth=0, name='l'):
    """turn a profile [(r, z), ...] round z; flute: number of grip flutes on rings marked (r, z, 1)"""
    v, f = [], []; m = len(prof)
    for i in range(n):
        a = 2 * pi * i / n
        for p in prof:
            r = p[0]
            if len(p) > 2 and flute: r -= depth * (0.5 + 0.5 * cos(a * flute)) ** 1.5
            v.append((r * cos(a), r * sin(a), p[1]))
    for i in range(n):
        j = (i + 1) % n
        for k in range(m - 1): f.append((i*m + k, j*m + k, j*m + k + 1, i*m + k + 1))
    if prof[0][0] > 1e-5: f.append(tuple(i*m for i in range(n))[::-1])
    if prof[-1][0] > 1e-5: f.append(tuple(i*m + m - 1 for i in range(n)))
    me = mesh(v, f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return put(me, g, mat, bevel=bevel, name=name)

rnd = random.Random(83)
def bolt(g, x, y, z=0, s=.075, mat='steel'):
    with at(T(x, y, z) @ R('Z', rnd.random() * 60)):
        lathe(g, mat, [(s*1.45, 0), (s*1.45, s*.18), (s*1.3, s*.26), (0, s*.26)], 20)
        lathe(g, mat, [(s, s*.2), (s, s*.8), (s*.86, s*.98), (0, s*.98)], 6, bevel=s*.08)
def screw(g, x, y, z=0, s=.05, mat='steel'):
    """slotted round head"""
    with at(T(x, y, z) @ R('Z', rnd.random() * 180)):
        lathe(g, mat, [(s, 0), (s, s*.25), (s*.8, s*.5), (s*.45, s*.62), (0, s*.66)], 18)
        with at(T(0, 0, s*.62)): plate(g, 'black', s*1.7, s*.26, .001, -s*.2, s*.07, 0, n=1)
def corners(fn, g, w, h, z, s, **k):
    for sx in (-1, 1):
        for sy in (-1, 1): fn(g, sx*w/2, sy*h/2, z, s, **k)

def tube(g, mat, pts, r, res=6, cyc=False, smooth=True, fill=True):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.resolution_u = 10; c.use_fill_caps = fill
    s = c.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(pts) - 1)
        for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    else:
        s.points.add(len(pts) - 1)
        for b, p in zip(s.points, pts): b.co = (*p, 1)
    s.use_cyclic_u = cyc; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear(); return put(me, g, mat)

# ---- engraved lettering: one round-ended stroke, like a pantograph cutter leaves
def A(cx, cy, rx, ry, a0, a1, n=10): return [(cx + rx*cos(rad(a0 + (a1-a0)*i/n)), cy + ry*sin(rad(a0 + (a1-a0)*i/n))) for i in range(n + 1)]
O_ = A(2, 4, 2, 2, 0, 180) + A(2, 2, 2, 2, 180, 360) + [(4, 4)]
GL = {
 'A': [[(0,0),(2,6),(4,0)],[(.7,2.1),(3.3,2.1)]], 'B': [[(0,0),(0,6),(2.3,6)]+A(2.3,4.6,1.4,1.4,90,-90)+[(0,3.2)],[(2.3,3.2)]+A(2.3,1.6,1.6,1.6,90,-90)+[(0,0)]],
 'C': [A(2,4,2,2,25,180)+A(2,2,2,2,180,335)], 'D': [[(0,0),(0,6),(1.7,6)]+A(1.7,3.7,2.3,2.3,90,0)+A(1.7,2.3,2.3,2.3,0,-90)+[(0,0)]],
 'E': [[(3.6,6),(0,6),(0,0),(3.6,0)],[(0,3.1),(3,3.1)]], 'F': [[(3.6,6),(0,6),(0,0)],[(0,3.1),(3,3.1)]], 'G': [A(2,4,2,2,25,180)+A(2,2,2,2,180,360)+[(4,2.8),(2.3,2.8)]],
 'H': [[(0,0),(0,6)],[(4,0),(4,6)],[(0,3.1),(4,3.1)]], 'I': [[(2,0),(2,6)]], 'J': [[(3.4,6),(3.4,1.7)]+A(1.7,1.7,1.7,1.7,0,-180)], 'K': [[(0,0),(0,6)],[(3.9,6),(0,2.4)],[(1.4,3.7),(4,0)]],
 'L': [[(0,6),(0,0),(3.5,0)]], 'M': [[(0,0),(0,6),(2.3,1.6),(4.6,6),(4.6,0)]], 'N': [[(0,0),(0,6),(4,0),(4,6)]], 'O': [O_], 'P': [[(0,0),(0,6),(2.3,6)]+A(2.3,4.3,1.7,1.7,90,-90)+[(0,2.6)]],
 'Q': [O_,[(2.4,1.6),(4.1,-.3)]], 'R': [[(0,0),(0,6),(2.3,6)]+A(2.3,4.4,1.6,1.6,90,-90)+[(0,2.8)],[(2.1,2.8),(4,0)]], 'S': [A(2,4.5,1.8,1.5,20,270,14)+A(2,1.5,1.9,1.5,90,-160,14)],
 'T': [[(0,6),(4,6)],[(2,6),(2,0)]], 'U': [[(0,6),(0,2)]+A(2,2,2,2,180,360)+[(4,6)]], 'V': [[(0,6),(2,0),(4,6)]], 'W': [[(0,6),(1.3,0),(2.6,5),(3.9,0),(5.2,6)]], 'X': [[(0,0),(4,6)],[(0,6),(4,0)]],
 'Y': [[(0,6),(2,3),(4,6)],[(2,3),(2,0)]], 'Z': [[(0,6),(4,6),(0,0),(4,0)]], '0': [A(1.8,4.2,1.8,1.8,0,180)+A(1.8,1.8,1.8,1.8,180,360)+[(3.6,4.2)]], '1': [[(1,4.9),(2.2,6),(2.2,0)]],
 '2': [A(1.9,4.2,1.8,1.8,170,-30)+[(0,0),(3.8,0)]], '3': [A(1.8,4.6,1.6,1.4,160,-90)+A(1.8,1.6,1.9,1.6,90,-160)], '4': [[(3,0),(3,6),(0,1.8),(4,1.8)]], '5': [[(3.5,6),(.5,6),(.2,3.3)]+A(1.8,1.95,1.9,1.95,130,-155)],
 '6': [[(3,6),(.5,3)]+A(1.9,1.9,1.9,1.9,150,510,20)], '7': [[(0,6),(3.8,6),(1.3,0)]], '8': [A(1.9,4.6,1.5,1.4,-90,270,18)+A(1.9,1.6,1.9,1.6,90,450,18)], '9': [[(.8,0),(3.3,3)]+A(1.9,4.1,1.9,1.9,-30,330,20)],
 '-': [[(.6,3),(3.2,3)]], '.': [[(1,0),(1,.05)]], '/': [[(0,-.5),(3.4,6.5)]], ' ': [], '&': [[(4,0),(.9,4.2)]+A(1.8,4.8,1.05,1.2,210,-30)+[(.4,2.4)]+A(1.6,1.4,1.6,1.4,140,330)+[(3.9,2.8)]], ':': [[(1,1),(1,1.05)],[(1,4),(1,4.05)]], '%': [[(0,0),(4,6)],A(.9,5,.9,1,0,360),A(3.1,1,.9,1,0,360)],
}
for c_, s_ in GL.items():            # every letter starts at its own left edge, so the gaps come out even
    if s_: x0 = min(x for q in s_ for x, _ in q); GL[c_] = [[(x - x0, y) for x, y in q] for q in s_]
KERN = {k: v for v, ks in ((-.75, 'AT TA AV VA AY YA LT LY LV'), (-.45, 'AW WA P. T. FA PA TO OT RT RY CT KT'), (-.25, 'OA AO OV VO OX XO')) for k in ks.split()}
SIZES = (.075, .1, .14)            # small print, labels, titles: nothing in between
def adv(c, nx=''): p = [x for s in GL[c] for x, _ in s]; return (max(p) if p else 1.5) + 1.7 + KERN.get(c + nx, 0)
def text(g, t, x, y, h=.12, z=.006, w=.17, mat='ink', align='c', gap=1.0):
    h = min(SIZES, key=lambda q: abs(q - h)); k = h / 6; W = sum(adv(c, t[i+1:i+2]) * gap for i, c in enumerate(t)) * k - 1.7 * k; x -= {'c': W/2, 'l': 0, 'r': W}[align]; r = w * h / 2; v, f = [], []
    for ci, c in enumerate(t):
        for s in GL[c]:
            p = [Vector((x + a*k, y + b*k - h/2)) for a, b in s]; p = [q for i, q in enumerate(p) if i == 0 or (q - p[i-1]).length > 1e-6]
            if len(p) < 2: p.append(p[0] + Vector((1e-4, 0)))
            n = len(p); base = len(v); L, Rr = [], []
            for i in range(n):
                d0 = (p[i] - p[i-1]).normalized() if i else (p[1] - p[0]).normalized(); d1 = (p[i+1] - p[i]).normalized() if i < n-1 else d0
                m = d0 + d1; m = m.normalized() if m.length > .3 else d1; nn = Vector((-m.y, m.x)); q = min(1.6, 1 / max(.4, nn.dot(Vector((-d0.y, d0.x))))) * r; L.append(p[i] + nn*q); Rr.append(p[i] - nn*q)
            for a, b in zip(L, Rr): v += [(a.x, a.y, z), (b.x, b.y, z)]
            f += [(base+2*i, base+2*i+1, base+2*i+3, base+2*i+2) for i in range(n-1)]
            for e, d in ((p[0], (p[0]-p[1]).normalized()), (p[-1], (p[-1]-p[-2]).normalized())):
                b0 = len(v); a0 = math.atan2(d.y, d.x) - pi/2; v += [(e.x + r*cos(a0 + pi*i/6), e.y + r*sin(a0 + pi*i/6), z) for i in range(7)]; f.append(tuple(range(b0, b0+7)))
        x += adv(c, t[ci+1:ci+2]) * gap * k
    me = bpy.data.meshes.new('txt'); me.from_pydata(v, [], f); bm = bmesh.new(); bm.from_mesh(me)
    for q in bm.faces:
        q.normal_update()
        if q.normal.z < 0: q.normal_flip()
    bm.to_mesh(me); bm.free(); return put(me, g, mat, name='txt')

# ---- materials. Each keeps its colour, roughness and metal sockets so they can be baked one at a time.
class N:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.base = (.3, .3, .3, 1); s.pos = s.n('ShaderNodeNewGeometry').outputs['Position']
    def n(s, kind, props=None, **inp):
        x = s.t.nodes.new(kind)
        for k, v in (props or {}).items(): setattr(x, k, v)
        for k, v in inp.items():
            i = x.inputs[int(k[1:])] if k[0] == '_' else x.inputs[k.replace('_', ' ')]
            if hasattr(v, 'links'): s.t.links.new(v, i)
            else: i.default_value = v
        return x
    def noise(s, scale, detail=4, rough=.55, stretch=None, off=0):
        p = s.pos
        if stretch or off: p = s.n('ShaderNodeMapping', Vector=p, Scale=stretch or (1,1,1), Location=(off, off, off)).outputs[0]
        return s.n('ShaderNodeTexNoise', Vector=p, Scale=scale, Detail=detail, Roughness=rough).outputs[0]
    def math(s, op, a, b=0, c=None):
        x = s.n('ShaderNodeMath', {'operation': op}, _0=a, _1=b)
        return x.outputs[0]
    def ramp(s, v, lo, hi, a=0., b=1.): return s.n('ShaderNodeMapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=v, From_Min=lo, From_Max=hi, To_Min=a, To_Max=b).outputs[0]
    def mix(s, f, a, b):
        x = s.n('ShaderNodeMix', {'data_type': 'RGBA'}); 
        for i, v in ((0, f), (6, a), (7, b)):
            if hasattr(v, 'links'): s.t.links.new(v, x.inputs[i])
            else: x.inputs[i].default_value = v
        return x.outputs[2]
    def mul(s, a, b):
        x = s.n('ShaderNodeMix', {'data_type': 'RGBA', 'blend_type': 'MULTIPLY'})
        x.inputs[0].default_value = 1
        for i, v in ((6, a), (7, b)):
            if hasattr(v, 'links'): s.t.links.new(v, x.inputs[i])
            else: x.inputs[i].default_value = v
        return x.outputs[2]
    def edge(s, r):
        b = s.n('ShaderNodeBevel', {'samples': 8}, Radius=r).outputs[0]; g = s.t.nodes[0].outputs['Normal']
        d = s.n('ShaderNodeVectorMath', {'operation': 'DOT_PRODUCT'}, _0=b, _1=g).outputs['Value']; return s.ramp(d, .998, .90)
    def ao(s, dist): return s.n('ShaderNodeAmbientOcclusion', {'samples': 8}, Distance=dist).outputs['AO']
    def bump(s, h, dist, strength=1, normal=None):
        x = s.n('ShaderNodeBump', Height=h, Distance=dist, Strength=strength)
        if normal: s.t.links.new(normal, x.inputs['Normal'])
        return x.outputs[0]
    def done(s, col, rough, metal=0., normal=None):
        def val(v):
            if hasattr(v, 'links'): return v
            if isinstance(v, tuple): x = s.n('ShaderNodeRGB'); x.outputs[0].default_value = v; return x.outputs[0]
            x = s.n('ShaderNodeValue'); x.outputs[0].default_value = v; return x.outputs[0]
        col, rough, metal = val(col), val(rough), val(metal); b = s.n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=rough, Metallic=metal)
        if normal: s.t.links.new(normal, b.inputs['Normal'])
        o = s.n('ShaderNodeOutputMaterial'); s.t.links.new(b.outputs[0], o.inputs[0]); em = s.n('ShaderNodeEmission'); df = s.n('ShaderNodeBsdfDiffuse', Color=col)
        s.m['ok'] = 1; for_bake[s.m.name] = dict(col=col, rough=rough, metal=metal, bsdf=b, out=o, em=em, df=df, tree=s.t, base=s.base); MATS[s.m.name] = s.m; return s.m
for_bake = {}
def hexc(h, k=1): c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]; return tuple(((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4))*k for x in c) + (1,)

def paint(name, col, under='6a5a48', wear=1., grime=1., rough=.42, r=.05, grain=1., seed=0):
    """thick enamel over primer over steel: worn at the edges, dirty in the corners, scratched by hands"""
    m = N(name); c = hexc(col); m.base = tuple(x * .85 for x in c[:3]) + (1,); big = m.noise(.8, 5, .6, off=seed); fine = m.noise(9, 6, .65, off=seed); tiny = m.noise(46, 3, off=seed)
    e = m.edge(r); chip = m.math('ADD', m.math('MULTIPLY', e, .62 * wear), m.math('MULTIPLY', m.noise(17, 5, .6, off=seed), .8)); patch = m.ramp(m.noise(3.1, 9, .62, off=seed + 9), .655, .675); chip = m.math('MAXIMUM', m.ramp(chip, .685, .72), m.math('MULTIPLY', patch, .75 * min(1, wear)))
    bare = m.ramp(m.math('ADD', m.math('MULTIPLY', e, .6 * wear), m.math('MULTIPLY', m.noise(17, 5, .6, off=seed), .75)), .765, .81)
    scr = m.ramp(m.noise(6, 2, .5, (.25, 14, 14), seed), .71, .74); scr2 = m.ramp(m.noise(5, 2, .5, (12, 12, .3), seed + 4), .72, .75); scr = m.math('MULTIPLY', m.math('MAXIMUM', scr, scr2), m.ramp(big, .5, .64))
    dirt = m.math('MULTIPLY', m.math('SUBTRACT', 1, m.ramp(m.ao(.55), .35, .95)), m.ramp(fine, .3, .7, .55, 1.)); stain = m.ramp(m.noise(1.3, 7, .68, (1, 1, .45), seed + 2), .5, .72)
    k = m.mix(m.ramp(big, .3, .7), tuple(x * .84 for x in c[:3]) + (1,), tuple(min(1, x * 1.1) for x in c[:3]) + (1,)); k = m.mix(m.math('MULTIPLY', stain, .26 * grime), k, hexc('3a3222')); k = m.mix(m.math('MULTIPLY', scr, .5), k, tuple(min(1, x * 1.7) for x in c[:3]) + (1,))
    k = m.mix(chip, k, hexc(under)); k = m.mix(bare, k, hexc('9c9a94')); k = m.mix(m.math('MULTIPLY', dirt, .75 * grime), k, hexc('17130d'))
    ro = m.math('ADD', m.ramp(m.noise(3, 6, .7, off=seed + 5), .3, .7, rough - .1, rough + .14), m.math('MULTIPLY', dirt, .3)); ro = m.math('ADD', ro, m.math('MULTIPLY', chip, .15))
    h = m.math('SUBTRACT', m.math('MULTIPLY', tiny, .22 * grain), m.math('MULTIPLY', chip, .7)); h = m.math('ADD', h, m.math('MULTIPLY', fine, .5 * grain)); b = m.n('ShaderNodeBevel', {'samples': 8}, Radius=.022).outputs[0]
    return m.done(k, ro, m.math('MULTIPLY', bare, m.math('SUBTRACT', 1, dirt)), m.bump(h, .011, .8, b))
def metal(name, col, rough=.35, dark='1c1712', brushed=False, grime=1., seed=0):
    m = N(name); c = hexc(col); m.base = tuple(x * .85 for x in c[:3]) + (1,); f = m.noise(7, 7, .7, off=seed); b = m.noise(30, 3, .5, (.4, 9, 9) if brushed else None, seed); e = m.edge(.03)
    dirt = m.math('MAXIMUM', m.math('SUBTRACT', 1, m.ramp(m.ao(.3), .3, .9)), m.ramp(f, .55, .72, 0, .6)); k = m.mix(m.math('MULTIPLY', dirt, .75 * grime), c, hexc(dark)); k = m.mix(m.math('MULTIPLY', e, .5), k, tuple(min(1, x * 1.5) for x in c[:3]) + (1,))
    return m.done(k, m.math('ADD', m.ramp(b, .3, .7, rough - .1, rough + .12), m.math('MULTIPLY', dirt, .3 * grime)), m.math('SUBTRACT', 1, m.math('MULTIPLY', dirt, .55 * grime)), m.bump(m.math('ADD', b, f), .004, .6, m.n('ShaderNodeBevel', {'samples': 8}, Radius=.012).outputs[0]))
def plain(name, col, rough=.6, grime=.7, edge=0, seed=0, spec=None, bump=.006, scale=14):
    """rubber, bakelite, paper, cloth"""
    m = N(name); c = hexc(col); m.base = tuple(x * .85 for x in c[:3]) + (1,); f = m.noise(scale, 7, .7, off=seed); b = m.noise(1.6, 5, .6, off=seed)
    dirt = m.math('SUBTRACT', 1, m.ramp(m.ao(.35), .35, .95)); k = m.mix(m.ramp(b, .3, .7), tuple(x * .92 for x in c[:3]) + (1,), c); k = m.mix(m.math('MULTIPLY', m.math('MAXIMUM', dirt, m.ramp(f, .62, .78, 0, .2)), grime * .8), k, hexc('16120d'))
    if edge: k = m.mix(m.math('MULTIPLY', m.math('MULTIPLY', m.edge(.05), edge), m.ramp(f, .35, .6)), k, tuple(min(1, x * 2.2 + .05) for x in c[:3]) + (1,))
    return m.done(k, m.ramp(f, .3, .7, rough - .1, rough + .12), 0., m.bump(f, bump, .7, m.n('ShaderNodeBevel', {'samples': 8}, Radius=.02).outputs[0]))
def glow(name, col, k):
    m = N(name); c = m.n('ShaderNodeEmission', Color=hexc(col), Strength=k); o = m.n('ShaderNodeOutputMaterial'); m.t.links.new(c.outputs[0], o.inputs[0]); MATS[name] = m.m; return m.m
