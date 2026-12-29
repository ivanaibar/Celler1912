import { Color3 } from "@babylonjs/core/Maths/math.color.js";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial.js";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder.js";
import "@babylonjs/core/Meshes/instancedMesh.js";
import type { Mesh } from "@babylonjs/core/Meshes/mesh.js";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode.js";
import type { Scene } from "@babylonjs/core/scene.js";
import type { CrowdCustomer } from "../visit/crowd";
import { createCustomerAssets } from "./customer-assets";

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

  const { tops, skins, hair, eyeWhite, trousers, shoe, sole } = createCustomerAssets(scene);
  const cylinder = (name: string, surface: StandardMaterial) =>
    prototype(CreateCylinder(name, { diameter: 1, height: 1, tessellation: 8 }, scene), surface);
  const glass = cylinder("patrón de vaso", material("vidrio claro", "#D5C6AB"));
  const drink = cylinder("patrón de bebida", material("vermú", "#802F25"));

  function part(source: Mesh, parent: TransformNode, position: Triple = [0, 0, 0], size: Triple = [1, 1, 1], name = source.name) {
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
    const top = tops[id % tops.length];
    const skin = skins[(id * 2 + Math.floor(id / 3)) % skins.length];
    const haircut = hair[(id + Math.floor(id / 5)) % hair.length];
    const pants = trousers[(id + Math.floor(id / 4)) % trousers.length];
    const torso = joint("torso", root, [0, 0, 0]);
    const head = joint("cabeza", torso, [0, 0.626, 0.012]);
    const heightScale = 0.94 + (id % 5) * 0.035;
    torso.scaling.set(top.width, heightScale, 1);

    part(top.body, torso);
    part(top.trim, torso);
    part(skin.neck, torso);
    part(skin.face, head);
    part(skin.lips, head);
    part(haircut.cap, head);
    part(eyeWhite, head);
    part(haircut.brows, head);

    const limbs = [-1, 1].map((side) => {
      const hip = joint("cadera", root, [side * 0.077, 0, 0]);
      const knee = joint("rodilla", hip, [0, -0.4, 0.005]);
      const foot = joint("tobillo", knee, [0, -0.374, 0]);
      part(pants.thigh, hip);
      part(pants.shin, knee);
      part(shoe, foot);
      part(sole, foot);

      const shoulder = joint("hombro", torso, [side * 0.168, 0.399, -0.003]);
      const elbow = joint("codo", shoulder, [side * 0.011, -0.225, 0]);
      const hand = joint("mano", elbow, [0, -0.217, 0]);
      part(top.upperArm, shoulder);
      part(top.lowerArm, elbow);
      part(skin.hand, hand).rotation.y = side < 0 ? Math.PI : 0;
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
      const seated = pose.phase === "seated" ? 1 : 0;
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
