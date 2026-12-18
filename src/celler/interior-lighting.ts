import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import type { Geometry } from "./geometry";

const pendants = [[-3.25, 2.53], [-5.95, 4.77], [0.59, 5.1], [0.27, 8], [0.5, 11.37], [0.26, 13.65], [-3.1, 13.95]];

export function buildInteriorLighting(scene: Scene, { material, cylinder }: Geometry, meshStart: number) {
  const canopy = material("metal gris de las pantallas", "#4D504D");
  const lip = material("borde de pantalla", "#404441");
  const bulb = material("difusor cálido de lámpara", "#F8E8CA");
  bulb.emissiveColor.set(0.74, 0.57, 0.37);
  const downlight = material("foco blanco de techo", "#FDFAEB");
  downlight.emissiveColor.set(0.82, 0.79, 0.69);

  for (const [x, z] of pendants) {
    cylinder("rosetón de lámpara", 0.11, 0.04, [x, 3.34, z], canopy);
    cylinder("cable de lámpara", 0.019, 0.57, [x, 3.04, z], lip);
    cylinder("pantalla metálica acampanada", 0.37, 0.205, [x, 2.65, z], canopy, 0.218);
    cylinder("reborde de pantalla", 0.394, 0.035, [x, 2.545, z], lip);
    cylinder("difusor bajo pantalla", 0.271, 0.013, [x, 2.521, z], bulb);
  }
  for (const [x, z] of [[-4.9, 0.9], [-1.4, 1.65], [1.32, 3.21], [1.24, 6.7], [1.2, 9.5], [1.45, 12.52]]) {
    cylinder("aro del foco empotrado", 0.17, 0.021, [x, 3.353, z], canopy);
    cylinder("foco blanco empotrado", 0.135, 0.012, [x, 3.337, z], downlight);
  }

  const meshes = scene.meshes.slice(meshStart);
  const ambient = new HemisphericLight("luz ambiente interior", Vector3.Up(), scene);
  ambient.diffuse = Color3.FromHexString("#F6EEE3");
  ambient.groundColor = Color3.FromHexString("#635850");
  ambient.intensity = 0.69;
  ambient.includedOnlyMeshes = meshes;

  const windowLight = new DirectionalLight("luz de los ventanales de Sant Roc", new Vector3(-1, -0.75, 0.15), scene);
  windowLight.diffuse = Color3.FromHexString("#DEE9F2");
  windowLight.intensity = 0.75;
  windowLight.includedOnlyMeshes = meshes;

  // Assign each piece to one nearby pendant so distant lamps do not compete for material light slots.
  const pools = pendants.map(([x, z]) => {
    const light = new PointLight("luz cálida de lámpara", new Vector3(x, 2.49, z), scene);
    light.diffuse = Color3.FromHexString("#FFD2A0");
    light.intensity = 0.48;
    light.range = 4;
    return { light, meshes: [] as typeof meshes };
  });
  for (const mesh of meshes) {
    mesh.computeWorldMatrix(true);
    const center = mesh.getBoundingInfo().boundingBox.centerWorld;
    let nearest = pools[0];
    for (const pool of pools) {
      if (Vector3.DistanceSquared(center, pool.light.position) < Vector3.DistanceSquared(center, nearest.light.position)) {
        nearest = pool;
      }
    }
    nearest.meshes.push(mesh);
  }
  for (const { light, meshes } of pools) {
    light.includedOnlyMeshes = meshes;
  }
}
