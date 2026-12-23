"""Wear, colour and light painted into textures, then the shapes exported: blender -b -P bake.py -- [quality 0..1]"""
import sys, os, time; sys.path.insert(0, os.path.dirname(__file__)); from scene import *
import numpy as np, json
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
Qy = float(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else 1; OUT = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'desk'); os.makedirs(OUT, exist_ok=True); t0 = time.time()
def log(*a): print('##', round(time.time() - t0), *a, flush=True)
SIZE = {'centre': 4096, 'left': 4096, 'right': 4096, 'ledge': 4096, 'props': 2048, 'room': 2048, 'movers': 2048}; SIZE = {k: int(v * (1 if Qy >= 1 else .25)) for k, v in SIZE.items()}
dg = bpy.context.evaluated_depsgraph_get()
def join(objs, name, origin=None):
    """apply modifiers and frames, make one mesh"""
    bm = bmesh.new(); mats = []; 
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        ids = [];
        for m in o.data.materials:
            if m not in mats: mats.append(m)
            ids.append(mats.index(m))
        for p in me.polygons: p.material_index = ids[p.material_index] if ids else 0; p.use_smooth = True
        if o.get('smooth'): me.set_sharp_from_angle(angle=rad(o['smooth']))
        bm.from_mesh(me)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); [me.materials.append(m) for m in mats]
    if origin is not None: me.transform(origin.inverted())
    n = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(n)
    if origin is not None: n.matrix_world = origin
    return n
