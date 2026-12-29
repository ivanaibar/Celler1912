import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { Scene } from "@babylonjs/core/scene";
import type { CrowdCustomer } from "../visit/crowd";
import { customerClips, loadCustomerModel } from "./customer-model";

export async function createAnimatedCrowd(scene: Scene) {
  const model = await loadCustomerModel(scene);
  const [template] = model.animationGroups;
  const locomotion = template?.targetedAnimations.find(({ target }) => target.name === "Cliente Celler");
  if (!template || !locomotion) {
    model.dispose();
    throw new Error("Falta la animación del cliente de Blender.");
  }

  // The crowd routes supply world movement. Only the local poses are played here.
  const frameRate = locomotion.animation.framePerSecond;
  const firstFrame = template.from;
  template.removeTargetedAnimation(locomotion.animation);
  scene.onDisposeObservable.addOnce(() => model.dispose());

  function createCustomer(id: number) {
    const root = new TransformNode(`cliente-${id}`, scene);
    const entries = model.instantiateModelsToScene(
      (name) => `${name}-cliente-${id}`, false, { doNotInstantiate: false },
    );
    for (const node of entries.rootNodes) node.parent = root;
    for (const mesh of root.getChildMeshes()) {
      mesh.isPickable = false;
      mesh.checkCollisions = false;
    }
    const [animation] = entries.animationGroups;
    return { root, entries, animation, phase: undefined as CrowdCustomer["phase"] | undefined };
  }

  const people = new Map<number, ReturnType<typeof createCustomer>>();
  return {
    update(poses: Iterable<CrowdCustomer>) {
      const current = new Set<number>();
      for (const pose of poses) {
        current.add(pose.id);
        let customer = people.get(pose.id);
        if (!customer) {
          customer = createCustomer(pose.id);
          people.set(pose.id, customer);
        }
        customer.root.position.set(pose.x, 0, pose.z);
        customer.root.rotation.y = pose.yaw;
        if (customer.phase === pose.phase) continue;

        customer.phase = pose.phase;
        const clip = customerClips[pose.phase];
        const repeats = pose.phase === "walking" || pose.phase === "seated" || pose.phase === "standing";
        customer.animation.stop();
        customer.animation.start(repeats, pose.phase === "walking" ? 1.65 : 1,
          firstFrame + clip.start * frameRate, firstFrame + clip.end * frameRate);
      }

      for (const [id, customer] of people) {
        if (current.has(id)) continue;
        customer.entries.dispose();
        customer.root.dispose();
        people.delete(id);
      }
    },
  };
}
