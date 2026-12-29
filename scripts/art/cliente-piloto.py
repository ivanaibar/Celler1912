"""Model and animate the Celler prototype in Blender before exporting the scene to GLB."""
import math

import bpy
from mathutils import Vector

FPS = 24
LAST_FRAME = 288
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = LAST_FRAME


def material(name, color, roughness=0.78):
    surface = bpy.data.materials.new(name)
    surface.diffuse_color = (*color, 1)
    surface.use_nodes = True
    shader = surface.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    return surface


cloth = material("Algodón verde", (0.057, 0.145, 0.115))
trousers = material("Pantalón gris", (0.06, 0.068, 0.086))
skin = material("Piel", (0.57, 0.33, 0.19))
hair = material("Pelo", (0.067, 0.032, 0.019))
shoes = material("Cuero", (0.039, 0.027, 0.021))
glass = material("Vaso", (0.39, 0.28, 0.16), 0.28)
drink = material("Vermut", (0.3, 0.065, 0.018), 0.36)


def sphere(name, scale, surface):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(surface)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def cylinder(name, radius, depth, surface):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radius, depth=depth)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(surface)
    for polygon in obj.data.polygons:
        polygon.use_smooth = abs(polygon.normal.z) < 0.5
    return obj


root = bpy.data.objects.new("Cliente Celler", None)
scene.collection.objects.link(root)
hips = sphere("Cadera", (.15, .108, .115), trousers)
torso = sphere("Jersey", (.186, .119, .263), cloth)
neck = sphere("Cuello", (.055, .052, .073), skin)
head = sphere("Cabeza", (.092, .081, .123), skin)
cap = sphere("Peinado", (.097, .082, .084), hair)
nose = sphere("Nariz", (.019, .025, .024), skin)
eyes = [sphere(f"Ojo {side}", (.011, .009, .008), hair) for side in (-1, 1)]
ears = [sphere(f"Oreja {side}", (.018, .020, .033), skin) for side in (-1, 1)]
cup = cylinder("Vaso", .037, .083, glass)
liquid = cylinder("Vermut", .034, .032, drink)
limbs = []
for side in (-1, 1):
    label = "izquierda" if side < 0 else "derecha"
    limbs.append((
        sphere(f"Muslo {label}", (.075, .075, .5), trousers),
        sphere(f"Pantorrilla {label}", (.057, .057, .5), trousers),
        sphere(f"Zapato {label}", (.061, .115, .052), shoes),
        sphere(f"Manga {label}", (.064, .064, .5), cloth),
        sphere(f"Antebrazo {label}", (.048, .048, .5), cloth),
        sphere(f"Mano {label}", (.034, .039, .05), skin),
    ))
for obj in list(scene.objects):
    if obj != root:
        obj.parent = root


def point(x, height, forward):
    return Vector((x, -forward, height))


def smooth(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def place(obj, position):
    obj.location = position


def limb(obj, start, end):
    axis = end - start
    obj.location = (start + end) / 2
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = axis.to_track_quat("Z", "Y")
    obj.scale.z = axis.length + .055


def pose(seconds):
    walk = 2.45
    forward = -1.13 + min(seconds / walk, 1) * 1.13
    seat = smooth((seconds - 2.75) / 1.05) * (1 - smooth((seconds - 6.85) / 1.18))
    sip = smooth((seconds - 4.65) / .64) * (1 - smooth((seconds - 5.55) / .72))
    standing = seconds >= 9
    if standing:
        sip = smooth((seconds - 9.35) / .64) * (1 - smooth((seconds - 10.45) / .72))
    stride = math.sin(seconds * math.tau / .99) * (1 - smooth((seconds - 2.02) / .43))
    hip_y = .88 - .157 * seat + .023 * abs(stride)
    lean = .085 * seat * (1 - sip)
    # Approach beside the stool and shift onto the seat only while lowering.
    root.location = point(.31 * (1 - seat), 0, forward - .04 * smooth((seconds - 7.7) / .55))
    place(hips, point(0, hip_y, 0))
    place(torso, point(0, hip_y + .247, lean * .43))
    place(neck, point(0, hip_y + .495, lean * .85))
    place(head, point(0, hip_y + .625, lean))
    place(cap, point(0, hip_y + .68, lean - .026))
    place(nose, point(0, hip_y + .613, lean + .073))
    for index, side in enumerate((-1, 1)):
        place(eyes[index], point(side * .035, hip_y + .639, lean + .071))
        place(ears[index], point(side * .088, hip_y + .615, lean - .006))
        thigh, calf, shoe, sleeve, forearm, hand = limbs[index]
        leg = stride * side
        hip = point(side * .078, hip_y - .027, 0)
        knee = point(side * .094, hip_y - .403 + .367 * seat + .042 * max(0, leg), .335 * seat + leg * .088)
        ankle = point(side * .095, .09 + .24 * seat + .095 * max(0, leg), .19 * seat + leg * .17)
        limb(thigh, hip, knee)
        limb(calf, knee, ankle)
        place(shoe, ankle + point(0, -.035, .049))

        shoulder = point(side * .158, hip_y + .398, lean * .6)
        elbow = point(side * .20, hip_y + .15 + .03 * seat, .095 * seat - .058 * leg)
        palm = point(side * .191, hip_y - .027, -.09 * leg).lerp(
            point(side * .155, hip_y + .286, .225), seat)
        if side > 0:
            if standing:
                palm = point(.155, hip_y + .185, .19)
            elbow = elbow.lerp(point(.197, hip_y + .366, .205), sip)
            palm = palm.lerp(point(.038, hip_y + .571, .107), sip)
            place(cup, palm + point(0, .041, .018))
            cup.rotation_euler.x = -.99 * sip
            place(liquid, cup.location + point(0, .032, .025 * sip))
            liquid.rotation_euler.x = cup.rotation_euler.x
        limb(sleeve, shoulder, elbow)
        limb(forearm, elbow, palm)
        place(hand, palm)


for frame in range(1, LAST_FRAME + 1):
    pose((frame - 1) / FPS)
    for obj in scene.objects:
        obj.keyframe_insert("location", frame=frame, group=obj.name)
        if obj.rotation_mode == "QUATERNION":
            obj.keyframe_insert("rotation_quaternion", frame=frame, group=obj.name)
            obj.keyframe_insert("scale", frame=frame, group=obj.name)
        elif obj in (cup, liquid):
            obj.keyframe_insert("rotation_euler", frame=frame, group=obj.name)
scene.frame_set(1)
