import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { Scene } from "@babylonjs/core/scene";
import { loadCustomerModel } from "./customer-model";

export async function playCustomerPilot(scene: Scene) {
  const seat = new TransformNode("Taburete del cliente de prueba", scene);
  seat.position.set(-3.32, 0, 1.31);

  const model = await loadCustomerModel(scene);
  model.addAllToScene();
  for (const node of model.rootNodes) {
    if (!node.parent) node.parent = seat;
  }

  const [sequence] = model.animationGroups;
  const fps = sequence.targetedAnimations[0].animation.framePerSecond;
  return () => sequence.start(false, 1, sequence.from, sequence.from + 8.95 * fps);
}
