"""Quick still: blender -b -P preview.py -- main,left,right 24"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from scene import *
a = sys.argv[sys.argv.index('--')+1:]; shots = {'main': (EYE, AIM, 74), 'left': (EYE, tuple(PL @ Vector((0, 2.0, 0))), 66), 'right': (EYE, tuple(PR @ Vector((0, 2.0, 0))), 66), 'phone': (tuple(LL @ Vector((1.18, .3, 5.2))), tuple(LL @ Vector((1.0, 1.9, .3))), 48), 'close': (tuple(P @ Vector((2.6, -.6, 4.4))), tuple(P @ Vector((2.6, 1.25, .3))), 56), 'ledge': ((0, -9, 7.5), (0, -2.4, .6), 60)}
dg = bpy.context.evaluated_depsgraph_get(); pm = {}
for id, pr_, m in MOV:
    for o in GROUPS['p_' + pr_]:
        n = o.copy(); bpy.context.collection.objects.link(n); n.matrix_world = m @ o.matrix_world
for g, L_ in GROUPS.items():
    if g.startswith('p_'): [setattr(o, 'hide_render', True) for o in L_]
    if g.startswith('lens'):
        k = g[5:]; c, v = ('ff2a14', 4) if k == 'oxi' else ('ffc070', 2) if k in ('com', 'mon', 'BLCC', 'MLCC', 'pcom', 'bvl') else ('5a4a34', .05); glow('x' + g, c, v); [o.data.materials.append(MATS['x' + g]) for o in L_]
    if g == 'glass': [setattr(o, 'hide_render', True) for o in L_]
glow('scr', 'ff8a20', 1.6); [o.data.materials.append(MATS['scr']) for o in GROUPS['tube']]
for id, (m, w_, h_) in SPOT.items():
    with at(m): 
        if id[:3] in ('let', 'dig'): 
            with at(R('Y', 90)): lathe('spots', 'ivory', [(w_*.6, -h_/2), (w_*.6, h_/2)], 40)
for o in SETS['crt']: o.data.color = (1, .5, .1)
for o in SETS['red']: o.hide_render = True
sc.cycles.samples = int(a[1]); r = sc.render; r.resolution_x, r.resolution_y = 1120, 630; print('## polys', sum(len(o.data.polygons) for g in GROUPS.values() for o in g), 'movers', len(MOV))
for n in a[0].split(','): look(*shots[n]); r.filepath = f'{os.path.dirname(os.path.abspath(__file__))}/out/p_{n}.png'; bpy.ops.render.render(write_still=True)
