import { ImportMeshAsync } from "@babylonjs/core/Loading/sceneLoader";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { Scene } from "@babylonjs/core/scene";
import "@babylonjs/loaders/glTF/2.0/glTFLoader";
import "@babylonjs/loaders/glTF/glTFFileLoader";
import customerUrl from "../assets/characters/cliente-piloto.glb?url";

export async function playCustomerPilot(scene: Scene) {
  const seat = new TransformNode("Taburete del cliente de prueba", scene);
  seat.position.set(-3.32, 0, 1.31);

  const model = await ImportMeshAsync(customerUrl, scene);
  for (const mesh of model.meshes) {
    if (!mesh.parent) mesh.parent = seat;
  }

  const [sequence] = model.animationGroups;
  sequence.stop();
  return () => sequence.start(false);
}
