import type { Engine } from "@babylonjs/core/Engines/engine";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Scene } from "@babylonjs/core/scene";
import { createCrowdLayout } from "./celler/crowd-layout";
import { createCrowdVisual } from "./celler/crowd-visual";
import { createCrowd } from "./visit/crowd";
import { createGeometry } from "./celler/geometry";
import { buildInterior } from "./celler/interior";
import { buildStreet } from "./celler/street";
import { createWalkCamera } from "./walk-camera";

export async function createScene(engine: Engine, populate = true) {
  const scene = new Scene(engine);
  const sky = Color3.FromHexString("#BCCBCF");
  scene.clearColor = new Color4(sky.r, sky.g, sky.b, 1);
  scene.collisionsEnabled = true;
  scene.skipPointerMovePicking = true;

  const camera = createWalkCamera(scene);
  scene.activeCamera = camera;

  const ambient = new HemisphericLight("cielo", Vector3.Up(), scene);
  ambient.intensity = 0.84;
  ambient.groundColor = Color3.FromHexString("#8A7868");
  const sun = new DirectionalLight("luz de calle", new Vector3(0.45, -1, 0.65), scene);
  sun.diffuse = Color3.FromHexString("#FFE7C7");
  sun.intensity = 0.62;

  const geometry = createGeometry(scene);
  buildStreet(scene, geometry);
  const { meshes: interiorMeshes, seats } = buildInterior(scene, geometry);
  ambient.excludedMeshes = interiorMeshes;
  sun.excludedMeshes = interiorMeshes;
  for (const mesh of scene.meshes) mesh.freezeWorldMatrix();

  if (!populate) return { scene, camera, updateCustomers: () => {} };

  const crowd = createCrowd(createCrowdLayout(scene.meshes, seats));
  const crowdVisual = await import("./celler/animated-crowd")
    .then(({ createAnimatedCrowd }) => createAnimatedCrowd(scene))
    .catch((error: unknown) => {
      console.warn("No se pudo cargar el cliente de Blender. Se mostrarán los clientes de reserva.", error);
      return createCrowdVisual(scene);
    });

  function updateCustomers(elapsedMilliseconds: number) {
    const step = Math.min(elapsedMilliseconds, 100);
    crowdVisual.update(crowd.update(step), step);
  }

  return { scene, camera, updateCustomers };
}
