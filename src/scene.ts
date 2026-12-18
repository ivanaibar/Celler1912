import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import type { Engine } from "@babylonjs/core/Engines/engine";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { Scene } from "@babylonjs/core/scene";

export function createScene(engine: Engine) {
  const scene = new Scene(engine);
  const background = Color3.FromHexString("#272F29");
  scene.clearColor = new Color4(background.r, background.g, background.b, 1);

  const camera = new ArcRotateCamera("maqueta", -Math.PI / 2.8, 1.24, 12, new Vector3(0, 1.35, 0), scene);
  camera.fov = 0.64;
  scene.activeCamera = camera;

  const ambient = new HemisphericLight("ambiente", Vector3.Up(), scene);
  ambient.intensity = 0.72;
  const sun = new DirectionalLight("luz cálida", new Vector3(0.7, -1, 0.5), scene);
  sun.diffuse = Color3.FromHexString("#FFE1B7");
  sun.intensity = 1.1;

  function material(name: string, color: string) {
    const surface = new StandardMaterial(name, scene);
    surface.diffuseColor = Color3.FromHexString(color);
    surface.specularColor = Color3.Black();
    return surface;
  }

  function box(name: string, size: Vector3, position: Vector3, surface: StandardMaterial) {
    const mesh = CreateBox(name, { width: size.x, height: size.y, depth: size.z }, scene);
    mesh.position.copyFrom(position);
    mesh.material = surface;
  }

  const stone = material("piedra", "#B99872");
  const plaster = material("estuco", "#B86F4E");
  const wood = material("madera verde", "#354F40");
  const glass = material("cristal ámbar", "#DDA660");
  const oak = material("roble", "#805234");
  const iron = material("hierro", "#37352D");

  box("acera", new Vector3(7.7, 0.24, 4.65), new Vector3(0, -0.12, -0.12), stone);
  box("volumen del local", new Vector3(6.6, 3.5, 2.45), new Vector3(0, 1.75, 0.53), plaster);
  box("cornisa", new Vector3(6.85, 0.18, 2.65), new Vector3(0, 3.48, 0.53), stone);
  box("friso", new Vector3(6.42, 0.45, 0.2), new Vector3(0, 2.98, -0.73), wood);
  box("puerta", new Vector3(1.37, 2.43, 0.19), new Vector3(0, 1.22, -0.75), wood);
  box("cristal de la puerta", new Vector3(0.96, 1.04, 0.05), new Vector3(0, 1.55, -0.86), glass);
  box("tirador", new Vector3(0.08, 0.24, 0.08), new Vector3(0.47, 1.03, -0.89), stone);

  for (const x of [-2, 2]) {
    box("marco de ventana", new Vector3(1.55, 1.48, 0.18), new Vector3(x, 1.58, -0.75), wood);
    box("cristal de ventana", new Vector3(1.29, 1.22, 0.05), new Vector3(x, 1.58, -0.86), glass);
    box("travesaño", new Vector3(1.29, 0.07, 0.04), new Vector3(x, 1.58, -0.9), wood);
    box("montante", new Vector3(0.07, 1.22, 0.04), new Vector3(x, 1.58, -0.9), wood);
    box("alféizar", new Vector3(1.6, 0.1, 0.26), new Vector3(x, 0.85, -0.83), stone);

    const barrel = CreateCylinder("barril", {
      height: 0.82,
      diameterTop: 0.56,
      diameterBottom: 0.63,
      tessellation: 24,
    }, scene);
    barrel.position.set(x, 0.41, -1.65);
    barrel.material = oak;

    for (const height of [0.2, 0.65]) {
      const band = CreateCylinder("aro del barril", { height: 0.055, diameter: 0.65, tessellation: 24 }, scene);
      band.position.set(x, height, -1.65);
      band.material = iron;
    }
  }

  function frameScene() {
    const aspectRatio = engine.getAspectRatio(camera);
    camera.radius = Math.max(12, 14 / Math.max(aspectRatio, 0.1));
  }

  frameScene();
  engine.onResizeObservable.add(frameScene);
  return scene;
}
