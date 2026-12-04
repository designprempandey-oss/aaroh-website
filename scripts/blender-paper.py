import bpy, math, sys
out = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
try: sc.cycles.device = 'CPU'
except Exception: pass
sc.cycles.samples = 48; sc.cycles.use_denoising = True
W, H = 1.0, 1.3
sc.render.resolution_x, sc.render.resolution_y = 1200, 1560
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 2.0
# paper
bpy.ops.mesh.primitive_plane_add(size=1)
p = bpy.context.active_object; p.scale = (W, H, 1)
bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=200); bpy.ops.object.mode_set(mode='OBJECT')
import bmesh
bm = bmesh.new(); bm.from_mesh(p.data)
for v in bm.verts:
    y = v.co.y
    for f in (-H/6, H/6):            # two letter folds
        d = abs(y - f); v.co.z += 0.006 * math.exp(-(d/0.006)**2) * (1 if f < 0 else -1)
    v.co.z += 0.003*math.sin(v.co.x*7+1.3)*math.cos(v.co.y*5)  # gentle cockle
bm.to_mesh(p.data); bm.free()
bpy.ops.object.shade_smooth()
m = bpy.data.materials.new('paper'); m.use_nodes = True
nt = m.node_tree; N = nt.nodes; Lk = nt.links
bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
bsdf.inputs['Base Color'].default_value = (0.955, 0.93, 0.875, 1)
bsdf.inputs['Roughness'].default_value = 0.92
tc = N.new('ShaderNodeTexCoord')
fib = N.new('ShaderNodeTexNoise'); fib.inputs['Scale'].default_value = 420; fib.inputs['Detail'].default_value = 8
blot = N.new('ShaderNodeTexNoise'); blot.inputs['Scale'].default_value = 6; blot.inputs['Detail'].default_value = 4
Lk.new(tc.outputs['Object'], fib.inputs['Vector']); Lk.new(tc.outputs['Object'], blot.inputs['Vector'])
mix = N.new('ShaderNodeMath'); mix.operation = 'ADD'
Lk.new(fib.outputs['Fac'], mix.inputs[0]); Lk.new(blot.outputs['Fac'], mix.inputs[1])
bump = N.new('ShaderNodeBump'); bump.inputs["Strength"].default_value = 0.35; bump.inputs['Distance'].default_value = 0.002
Lk.new(fib.outputs['Fac'], bump.inputs['Height']); Lk.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.92, 0.89, 0.82, 1); ramp.color_ramp.elements[1].color = (0.975, 0.955, 0.905, 1)
Lk.new(blot.outputs['Fac'], ramp.inputs['Fac']); Lk.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
p.data.materials.append(m)
# light: soft raking key + fill
bpy.ops.object.light_add(type='SUN'); k = bpy.context.active_object
k.data.energy = 2.2; k.data.angle = math.radians(6); k.rotation_euler = (math.radians(8), math.radians(-72), 0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0.62
bpy.ops.object.camera_add(location=(0, 0, 3)); cam = bpy.context.active_object
cam.data.type = 'ORTHO'; cam.data.ortho_scale = H; sc.camera = cam
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('DONE', out)
