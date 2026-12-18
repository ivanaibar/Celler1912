import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Light } from "@babylonjs/core/Lights/light";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import { RenderTargetTexture } from "@babylonjs/core/Materials/Textures/renderTargetTexture";
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import type { Geometry } from "./geometry";

const pendants = [[-3.25, 2.53], [-5.95, 4.77], [0.59, 5.1], [0.27, 8], [0.5, 11.37], [0.26, 13.65], [-3.1, 13.95]];

export function buildInteriorLighting(
  scene: Scene, { material, cylinder }: Geometry, surfaces: AbstractMesh[], furniture: AbstractMesh[],
) {
  const fixturesStart = scene.meshes.length;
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

  const meshes = [...surfaces, ...scene.meshes.slice(fixturesStart)];
  const ambient = new HemisphericLight("rebote difuso interior", Vector3.Up(), scene);
  ambient.diffuse = Color3.FromHexString("#F8F1E7");
  ambient.groundColor = Color3.FromHexString("#A79A8A");
  ambient.intensity = 0.82;
  ambient.includedOnlyMeshes = meshes;

  const daylightDirection = new Vector3(-1, -1.27, 0.13).normalize();
  const windowLight = new DirectionalLight("luz de los ventanales de Sant Roc", daylightDirection, scene);
  windowLight.position.set(6, 9.5, 7);
  windowLight.diffuse = Color3.FromHexString("#E2EBF5");
  windowLight.intensity = 0.76;
  windowLight.includedOnlyMeshes = meshes;
  windowLight.shadowMinZ = 0.5;
  windowLight.shadowMaxZ = 25;
  windowLight.autoUpdateExtends = false;
  windowLight.shadowOrthoScale = 0.18;

  const windowShadows = new ShadowGenerator(1024, windowLight);
  windowShadows.useBlurCloseExponentialShadowMap = true;
  windowShadows.blurKernel = 9;
  windowShadows.useKernelBlur = true;
  windowShadows.bias = 0.0015;
  windowShadows.normalBias = 0.02;
  windowShadows.setDarkness(0.28);
  for (const mesh of furniture) {
    if (mesh.isVisible && mesh.material?.alpha === 1) windowShadows.addShadowCaster(mesh, false);
  }
  for (const mesh of surfaces) mesh.receiveShadows = mesh.isVisible && mesh.material?.alpha === 1;
  // The furniture and walls are static. A single shadow map is reused as the visitor moves.
  const shadowMap = windowShadows.getShadowMap();
  if (shadowMap) shadowMap.refreshRate = RenderTargetTexture.REFRESHRATE_RENDER_ONCE;

  // Limit each material to the nearest pendant, plus daylight and ambient fill.
  const pools = pendants.map(([x, z]) => {
    const light = new PointLight("luz cálida de lámpara", new Vector3(x, 2.49, z), scene);
    light.diffuse = Color3.FromHexString("#FFD5A9");
    light.falloffType = Light.FALLOFF_GLTF;
    light.intensity = 2.15;
    light.range = 5.3;
    return { light, meshes: [] as AbstractMesh[] };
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
