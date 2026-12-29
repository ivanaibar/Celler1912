import { Color3 } from "@babylonjs/core/Maths/math.color.js";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial.js";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder.js";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder.js";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder.js";
import "@babylonjs/core/Meshes/instancedMesh.js";
import type { Mesh } from "@babylonjs/core/Meshes/mesh.js";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode.js";
import type { Scene } from "@babylonjs/core/scene.js";
import type { CrowdCustomer } from "../visit/crowd";

type Triple = [number, number, number];

const hipHeight = 0.86;
const seatedHipHeight = 0.71;
const stepLength = 0.72;
const sipPeriod = 6.4;

export function createCrowdVisual(scene: Scene) {
  function material(name: string, color: string) {
    const surface = new StandardMaterial(name, scene);
    surface.diffuseColor = Color3.FromHexString(color);
    surface.specularColor.set(0.06, 0.055, 0.05);
    return surface;
  }

  function prototype(mesh: Mesh, surface: StandardMaterial) {
    mesh.material = surface;
    mesh.isVisible = false;
    mesh.isPickable = false;
    return mesh;
  }

  // Repeated body parts share geometry and material through Babylon instances.
  const sphere = (name: string, surface: StandardMaterial) =>
    prototype(CreateSphere(name, { diameter: 1, segments: 8 }, scene), surface);
  const cylinder = (name: string, surface: StandardMaterial) =>
    prototype(CreateCylinder(name, { diameter: 1, height: 1, tessellation: 8 }, scene), surface);

  const jackets = ["#605045", "#526E72", "#8F5145", "#737442", "#4C506D"].map((color) => {
    const cloth = material("ropa de cliente", color);
    return { body: sphere("patrón de torso", cloth), sleeve: cylinder("patrón de manga", cloth) };
  });
  const skins = ["#D8A583", "#AB7654", "#7F5341"].map((color) => sphere("patrón de piel", material("piel", color)));
  const hair = ["#3E322C", "#78523B", "#ACA098"].map((color) => sphere("patrón de pelo", material("pelo", color)));
  const trousers = ["#363A42", "#4D5049", "#5A4B44"].map((color) =>
    cylinder("patrón de pantalón", material("pantalón", color)));
  const leather = material("cuero oscuro", "#302B2A");
  const shoe = sphere("patrón de zapato", leather);
  const eye = sphere("patrón de ojo", material("ojos", "#302827"));
  const glass = cylinder("patrón de vaso", material("vidrio claro", "#D5C6AB"));
  const drink = cylinder("patrón de bebida", material("vermú", "#802F25"));
  const sole = prototype(CreateBox("patrón de suela", { size: 1 }, scene), leather);

  function part(source: Mesh, parent: TransformNode, position: Triple, size: Triple, name = source.name) {
    const mesh = source.createInstance(name);
    mesh.parent = parent;
    mesh.position.set(...position);
    mesh.scaling.set(...size);
    mesh.checkCollisions = false;
    mesh.isPickable = false;
    return mesh;
  }

  function joint(name: string, parent: TransformNode, position: Triple) {
    const node = new TransformNode(name, scene);
    node.parent = parent;
    node.position.set(...position);
    return node;
  }

  function buildCustomer(id: number) {
    const root = new TransformNode(`cliente-${id}`, scene);
    root.metadata = { phase: "walking" };
    const jacket = jackets[id % jackets.length];
    const skin = skins[(id * 2 + Math.floor(id / 3)) % skins.length];
    const haircut = hair[(id + Math.floor(id / 5)) % hair.length];
    const pants = trousers[(id + Math.floor(id / 4)) % trousers.length];
    const torso = joint("torso", root, [0, 0, 0]);
    const head = joint("cabeza", torso, [0, 0.65, 0.012]);
    const heightScale = 0.94 + (id % 5) * 0.035;
    torso.scaling.setAll(heightScale);

    part(jacket.body, torso, [0, 0.234, 0], [0.35, 0.53, 0.24]);
    part(jacket.sleeve, torso, [0, 0.027, 0], [0.28, 0.19, 0.21]);
    part(skin, torso, [0, 0.488, 0], [0.088, 0.13, 0.089]);
    part(skin, head, [0, 0, 0], [0.179, 0.228, 0.178]);
    part(haircut, head, [0, 0.055, -0.023], [0.186, id % 2 ? 0.151 : 0.127, 0.17]);
    part(skin, head, [0, -0.013, 0.087], [0.037, 0.045, 0.045]);

    const limbs = [-1, 1].map((side) => {
      part(eye, head, [side * 0.034, 0.014, 0.083], [0.014, 0.011, 0.01]);
      const hip = joint("cadera", root, [side * 0.077, 0, 0]);
      const knee = joint("rodilla", hip, [0, -0.4, 0.005]);
      const foot = joint("tobillo", knee, [0, -0.374, 0]);
      part(pants, hip, [0, -0.194, 0], [0.136, 0.416, 0.141]);
      part(pants, knee, [0, -0.175, 0], [0.112, 0.363, 0.12]);
      part(shoe, foot, [0, -0.029, 0.042], [0.119, 0.111, 0.221]);
      part(sole, foot, [0, -0.073, 0.046], [0.104, 0.018, 0.177]);

      const shoulder = joint("hombro", torso, [side * 0.177, 0.396, 0.004]);
      const elbow = joint("codo", shoulder, [side * 0.022, -0.225, 0]);
      const hand = joint("mano", elbow, [0, -0.225, 0]);
      part(jacket.sleeve, shoulder, [side * 0.014, -0.103, 0], [0.105, 0.242, 0.113]);
      part(jacket.sleeve, elbow, [0, -0.095, 0], [0.082, 0.214, 0.09]);
      part(skin, hand, [0, -0.009, 0], [0.069, 0.095, 0.064]);
      shoulder.rotation.z = side * 0.14;
      return { hip, knee, foot, shoulder, elbow, hand };
    });

    const cup = joint("bebida", limbs[1].hand, [0.015, -0.004, 0.043]);
    part(glass, cup, [0, 0, 0], [0.07, 0.093, 0.07], `vaso-cliente-${id}`);
    part(drink, cup, [0, 0.022, 0], [0.072, 0.046, 0.072]);
    part(glass, cup, [0, 0.047, 0], [0.076, 0.008, 0.076], "borde del vaso");

    return { root, torso, head, limbs, cup, seatBlend: 0, stride: 0, pace: 0 };
  }

  const people = new Map<number, ReturnType<typeof buildCustomer>>();
  let clock = 0;

  function update(poseList: Iterable<CrowdCustomer>, elapsedMilliseconds: number) {
    const elapsed = Math.min(0.1, Math.max(0, elapsedMilliseconds / 1000));
    clock += elapsed;
    const visible = new Set<number>();

    for (const pose of poseList) {
      visible.add(pose.id);
      let person = people.get(pose.id);
      if (!person) {
        person = buildCustomer(pose.id);
        person.root.position.set(pose.x, hipHeight, pose.z);
        people.set(pose.id, person);
      }

      const walking = pose.phase === "walking";
      const stopped = walking ? 0 : 1;
      const seated = pose.phase === "seated" || pose.phase === "sitting" ? 1 : 0;
      const { root, torso, head, limbs, cup } = person;

      person.seatBlend += (seated - person.seatBlend) * Math.min(1, elapsed * 18);
      const seatBlend = person.seatBlend;
      const traveled = Math.hypot(pose.x - root.position.x, pose.z - root.position.z);
      person.stride += walking ? Math.min(traveled, 0.15) / stepLength * Math.PI * 2 : 0;
      const pace = walking && traveled > 0.001 ? 1 : 0;
      person.pace += (pace - person.pace) * Math.min(1, elapsed * 14);
      const sway = Math.sin(person.stride);
      const bob = Math.abs(Math.cos(person.stride)) * 0.027 * person.pace;
      root.position.set(pose.x, hipHeight + (seatedHipHeight - hipHeight) * seatBlend + bob, pose.z);
      root.rotation.y = pose.yaw;
      root.metadata.phase = pose.phase;
      torso.rotation.z = sway * 0.028 * person.pace;
      torso.rotation.x = 0.07 * seatBlend;
      head.rotation.y = Math.sin(clock * 0.73 + pose.id) * 0.17 * stopped;
      cup.setEnabled(!walking);

      const sipTime = (clock + pose.id * 1.37) % sipPeriod;
      const sip = stopped * Math.sin(Math.PI * Math.min(sipTime, 1.1) / 1.1) ** 2;
      for (const [index, limb] of limbs.entries()) {
        const step = (index === 0 ? sway : -sway) * person.pace;
        const pouringHand = index === 1 ? stopped : 0;
        // Keep seated feet below the knees and clear of the counter front.
        limb.hip.rotation.x = step * 0.39 - seatBlend * 1.08;
        limb.knee.rotation.x = Math.max(0, -step * 0.57) + seatBlend * 1.51;
        limb.foot.rotation.x = -(limb.hip.rotation.x + limb.knee.rotation.x) * 0.8;
        limb.shoulder.rotation.x = -step * 0.37 - (0.25 + sip * 0.46) * pouringHand;
        limb.elbow.rotation.x = -0.16 - Math.max(0, step) * 0.23 - (0.89 + sip * 0.35) * pouringHand;
      }
      cup.rotation.x = -(torso.rotation.x + limbs[1].shoulder.rotation.x + limbs[1].elbow.rotation.x) - sip * 0.16;
    }

    for (const [id, person] of people) {
      if (!visible.has(id)) {
        person.root.dispose();
        people.delete(id);
      }
    }
  }

  return { update };
}