D = {}; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); STILL = ('centre', 'left', 'right', 'ledge', 'props', 'room')
for g in STILL: D[g] = join(GROUPS[g], g)
PR_ = sorted(g for g in GROUPS if g.startswith('p_'))
for i, g in enumerate(PR_): D[g] = join(GROUPS[g], g); D[g].location = ((i % 6)*5, -60 - (i//6)*5, 0)
rides = {g: join(GROUPS[g], g) for g in GROUPS if g.startswith('mi_')}
others = {g: join(GROUPS[g], g) for g in GROUPS if g.startswith('lens') or g in ('tube', 'glass', 'bulbs')}; inks = {}
for g, o in others.items():          # lenses turn round their own middle
    if g.startswith('lens'): c = sum((v.co for v in o.data.vertices), Vector())/len(o.data.vertices); o.data.transform(Matrix.Translation(-c)); o.location = c
inkobjs = [join([o], 'ink_') for o in GROUPS['ink']]
for g in GROUPS.values():
    for o in g: bpy.data.objects.remove(o)
bpy.context.view_layer.update(); log('joined', {k: len(o.data.polygons) for k, o in D.items() if k in STILL}, 'moving', len(MOV))

# faces nobody can see get no texture and are dropped at the end
def world_bvh(objs):
    v, f = [], []
    for o in objs: b = len(v); v += [o.matrix_world @ q.co for q in o.data.vertices]; f += [tuple(b + i for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(v, f)
allb = world_bvh([D[g] for g in STILL]); rn = random.Random(5); eyes = [Vector((rn.uniform(-4, 4), rn.uniform(-10.5, -5), rn.uniform(4, 8.4))) for _ in range(14)] + [Vector(EYE), Vector((3, -5, 7)), Vector((-3, -5, 6)), Vector((-2.5, -7.5, 7)), Vector((2.5, -7.5, 7))]
hidden = {}
for g, o in D.items():
    if g not in STILL: hidden[g] = set(); continue
    h = set(); mw = o.matrix_world; vs = o.data.vertices
    for p in o.data.polygons:
        n = mw.to_3x3() @ p.normal; c = mw @ p.center; pts = [c + n*.004] + [mw @ vs[i].co.lerp(p.center, .12) + n*.004 for i in list(p.vertices)[::max(1, len(p.vertices)//5)]]; ok = False
        for e in eyes:
            if n.dot(e - c) <= 0 and len(p.vertices) < 5: continue
            for q in pts:
                d = e - q
                if n.dot(d) > 0 and allb.ray_cast(q, d.normalized(), d.length)[0] is None: ok = True; break
            if ok: break
        if not ok: h.add(p.index)
    hidden[g] = h
log('hidden', {k: len(v) for k, v in hidden.items()})

ATLAS = {**{g: [g] for g in STILL}, 'movers': PR_}
def sel(objs):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]
for a, names in ATLAS.items():
    objs = [D[n] for n in names]; sel(objs)
    for n in names:
        me = D[n].data
        for u in list(me.uv_layers): me.uv_layers.remove(u)
        me.uv_layers.new(name='UVMap'); 
        for p in me.polygons: p.select = p.index not in hidden[n]
        for e in me.edges: e.select = False
        for v in me.vertices: v.select = False
        for p in me.polygons:
            if p.select:
                for i in p.vertices: me.vertices[i].select = True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.context.tool_settings.mesh_select_mode = (False, False, True)
    for n in names:
        bm = bmesh.from_edit_mesh(D[n].data); bm.faces.ensure_lookup_table(); [f.select_set(False) for f in bm.faces]; [f.select_set(True) for f in bm.faces if f.index not in hidden[n]]; bmesh.update_edit_mesh(D[n].data)
    bpy.ops.uv.smart_project(angle_limit=rad(58), island_margin=0, area_weight=0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=(9 if a == 'movers' else 2.5)/SIZE[a], margin_method='ADD', shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    big = max(max(l.uv) for n in names for l in D[n].data.uv_layers[0].data); assert big <= 1.001, ('packing failed', a, big)
    for n in names:
        uv = D[n].data.uv_layers[0].data
        for i in hidden[n]:
            for l in D[n].data.polygons[i].loop_indices: uv[l].uv = (-.5, -.5)
    log('uv', a)

# lettering takes its light from the surface under it
srf = {}
FLAT = ('centre', 'left', 'right', 'ledge', 'props')
for g in FLAT:
    o = D[g]; o.data.calc_loop_triangles(); tr = [t for t in o.data.loop_triangles if t.polygon_index not in hidden[g]]; srf[g] = (BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(t.vertices) for t in tr]), tr, o)
byg = {g: [] for g in FLAT}
for o in inkobjs:
    c = sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices); g = min(srf, key=lambda k: srf[k][0].find_nearest(c)[3]); b, tr, so = srf[g]; me = o.data; u = me.uv_layers.new(name='UVMap').data; su = so.data.uv_layers[0].data; nrm = me.polygons[0].normal
    for l in me.loops:
        co = me.vertices[l.vertex_index].co; hit = b.ray_cast(co + nrm*.02, -nrm, .3); i = hit[2]; q = hit[0]
        if i is None: q, _, i, _ = b.find_nearest(co)
        t = tr[i]; a_, b_, c_ = (so.data.vertices[k].co for k in t.vertices); uu = [su[k].uv.to_3d() for k in t.loops]; r_ = barycentric_transform(q, a_, b_, c_, *uu); u[l.index].uv = r_.to_2d()
    byg[g].append(o)
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
for g, os_ in byg.items():
    if os_: inks[g] = join(os_, 'ink_' + g)
for o in inkobjs: bpy.data.objects.remove(o)
log('ink')

sc.render.bake.margin = 6; sc.cycles.use_denoising = False; sc.render.bake.use_selected_to_active = False; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 4
for o in list(inks.values()) + list(others.values()) + list(rides.values()): o.hide_render = True
others['tube'].hide_render = False; tm = bpy.data.materials.new('tubeblack'); tm.diffuse_color = (0, 0, 0, 1); tm.use_nodes = True; tm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.01, .01, .01, 1); others['tube'].data.materials.append(tm)
for id, pr_, m in MOV:
    if pr_ in ('needle', 'h_hour', 'h_min', 'h_sec', 'key_launch', 'safedoor', 'safehandle', 'handset', 'guard', 'bat', 'lever'): continue
    n = bpy.data.objects.new('stand', D['p_' + pr_].data); bpy.context.collection.objects.link(n); n.matrix_world = m
used = lambda: {m.name for o in D.values() for m in o.data.materials}
def img(name, size, fl=False): i = bpy.data.images.new(name, size, size, float_buffer=fl, alpha=False); i.colorspace_settings.name = 'Non-Color'; return i
def bake(a, im, kind, spp, **k):
    for n, o in D.items(): o.select_set(False)
    for nm in used():
        t = for_bake[nm]['tree']; x = t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage'); x.name = 'BK'; x.image = im; t.nodes.active = x; x.select = True
    sc.cycles.samples = spp
    for i, n in enumerate(x for x in ATLAS[a] if not (kind == 'DIFFUSE' and D[x].hide_render)): sel([D[n]]); bpy.ops.object.bake(type=kind, use_clear=i == 0, **k)
def surface(which):
    for nm in used():
        b = for_bake[nm]; t = b['tree']; [t.links.remove(l) for l in list(b['df'].inputs[0].links)]; b['df'].inputs[0].default_value = b['base']; src = {'bsdf': b['bsdf'], 'df': b['df']}.get(which)
        if src is None:
            t.links.new(b[which], b['em'].inputs[0]); src = b['em']
        t.links.new(src.outputs[0], b['out'].inputs[0])
def px(im): a = np.empty(im.size[0]*im.size[1]*4, np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)
def save(arr, name, fmt='PNG', srgb=False):
    h, w_ = arr.shape[:2]; i = bpy.data.images.new(name, w_, h, alpha=False); i.colorspace_settings.name = 'Non-Color'; o = np.ones((h, w_, 4), np.float32); a = np.clip(arr[..., :3], 0, 1)
    o[..., :3] = np.where(a <= .0031308, a*12.92, 1.055*np.power(np.maximum(a, 1e-8), 1/2.4) - .055) if srgb else a
    i.pixels.foreach_set(o.ravel()); i.file_format = fmt; i.filepath_raw = os.path.join(OUT, name + ('.jpg' if fmt == 'JPEG' else '.png')); i.save(quality=94) if fmt == 'JPEG' else i.save(); bpy.data.images.remove(i)
def denoise(arr, tag_):
    """run a baked light map through the denoiser"""
    h, w_ = arr.shape[:2]; p = os.path.join(bpy.app.tempdir, tag_ + '.exr'); i = bpy.data.images.new('dn', w_, h, float_buffer=True, alpha=False); o = np.ones((h, w_, 4), np.float32); o[..., :3] = arr[..., :3]; i.pixels.foreach_set(o.ravel()); i.filepath_raw = p; i.file_format = 'OPEN_EXR'; i.save()
    ng = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); a = ng.nodes.new('CompositorNodeImage'); a.image = bpy.data.images.load(p); d = ng.nodes.new('CompositorNodeDenoise'); g = ng.nodes.new('NodeGroupOutput'); ng.links.new(a.outputs[0], d.inputs[0]); ng.links.new(d.outputs[0], g.inputs[0])
    s2 = bpy.data.scenes.new('dn'); s2.compositing_node_group = ng; s2.render.resolution_x, s2.render.resolution_y = w_, h; s2.render.image_settings.file_format = 'OPEN_EXR'; s2.view_settings.view_transform = 'Raw'; s2.render.filepath = p[:-4] + '_o.exr'; cd = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s2.collection.objects.link(cd); s2.camera = cd; s2.render.engine = 'BLENDER_WORKBENCH'
    bpy.ops.render.render(write_still=True, scene=s2.name); r_ = px(bpy.data.images.load(p[:-4] + '_o.exr')).copy(); bpy.data.scenes.remove(s2); return r_

only = os.environ.get('ONLY', 'pbr,light,env,glb').split(',')
if 'pbr' in only:
    for a, s in SIZE.items():
        if os.environ.get('PBR') and a != os.environ['PBR']: continue
        surface('col'); i = img('c', s, True); bake(a, i, 'EMIT', 12); save(px(i), a + '_col', 'JPEG', True)
        surface('rough'); r_ = img('r', s, True); bake(a, r_, 'EMIT', 8); surface('metal'); m_ = img('m', s, True); bake(a, m_, 'EMIT', 8); orm = np.zeros((s, s, 3), np.float32); half = lambda q: q if s < 4096 else (q[::2, ::2] + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2])/4; orm[..., 0] = 1; orm[..., 1] = px(r_)[..., 0]; orm[..., 2] = px(m_)[..., 0]; save(half(orm), a + '_orm', 'JPEG')
        surface('bsdf'); n_ = img('n', s, True); bake(a, n_, 'NORMAL', 12); save(half(px(n_)), a + '_nrm', 'JPEG'); [bpy.data.images.remove(q) for q in (i, r_, m_, n_)]; log('pbr', a)
if 'light' in only:
    surface('df'); w.node_tree.nodes['Background'].inputs[1].default_value = 0; scale = {}
    p_ = os.path.join(OUT, 'light.json'); part = os.environ.get('PART'); scale = json.load(open(p_)) if part else {}
    SIZE.pop('movers')
    for a, s in SIZE.items():
        if part and a not in part.split('+'): continue
        s = s // 2; res = {}
        two_only = os.environ.get('GLOW')
        for k in SETS:
            if two_only and k == 'lamp': continue
            if two_only and k == 'red':       # unchanged: take it back from the file
                q = bpy.data.images.load(os.path.join(OUT, a + '_lb.png')); q.colorspace_settings.name = 'Non-Color'; res[k] = np.repeat((px(q)[..., :1] ** 2) * scale[a][1], 3, -1); continue
            for kk, ls in SETS.items():
                for o in ls: o.hide_render = kk != k
            others['bulbs'].hide_render = k != 'lamp'; i = img('l', s, True); bake(a, i, 'DIFFUSE', int(110 * max(.1, Qy)), pass_filter={'DIRECT', 'INDIRECT'}); res[k] = denoise(px(i), a + k)[..., :3]; bpy.data.images.remove(i)
        two = np.stack([res['red'].mean(-1), res['crt'].mean(-1), 0*res['crt'][..., 0]], -1); sc_ = [scale[a][0] if two_only else float(np.percentile(res['lamp'][res['lamp'] > 0], 99.7)), float(np.percentile(two[..., 0], 99.7)) + 1e-6, float(np.percentile(two[..., 1], 99.7)) + 1e-6]
        if not two_only: save(np.sqrt(np.maximum(res['lamp'], 0) / sc_[0]), a + '_la')
        two[..., 0] /= sc_[1]; two[..., 1] /= sc_[2]; save(np.sqrt(np.maximum(two, 0)), a + '_lb'); scale[a] = sc_; log('light', a, sc_)
    import json; json.dump(scale, open(os.path.join(OUT, 'light.json'), 'w')); log('light.json')
if 'env' in only:
    surface('bsdf')
    for kk, ls in SETS.items():
        for o in ls: o.hide_render = kk != 'lamp'
    for loc, siz, col, k in (((-6, -16, 7), (3, 5), 'ffb060', 2.2), ((5, -17, 9), (6, 1), 'b8d8cc', 3.5), ((9, -14, 4), (1.5, 4), '88a89c', 1.2), ((0, -14, -2), (16, 3), '6a5a40', .5)):      # the unseen half of the room, only as reflections
        d = bpy.data.lights.new('card', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = siz; d.color = hexc(col)[:3]; d.energy = k * siz[0] * siz[1] * 4; o = bpy.data.objects.new('card', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(loc) - Vector((0, -2, 4))).to_track_quat('Z', 'Y').to_euler()
    others['bulbs'].hide_render = False; cam.location = (0, -4.6, 4.6); cam.rotation_euler = (pi/2, 0, 0); cam.data.type = 'PANO'; cam.data.panorama_type = 'EQUIRECTANGULAR'
    sc.cycles.samples = 128 if Qy >= 1 else 24; sc.cycles.use_denoising = True; r = sc.render; r.resolution_x, r.resolution_y = 1024, 512; r.image_settings.file_format = 'HDR'; r.filepath = os.path.join(OUT, 'env.hdr'); bpy.ops.render.render(write_still=True); log('env')
import lib
if 'glb' in only:
    json_ = __import__('json'); json_.dump({c: [[[round(x, 3), round(y, 3)] for x, y in q] for q in s_] for c, s_ in lib.GL.items()}, open(os.path.join(OUT, 'letters.json'), 'w'))
    empty = bpy.data.materials.new('flat')
    # how much of each light falls on every moving part, read from the baked surface next to it
    sc_ = json.load(open(os.path.join(OUT, 'light.json'))); maps = {}
    for g in FLAT: maps[g] = [px(bpy.data.images.load(os.path.join(OUT, g + q + '.png'))).copy() for q in ('_la', '_lb')]
    def probe(p, up, far=.75):
        best = [0, 0, 0, 0, 0]; got = []
        for g in FLAT:
            b, tr, so = srf[g]
            for co, nn, i, d in b.find_nearest_range(p, far):
                if nn.dot(up) < .6: continue
                t = tr[i]; su = so.data.uv_layers[0].data; q = sum((su[k].uv for k in t.loops), Vector((0, 0)))/3; h_, w_ = maps[g][0].shape[:2]; x, y = int(q.x*w_), int(q.y*h_)
                if not (0 <= x < w_ and 0 <= y < h_): continue
                a_ = maps[g][0][y, x, :3]**2*sc_[g][0]; b_ = maps[g][1][y, x]; got.append((d, [*a_, b_[0]**2*sc_[g][1], b_[1]**2*sc_[g][2]]))
        if not got: return best
        got = sorted((g[1] for g in got), key=lambda v: v[0]); k = got[int(len(got)*.7)]; return [round(float(v), 4) for v in k]
    col3 = lambda m: [round(float(x), 5) for row in m for x in row]
    movers = [{'id': i, 'proto': 'p_' + p, 'm': col3(m), 'light': probe(m @ Vector((1.42, 0, .2)) if p == 'safedoor' else m.translation, (m.to_3x3() @ Vector((0, 0, 1))).normalized(), 2.4 if p == 'safedoor' else .75)} for i, p, m in MOV]; spots = {i: {'m': col3(m), 'w': w_, 'h': h_, 'light': probe(m.translation, (m.to_3x3() @ Vector((0, 0, 1))).normalized())} for i, (m, w_, h_) in SPOT.items()}
    for g, o in D.items():
        bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in hidden[g]], context='FACES'); [setattr(f, 'material_index', 0) for f in bm.faces]; bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(empty)
        if g not in STILL: o.location = (0, 0, 0)
    for k, o in others.items():
        if k == 'bulbs': continue
        o.data.materials.clear(); o.data.materials.append(empty)
    for q in {m for o in [*inks.values(), *rides.values(), others['bulbs']] for m in o.data.materials}: n = bpy.data.materials.new('g_' + q.name); q['to'] = n.name
    for o in [*inks.values(), *rides.values(), others['bulbs']]:
        for i, m in enumerate(o.data.materials): o.data.materials[i] = bpy.data.materials[m['to']]
    at_ = {i: m for i, p, m in MOV}; at_['door2'] = at_['door']
    for g, o in rides.items(): o.data.transform(at_[g[3:]].inverted())          # lettering in the frame of the part it rides on
    keep = [*D.values(), *others.values(), *inks.values(), *rides.values()]; [setattr(o, 'hide_render', False) for o in keep]; sel(keep)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'desk.glb'), use_selection=True, export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_tangents=False, export_apply=False, export_yup=False)
    js = lambda v: [round(float(q), 4) for q in v]; json.dump({'movers': movers, 'spots': spots, 'lamp': js(LAMP), 'bars': [js(b.translation) for b in BARS], 'wall': [-3.0, 4.75, 9.0], 'beacon': js(BEACON @ Vector((0, 0, .5))), 'eye': js(EYE), 'aim': js(AIM), 'bays': {'centre': col3(P), 'left': col3(PL), 'right': col3(PR), 'ledge': col3(L), 'ledgeL': col3(LL), 'ledgeR': col3(LR)}}, open(os.path.join(OUT, 'places.json'), 'w')); log('glb')
