"""Royal Brand Woodworking's cabinet door, for /work/royal-brand (src/door.tsx).

    Blender -b --factory-startup -P scripts/gold/door.py

Writes public/work/royal-brand/door.webp (its front, straight on) and door-edge.webp (the edge you
see as it swings open). The page turns the two with CSS. The wood is the real door's: door/frame.jpg
and door/panel.jpg are straightened out of Grant Pauli's photo of it (number 5 of the shoot).
Sizes are in inches and by eye. Blender 5.3, about 30 seconds on an M2."""
import bpy, bmesh, math, os
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../public/work/royal-brand')
W, H, T, F = 14.25, 19.25, .8, 2.25   # wide, high, thick, and the frame's width
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def wood(name, rough, bump, warm, sat, val):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; l = m.node_tree.links; b = N.get('Principled BSDF'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = 0
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{HERE}/door/{name}.jpg'); t.extension = 'EXTEND'; t.interpolation = 'Cubic'
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val; l.new(t.outputs[0], h.inputs['Color'])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = warm + (1,); l.new(h.outputs[0], x.inputs[6]); l.new(x.outputs[2], b.inputs['Base Color'])
    u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .02; l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
    return m
def slab(pts, y0, y1, m, uvf, bevel):
    me = bpy.data.meshes.new('slab'); B = bmesh.new(); f = [B.verts.new((x, y0, z)) for x, z in pts]; k = [B.verts.new((x, y1, z)) for x, z in pts]; c = len(pts)
    B.faces.new(f); B.faces.new(k[::-1])
    for i in range(c): j = (i + 1) % c; B.faces.new((f[j], f[i], k[i], k[j]))
    bmesh.ops.recalc_face_normals(B, faces=B.faces); uv = B.loops.layers.uv.new('UV')
    for fc in B.faces:
        for lp in fc.loops: lp[uv].uv = uvf(lp.vert.co)
    B.to_mesh(me); B.free(); me.materials.append(m); o = bpy.data.objects.new('slab', me); sc.collection.objects.link(o)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = .05; b.segments = 3; b.limit_method = 'ANGLE'
def along(v, g, t):   # inches on the door to a place in the photo
    for i in range(3):
        if v <= g[i + 1] or i == 2: return t[i] + (v - g[i]) / (g[i + 1] - g[i]) * (t[i + 1] - t[i])
on = lambda c: (along(c.x, [0, F, W - F, W], [.004, .163, .873, .996]), along(c.z, [0, F, H - F, H], [.004, .1105, .8705, .996]))
frame = wood('frame', .5, .3, (1, .89, .76), 1, 1.12); panel = wood('panel', .42, .35, (1, .90, .84), 1.12, 1)
for p in ([(0, 0), (F, F), (F, H - F), (0, H)], [(W, 0), (W - F, F), (W - F, H - F), (W, H)], [(0, H), (F, H - F), (W - F, H - F), (W, H)], [(0, 0), (F, F), (W - F, F), (W, 0)]): slab(p, -T, 0, frame, on, True)
# wood behind the corners, so the joints are closed: they're tight on the real door
i, q = .06, .5
for p in ([(i, i), (F, i), (F, H - i), (i, H - i)], [(W - F, i), (W - i, i), (W - i, H - i), (W - F, H - i)]): slab(p, -T + q, -.05, frame, on, False)
slab([(F - .2, F - .2), (W - F + .2, F - .2), (W - F + .2, H - F + .2), (F - .2, H - F + .2)], -T + .36, -T + .62, panel, lambda c: ((c.x - F) / (W - 2 * F), (c.z - F) / (H - 2 * F)), False)

def area(loc, to, size, power, col):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new('l', l); o.location = loc
    o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((-16, -20, 34), (W / 2, 0, H / 2), 7, 15000, (1, .94, .84)); area((34, -30, 10), (W / 2, 0, H / 2), 16, 3800, (.95, .97, 1)); area((34, 4, 24), (W, 0, H / 2), 9, 7000, (1, .93, .84))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .02, .02, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.cycles.samples = 64; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA'; r.image_settings.quality = 86
try:
    P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices(); [setattr(d, 'use', True) for d in P.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('on the CPU:', e)
for name, loc, rot, wide, px in (('door', (W / 2, -60, H / 2), (90, 0, 0), W, 1000), ('door-edge', (60, -T / 2, H / 2), (90, 0, 90), T, 56)):
    co.location = loc; co.rotation_euler = [math.radians(v) for v in rot]; cam.ortho_scale = H; r.resolution_x = px; r.resolution_y = 1351
    r.filepath = os.path.join(OUT, name + '.webp'); bpy.ops.render.render(write_still=True); print('WROTE', name, os.path.getsize(r.filepath) // 1024, 'KB')
