"""
Headless Blender 5.3 script generating two high-craft industrial PBR GLB assets:
  1. public/models/optical_dial.glb    — ceramic housing, 60-flute knurled titanium bezel,
                                         stepped anodised barrel, curved optical glass dome,
                                         recessed vermilion index pip, metallic backplate.
  2. public/models/monolith_stack.glb  — 5 precision chamfered layers (layer_0..layer_4)
                                         with bead-blasted anodised shells, machined wafer,
                                         smoked glass plate, corner fasteners, and vermilion edge.

Run:
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python scripts/build_blender_assets.py
"""
import math
import os
import bpy
import bmesh
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(ROOT, "public", "models")
ASSETS_DIR = os.path.join(ROOT, "assets", "blender")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(ASSETS_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_bsdf_input(bsdf, names, value):
    for name in names:
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = value
            return


def make_material(name, base_color, metallic=0.0, roughness=0.5, coat=0.0, coat_rough=0.1, transmission=0.0, ior=1.45, alpha=1.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    set_bsdf_input(bsdf, ["Base Color"], (*base_color, 1.0))
    set_bsdf_input(bsdf, ["Metallic"], metallic)
    set_bsdf_input(bsdf, ["Roughness"], roughness)
    set_bsdf_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
    set_bsdf_input(bsdf, ["Coat Roughness", "Clearcoat Roughness"], coat_rough)
    set_bsdf_input(bsdf, ["Transmission Weight", "Transmission"], transmission)
    set_bsdf_input(bsdf, ["IOR"], ior)
    set_bsdf_input(bsdf, ["Alpha"], alpha)
    if emission is not None and emission_strength > 0.0:
        set_bsdf_input(bsdf, ["Emission Color", "Emission"], (*emission, 1.0))
        set_bsdf_input(bsdf, ["Emission Strength"], emission_strength)
    return mat


def shade_smooth(obj):
    if obj.type != "MESH":
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()


def add_bevel_and_normals(obj, width=0.025, segments=4, angle_limit=math.radians(28)):
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = width
    bev.segments = segments
    bev.limit_method = "ANGLE"
    bev.angle_limit = angle_limit
    bev.harden_normals = False
    try:
        wn = obj.modifiers.new(name="WeightedNormal", type="WEIGHTED_NORMAL")
        wn.keep_sharp = False
    except (TypeError, AttributeError, RuntimeError) as exc:
        print(f"[blender] WeightedNormal modifier unavailable on {obj.name}: {exc}")
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    shade_smooth(obj)


def assign_mat(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def add_lathe_mesh(name, profile_rz, segments=96, axis="Y"):
    """Revolve an (r, z) polyline around axis='Y' (optical axis points +Y toward front)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for r, depth in profile_rz:
        ring = []
        for s in range(segments):
            theta = (2.0 * math.pi * s) / segments
            x = r * math.cos(theta)
            z = r * math.sin(theta)
            if axis == "Y":
                v = bm.verts.new((x, depth, z))
            else:
                v = bm.verts.new((x, z, depth))
            ring.append(v)
        rings.append(ring)
    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    shade_smooth(obj)
    return obj


def add_knurled_ring(name, r_inner, r_outer, y_start, y_end, flutes=60, flute_depth=0.022):
    """Build a precision machined ring with vertical knurled flutes around Y axis."""
    segs = flutes * 4
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    y_mid_0 = y_start + (y_end - y_start) * 0.12
    y_mid_1 = y_end - (y_end - y_start) * 0.12

    def outer_r(s, fluted=True):
        if not fluted:
            return r_outer - flute_depth * 0.55
        phase = s % 4
        if phase in (1, 2):
            return r_outer
        return r_outer - flute_depth

    stations = [
        (r_inner, y_start, False),
        (r_outer - flute_depth * 1.1, y_start, False),
        (None, y_mid_0, True),
        (None, y_mid_1, True),
        (r_outer - flute_depth * 1.1, y_end, False),
        (r_inner, y_end, False),
    ]
    rings = []
    for base_r, y_val, fluted in stations:
        ring = []
        for s in range(segs):
            theta = (2.0 * math.pi * s) / segs
            rad = outer_r(s, True) if fluted else base_r
            ring.append(bm.verts.new((rad * math.cos(theta), y_val, rad * math.sin(theta))))
        rings.append(ring)

    n = len(rings)
    for i in range(n):
        r0 = rings[i]
        r1 = rings[(i + 1) % n]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    shade_smooth(obj)
    return obj


def add_rounded_rect_prism(name, width, depth, height, corner_r=0.22, corner_segs=10, hole_r=0.0):
    """Build a crisp rounded-rectangle slab centered at origin."""
    bm = bmesh.new()
    hw = width * 0.5 - corner_r
    hd = depth * 0.5 - corner_r
    corners = [
        (hw, hd, 0.0, math.pi * 0.5),
        (-hw, hd, math.pi * 0.5, math.pi),
        (-hw, -hd, math.pi, math.pi * 1.5),
        (hw, -hd, math.pi * 1.5, math.pi * 2.0),
    ]
    outline = []
    for cx, cy, a0, a1 in corners:
        for i in range(corner_segs):
            t = a0 + (a1 - a0) * (i / corner_segs)
            outline.append((cx + corner_r * math.cos(t), cy + corner_r * math.sin(t)))

    if hole_r <= 0.0:
        bot = [bm.verts.new((x, y, -height * 0.5)) for x, y in outline]
        top = [bm.verts.new((x, y, height * 0.5)) for x, y in outline]
        n = len(outline)
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((bot[i], bot[ni], top[ni], top[i]))
        bm.faces.new(list(reversed(bot)))
        bm.faces.new(top)
    else:
        n = len(outline)
        inner_xy = [
            (hole_r * math.cos(2.0 * math.pi * i / n), hole_r * math.sin(2.0 * math.pi * i / n))
            for i in range(n)
        ]
        # Align inner ring start angle roughly with outer
        ob = [bm.verts.new((x, y, -height * 0.5)) for x, y in outline]
        ot = [bm.verts.new((x, y, height * 0.5)) for x, y in outline]
        ib = [bm.verts.new((x, y, -height * 0.5)) for x, y in inner_xy]
        it = [bm.verts.new((x, y, height * 0.5)) for x, y in inner_xy]
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((ob[i], ob[ni], ot[ni], ot[i]))
            bm.faces.new((it[i], it[ni], ib[ni], ib[i]))
            bm.faces.new((ot[i], ot[ni], it[ni], it[i]))
            bm.faces.new((ib[i], ib[ni], ob[ni], ob[i]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def join_objects(objs, final_name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = final_name
    joined.data.name = final_name
    return joined


def configure_studio_render(bg_rgb, cam_loc, cam_target, res=(960, 720), samples=32):
    scene = bpy.context.scene
    valid_engines = None
    try:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    except TypeError as exc:
        try:
            scene.render.engine = "BLENDER_EEVEE"
        except TypeError:
            scene.render.engine = "CYCLES"
            valid_engines = str(exc)

    scene.render.resolution_x = res[0]
    scene.render.resolution_y = res[1]
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    if hasattr(scene, "eevee"):
        try:
            scene.eevee.taa_render_samples = samples
        except (TypeError, AttributeError) as exc:
            print(f"[blender] Skipping eevee.taa_render_samples: {exc}")

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (*bg_rgb, 1.0)
    bg.inputs["Strength"].default_value = 0.75

    # Studio 3-point soft area lights
    lights = [
        ("Key", (4.2, 4.5, 4.8), 180.0, 4.5, (1.0, 0.98, 0.95)),
        ("Fill", (-4.8, 2.2, 1.8), 85.0, 5.5, (0.94, 0.96, 1.0)),
        ("Rim", (-1.8, -4.6, 3.4), 140.0, 3.2, (1.0, 1.0, 1.0)),
    ]
    for lname, loc, energy, size, col in lights:
        ldata = bpy.data.lights.new(name=lname, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = col
        lobj = bpy.data.objects.new(name=lname, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = loc
        direction = Vector(cam_target) - Vector(loc)
        lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    cdata = bpy.data.cameras.new(name="Cam")
    cdata.lens = 68.0
    cobj = bpy.data.objects.new(name="Cam", object_data=cdata)
    bpy.context.collection.objects.link(cobj)
    cobj.location = cam_loc
    direction = Vector(cam_target) - Vector(cam_loc)
    cobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cobj

    if valid_engines:
        print("[blender] Engine fallback note:", valid_engines)


def export_glb(filepath, exclude_types=("CAMERA", "LIGHT")):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        if obj.type not in exclude_types:
            obj.select_set(True)

    kwargs = {
        "filepath": filepath,
        "export_format": "GLB",
        "use_selection": True,
        "export_apply": True,
        "export_yup": True,
        "export_texcoords": True,
        "export_normals": True,
        "export_materials": "EXPORT",
    }
    try:
        bpy.ops.export_scene.gltf(**kwargs, export_draco_mesh_compression_enable=False)
    except TypeError:
        bpy.ops.export_scene.gltf(**kwargs)
    size_kb = os.path.getsize(filepath) / 1024.0
    print(f"[blender] Exported {filepath} ({size_kb:.1f} KB)")


def build_optical_dial():
    clear_scene()

    mat_ceramic = make_material("Ceramic", (0.91, 0.90, 0.87), metallic=0.0, roughness=0.46, coat=0.18, coat_rough=0.22)
    mat_titanium = make_material("BrushedTitanium", (0.58, 0.59, 0.62), metallic=0.96, roughness=0.22)
    mat_anodised = make_material("DarkAnodised", (0.07, 0.075, 0.085), metallic=0.88, roughness=0.26)
    mat_glass = make_material("OpticalGlass", (0.86, 0.90, 0.94), metallic=0.0, roughness=0.02, coat=0.7, coat_rough=0.02, transmission=0.95, ior=1.52, alpha=0.22)
    mat_inner_lens = make_material("DarkOptic", (0.03, 0.035, 0.045), metallic=0.25, roughness=0.08, coat=0.9, coat_rough=0.04)
    mat_vermilion = make_material("SignalVermilion", (0.88, 0.31, 0.15), metallic=0.15, roughness=0.32, emission=(0.88, 0.31, 0.15), emission_strength=0.45)

    # 1. Outer matte ceramic housing (smooth revolved profile)
    ceramic_profile = [
        (0.76, -0.44),
        (1.00, -0.44),
        (1.08, -0.40),
        (1.12, -0.32),
        (1.12, 0.12),
        (1.09, 0.19),
        (1.02, 0.22),
        (0.84, 0.22),
        (0.78, 0.17),
        (0.76, -0.44),
    ]
    ceramic = add_lathe_mesh("ceramic_body", ceramic_profile, segments=96, axis="Y")
    assign_mat(ceramic, mat_ceramic)

    # 2. Rear brushed-titanium backplate
    back_profile = [
        (0.01, -0.50),
        (0.82, -0.50),
        (0.86, -0.46),
        (0.86, -0.36),
        (0.72, -0.36),
        (0.72, -0.42),
        (0.01, -0.42),
        (0.01, -0.50),
    ]
    backplate = add_lathe_mesh("backplate", back_profile, segments=72, axis="Y")
    assign_mat(backplate, mat_titanium)

    # 3. Precision 60-flute knurled titanium rotary bezel
    bezel = add_knurled_ring("titanium_bezel", r_inner=0.73, r_outer=0.92, y_start=0.14, y_end=0.52, flutes=60, flute_depth=0.022)
    assign_mat(bezel, mat_titanium)

    # 4. Stepped dark-anodised inner lens barrel
    barrel_profile = [
        (0.46, 0.08),
        (0.75, 0.08),
        (0.75, 0.56),
        (0.68, 0.59),
        (0.58, 0.59),
        (0.55, 0.48),
        (0.49, 0.42),
        (0.46, 0.08),
    ]
    barrel = add_lathe_mesh("lens_barrel", barrel_profile, segments=96, axis="Y")
    assign_mat(barrel, mat_anodised)

    # 5. Curved dark optical sensor backing + front glass dome
    inner_optic_profile = [
        (0.005, 0.24),
        (0.49, 0.24),
        (0.49, 0.34),
        (0.32, 0.38),
        (0.14, 0.40),
        (0.005, 0.40),
        (0.005, 0.24),
    ]
    inner_optic = add_lathe_mesh("inner_optic", inner_optic_profile, segments=72, axis="Y")
    assign_mat(inner_optic, mat_inner_lens)

    dome_profile = []
    for i in range(18):
        t = i / 17.0
        angle = t * (math.pi * 0.49)
        r = max(0.004, 0.56 * math.sin(angle))
        y = 0.47 + 0.19 * math.cos(angle)
        dome_profile.append((r, y))
    for i in range(17, -1, -1):
        t = i / 17.0
        angle = t * (math.pi * 0.49)
        r = max(0.004, 0.52 * math.sin(angle))
        y = 0.46 + 0.15 * math.cos(angle)
        dome_profile.append((r, y))
    glass = add_lathe_mesh("optical_glass", dome_profile, segments=72, axis="Y")
    assign_mat(glass, mat_glass)

    # 6. Signal-vermilion tactile index marker seated cleanly on top of ceramic body
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.042, depth=0.05, location=(0.0, 0.05, 1.115))
    pip = bpy.context.active_object
    pip.name = "accent_index"
    pip.data.name = "accent_index"
    shade_smooth(pip)
    assign_mat(pip, mat_vermilion)

    # Export clean GLB with named layers (rotate slightly in R3F, keep native axis clean)
    glb_path = os.path.join(MODELS_DIR, "optical_dial.glb")
    export_glb(glb_path)

    # Studio preview render
    configure_studio_render(bg_rgb=(0.93, 0.93, 0.91), cam_loc=(2.7, 3.0, 1.35), cam_target=(0.0, 0.02, 0.0), res=(960, 720), samples=32)
    bpy.context.scene.render.filepath = os.path.join(ASSETS_DIR, "preview_dial.png")
    bpy.ops.render.render(write_still=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ASSETS_DIR, "optical_dial.blend"))


def build_monolith_stack():
    clear_scene()

    mat_dark_shell = make_material("DarkAnodisedShell", (0.09, 0.095, 0.108), metallic=0.88, roughness=0.28)
    mat_wafer = make_material("MachinedWafer", (0.14, 0.15, 0.17), metallic=0.72, roughness=0.38)
    mat_steel = make_material("BrushedSteel", (0.72, 0.74, 0.78), metallic=0.96, roughness=0.20)
    mat_glass = make_material("SmokedGlass", (0.12, 0.14, 0.16), metallic=0.05, roughness=0.04, coat=0.6, transmission=0.85, ior=1.50, alpha=0.45)
    mat_vermilion = make_material("VermilionChannel", (0.88, 0.31, 0.15), metallic=0.25, roughness=0.28, emission=(0.88, 0.31, 0.15), emission_strength=0.9)

    # Layer 0: Bottom dark anodised base chassis
    l0 = add_rounded_rect_prism("layer_0", width=2.2, depth=2.2, height=0.24, corner_r=0.28, corner_segs=10)
    add_bevel_and_normals(l0, width=0.045, segments=4)
    assign_mat(l0, mat_dark_shell)
    l0.location.z = -0.34

    # Layer 1: Machined hollow frame chassis with 4 corner screws
    l1_body = add_rounded_rect_prism("layer_1_body", width=2.08, depth=2.08, height=0.16, corner_r=0.24, corner_segs=10, hole_r=0.62)
    add_bevel_and_normals(l1_body, width=0.025, segments=4)
    assign_mat(l1_body, mat_wafer)
    parts_l1 = [l1_body]
    for sx in (-0.82, 0.82):
        for sy in (-0.82, 0.82):
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.065, depth=0.19, location=(sx, sy, 0.0))
            bolt = bpy.context.active_object
            shade_smooth(bolt)
            assign_mat(bolt, mat_steel)
            parts_l1.append(bolt)
    l1 = join_objects(parts_l1, "layer_1")
    l1.location.z = -0.14

    # Layer 2: Smoked optical glass interlayer
    l2 = add_rounded_rect_prism("layer_2", width=1.96, depth=1.96, height=0.07, corner_r=0.20, corner_segs=10)
    add_bevel_and_normals(l2, width=0.015, segments=3)
    assign_mat(l2, mat_glass)
    l2.location.z = 0.0

    # Layer 3: Internal logic plate with subtle machined ribs
    l3_plate = add_rounded_rect_prism("layer_3_plate", width=1.92, depth=1.92, height=0.09, corner_r=0.19, corner_segs=10)
    add_bevel_and_normals(l3_plate, width=0.018, segments=3)
    assign_mat(l3_plate, mat_wafer)
    parts_l3 = [l3_plate]
    for rx in (-0.42, 0.0, 0.42):
        rib = add_rounded_rect_prism(f"rib_{rx}", width=0.14, depth=1.28, height=0.055, corner_r=0.03, corner_segs=4)
        rib.location = (rx, 0.0, 0.06)
        assign_mat(rib, mat_steel)
        parts_l3.append(rib)
    l3 = join_objects(parts_l3, "layer_3")
    l3.location.z = 0.14

    # Layer 4: Upper chamfered anodised cap + crisp vermilion precision edge channel
    l4_cap = add_rounded_rect_prism("layer_4_cap", width=2.2, depth=2.2, height=0.22, corner_r=0.28, corner_segs=10)
    add_bevel_and_normals(l4_cap, width=0.05, segments=5)
    assign_mat(l4_cap, mat_dark_shell)
    strip = add_rounded_rect_prism("layer_4_strip", width=1.62, depth=0.055, height=0.028, corner_r=0.012, corner_segs=4)
    strip.location = (0.0, -1.09, 0.0)
    assign_mat(strip, mat_vermilion)
    l4 = join_objects([l4_cap, strip], "layer_4")
    l4.location.z = 0.34

    # Export clean GLB at neutral stacked spacing (R3F separates layers smoothly per tab!)
    glb_path = os.path.join(MODELS_DIR, "monolith_stack.glb")
    export_glb(glb_path)

    # Preview slightly exploded so we can inspect internal machined quality
    l0.location.z = -0.82
    l1.location.z = -0.36
    l2.location.z = 0.04
    l3.location.z = 0.44
    l4.location.z = 0.92
    configure_studio_render(bg_rgb=(0.047, 0.047, 0.055), cam_loc=(3.9, -4.1, 2.75), cam_target=(0.0, 0.0, 0.05), res=(960, 640), samples=32)
    bpy.context.scene.render.filepath = os.path.join(ASSETS_DIR, "preview_monolith.png")
    bpy.ops.render.render(write_still=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ASSETS_DIR, "monolith_stack.blend"))


def add_gimbal_ring(name, r_inner, r_outer, thickness, segments=96, bevel_w=0.018):
    """Build a crisp chamfered rectangular-section gimbal ring centered in XY plane."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ht = thickness * 0.5
    profile = [
        (r_inner + bevel_w, -ht),
        (r_outer - bevel_w, -ht),
        (r_outer, -ht + bevel_w),
        (r_outer, ht - bevel_w),
        (r_outer - bevel_w, ht),
        (r_inner + bevel_w, ht),
        (r_inner, ht - bevel_w),
        (r_inner, -ht + bevel_w),
    ]
    rings = []
    for s in range(segments):
        theta = (2.0 * math.pi * s) / segments
        ca, sa = math.cos(theta), math.sin(theta)
        ring = [bm.verts.new((r * ca, r * sa, z)) for r, z in profile]
        rings.append(ring)

    pn = len(profile)
    for s in range(segments):
        sn = (s + 1) % segments
        for p in range(pn):
            pnxt = (p + 1) % pn
            bm.faces.new((rings[s][p], rings[sn][p], rings[sn][pnxt], rings[s][pnxt]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    shade_smooth(obj)
    return obj


def build_gyro_core():
    clear_scene()

    mat_titanium = make_material("GyroTitanium", (0.72, 0.74, 0.78), metallic=0.95, roughness=0.22)
    mat_anodised = make_material("GyroAnodised", (0.09, 0.095, 0.108), metallic=0.88, roughness=0.28)
    mat_dark_core = make_material("GyroCoreMirror", (0.05, 0.055, 0.068), metallic=0.92, roughness=0.10, coat=0.9, coat_rough=0.04)
    mat_vermilion = make_material("GyroVermilion", (0.88, 0.31, 0.15), metallic=0.25, roughness=0.26, emission=(0.88, 0.31, 0.15), emission_strength=0.85)

    # Outer anodised gimbal ring + opposite axial pins along X
    r_out = add_gimbal_ring("ring_outer_body", 1.24, 1.44, 0.16, segments=96, bevel_w=0.024)
    assign_mat(r_out, mat_anodised)
    outer_parts = [r_out]
    for sx in (-1.18, 1.18):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.045, depth=0.14, location=(sx, 0.0, 0.0), rotation=(0.0, math.pi * 0.5, 0.0))
        pin = bpy.context.active_object
        shade_smooth(pin)
        assign_mat(pin, mat_titanium)
        outer_parts.append(pin)
    outer_ring = join_objects(outer_parts, "ring_outer")

    # Middle brushed-titanium gimbal ring (rotated 90 deg around X initially)
    r_mid = add_gimbal_ring("ring_mid_body", 0.94, 1.13, 0.14, segments=96, bevel_w=0.020)
    assign_mat(r_mid, mat_titanium)
    mid_parts = [r_mid]
    for sy in (-0.89, 0.89):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.040, depth=0.12, location=(0.0, sy, 0.0), rotation=(math.pi * 0.5, 0.0, 0.0))
        pin = bpy.context.active_object
        shade_smooth(pin)
        assign_mat(pin, mat_anodised)
        mid_parts.append(pin)
    mid_ring = join_objects(mid_parts, "ring_mid")
    mid_ring.rotation_euler = (math.pi * 0.36, 0.0, 0.0)

    # Inner anodised gimbal ring
    inner_ring = add_gimbal_ring("ring_inner", 0.66, 0.83, 0.11, segments=96, bevel_w=0.016)
    assign_mat(inner_ring, mat_anodised)
    inner_ring.rotation_euler = (0.0, math.pi * 0.28, 0.0)

    # Signal-vermilion precision orbital ring
    accent_ring = add_gimbal_ring("accent_ring", 0.52, 0.56, 0.036, segments=96, bevel_w=0.008)
    assign_mat(accent_ring, mat_vermilion)
    accent_ring.rotation_euler = (math.pi * 0.22, math.pi * 0.18, 0.0)

    # Smooth central dark-mirror core sphere
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.38, location=(0.0, 0.0, 0.0))
    core = bpy.context.active_object
    core.name = "core_sphere"
    core.data.name = "core_sphere"
    shade_smooth(core)
    assign_mat(core, mat_dark_core)

    glb_path = os.path.join(MODELS_DIR, "gyro_core.glb")
    export_glb(glb_path)

    configure_studio_render(bg_rgb=(0.047, 0.047, 0.055), cam_loc=(3.4, -3.4, 2.2), cam_target=(0.0, 0.0, 0.0), res=(960, 720), samples=32)
    bpy.context.scene.render.filepath = os.path.join(ASSETS_DIR, "preview_gyro.png")
    bpy.ops.render.render(write_still=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ASSETS_DIR, "gyro_core.blend"))


if __name__ == "__main__":
    build_optical_dial()
    build_monolith_stack()
    build_gyro_core()
    print("[blender] Done building optical_dial.glb, monolith_stack.glb, and gyro_core.glb")
