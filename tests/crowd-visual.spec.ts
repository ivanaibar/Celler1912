import { NullEngine } from "@babylonjs/core/Engines/nullEngine.js";
import { Scene } from "@babylonjs/core/scene.js";
import { expect, test } from "@playwright/test";
import { createCrowdVisual } from "../src/celler/crowd-visual";

test("los clientes tienen un cuerpo visible sin colisiones y salen con todos sus accesorios", () => {
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const crowd = createCrowdVisual(scene);
    const meshCount = scene.meshes.length;
    const visitor = { id: 1, x: 0.3, z: 1.8, yaw: Math.PI / 2 } as const;

    crowd.update([{ ...visitor, phase: "walking" }], 16);
    const root = scene.getTransformNodeByName("cliente-1")!;
    expect(root.getChildMeshes().some((mesh) => mesh.isVisible)).toBe(true);
    expect(root.getChildMeshes().every((mesh) => !mesh.checkCollisions)).toBe(true);

    // Check the assembled silhouette so baked facial detail stays at the scale of the model.
    const bounds = root.getHierarchyBoundingVectors(true, (mesh) => mesh.isEnabled());
    expect(bounds.max.y - bounds.min.y).toBeGreaterThan(1.55);
    expect(bounds.max.y - bounds.min.y).toBeLessThan(1.95);
    expect(bounds.max.z - bounds.min.z).toBeLessThan(0.65);

    crowd.update([{ ...visitor, phase: "seated" }], 100);
    expect(root.position.y).toBeCloseTo(0.71);
    expect(scene.getMeshByName("vaso-cliente-1")?.isEnabled()).toBe(true);

    crowd.update([], 16);
    expect(scene.getTransformNodeByName("cliente-1")).toBeNull();
    expect(scene.meshes).toHaveLength(meshCount);
  } finally {
    engine.dispose();
  }
});
