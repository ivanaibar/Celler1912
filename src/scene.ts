import type { Engine } from "@babylonjs/core/Engines/engine";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { Scene } from "@babylonjs/core/scene";
import { createWalkCamera, setWalkCollider } from "./walk-camera";

export const doorwayDepth = 0.18;
export const interiorHalfWidth = 4.16;
const interiorEnd = 11.05;

export function isInside(position: Vector3) {
  return Math.abs(position.x) < interiorHalfWidth &&
    position.z > doorwayDepth && position.z < interiorEnd;
}

export function createScene(engine: Engine) {
  const scene = new Scene(engine);
  const sky = Color3.FromHexString("#ADC8C5");
  scene.clearColor = new Color4(sky.r, sky.g, sky.b, 1);
  scene.collisionsEnabled = true;

  const camera = createWalkCamera(scene);
  scene.activeCamera = camera;

  const ambient = new HemisphericLight("cielo", Vector3.Up(), scene);
  ambient.intensity = 0.77;
  ambient.groundColor = Color3.FromHexString("#504337");
  const sun = new DirectionalLight("luz de calle", new Vector3(0.45, -1, 0.65), scene);
  sun.diffuse = Color3.FromHexString("#FFE7C7");
  sun.intensity = 0.62;

  function material(name: string, color: string) {
    const surface = new StandardMaterial(name, scene);
    surface.diffuseColor = Color3.FromHexString(color);
    surface.specularColor = Color3.Black();
    return surface;
  }

  function box(
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    surface: StandardMaterial,
    solid = false,
  ) {
    const [width, height, depth] = size;
    const mesh = CreateBox(name, { width, height, depth }, scene);
    mesh.position.set(...position);
    mesh.material = surface;
    mesh.checkCollisions = solid;
    return mesh;
  }

  const plaster = material("estuco", "#B87552");
  const cream = material("yeso", "#CFB38A");
  const stone = material("piedra", "#ADA18B");
  const seam = material("juntas", "#817968");
  const road = material("calzada", "#565B58");
  const green = material("carpintería", "#29493D");
  const glass = material("vidrio ámbar", "#A87540");
  const oak = material("roble", "#77472E");
  const iron = material("hierro", "#302D27");
  const tiles = material("baldosa de barro", "#946D51");
  const ceiling = material("techo", "#6F5141");
  const lamp = material("pantalla", "#FFE1A8");
  lamp.emissiveColor = Color3.FromHexString("#D19A54");

  box("calzada", [28, 0.2, 15], [0, -0.22, -9], road);
  box("acera", [28, 0.18, 8], [0, -0.09, -4.18], stone);
  box("bordillo", [28, 0.15, 0.15], [0, -0.08, -8.16], cream);
  for (let x = -13; x <= 13; x++) {
    box("junta de acera", [0.015, 0.003, 8], [x, 0.001, -4.18], seam);
  }
  for (const z of [-2, -4, -6]) {
    box("junta de acera", [28, 0.003, 0.015], [0, 0.002, z], seam);
  }

  // The split façade leaves a clear opening between x = -1.18 and x = 1.18.
  for (const x of [-2.84, 2.84]) {
    box("muro de fachada", [3.32, 3.8, 0.36], [x, 1.9, 0], plaster, true);
    box("zócalo de fachada", [3.32, 0.35, 0.08], [x, 0.175, -0.2], cream);
    box("marco de escaparate", [1.85, 1.65, 0.12], [x, 1.62, -0.24], green);
    box("escaparate", [1.61, 1.4, 0.06], [x, 1.62, -0.32], glass);
    box("montante", [0.065, 1.43, 0.032], [x, 1.62, -0.36], green);
    box("travesaño", [1.64, 0.065, 0.032], [x, 1.62, -0.36], green);
    box("alféizar", [1.98, 0.11, 0.24], [x, 0.78, -0.29], cream);
  }
  box("dintel", [2.36, 1.25, 0.36], [0, 3.175, 0], plaster, true);
  box("cornisa", [9.18, 0.19, 0.55], [0, 3.76, -0.03], cream);
  box("marco superior", [2.55, 0.13, 0.48], [0, 2.56, -0.04], green);
  for (const x of [-1.22, 1.22]) {
    box("jamba", [0.1, 2.56, 0.48], [x, 1.28, -0.04], green);
  }
  const door = box("puerta abierta", [0.11, 2.48, 1.03], [-1.08, 1.24, 0.71], green, true);
  door.rotation.y = -0.085;
  box("tirador", [0.16, 0.07, 0.09], [-1.01, 1.04, 1.12], cream);

  const signTexture = new DynamicTexture("rotulación", { width: 1024, height: 128 }, scene);
  signTexture.drawText("CELLER 1912", null, 92, "76px Georgia", "#F8E7C3", "#29493D");
  const signMaterial = material("rótulo", "#FFFFFF");
  signMaterial.diffuseTexture = signTexture;
  signMaterial.emissiveColor = Color3.FromHexString("#35312A");
  const sign = CreatePlane("rótulo", { width: 5.85, height: 0.73 }, scene);
  sign.position.set(0, 3.13, -0.195);
  sign.material = signMaterial;

  for (const x of [-7, 7]) {
    box("edificio colindante", [4.9, 5.6, 8], [x, 2.8, 3.78], cream, true);
    box("persiana", [2.05, 2.65, 0.12], [x, 1.325, -0.29], green);
    box("límite lateral", [0.25, 2.8, 18], [x * 1.86, 1.4, -2.9], stone, true);
  }
  box("fachada frente al local", [26, 4.5, 0.45], [0, 2.25, -12.1], cream, true);

  box("suelo del celler", [9, 0.16, 11.6], [0, -0.08, 5.62], tiles);
  box("techo del celler", [9, 0.19, 11.42], [0, 3.49, 5.7], ceiling);
  for (const x of [-4.33, 4.33]) {
    box("pared lateral", [0.34, 3.5, 11.4], [x, 1.75, 5.7], cream, true);
    box("zócalo interior", [0.08, 0.78, 11.2], [x * 0.95, 0.39, 5.7], green);
  }
  box("pared del fondo", [9, 3.55, 0.35], [0, 1.775, 11.23], cream, true);

  box("frente de la barra", [1.03, 1.02, 5.8], [-2.95, 0.51, 6.05], green);
  box("sobre de la barra", [1.22, 0.12, 6.03], [-2.95, 1.08, 6.05], oak);
  const barCollider = CreateBox("colisión de la barra", { width: 1.22, height: 1, depth: 6.03 }, scene);
  barCollider.position.set(-2.95, 0, 6.05);
  setWalkCollider(barCollider);
  for (const y of [1.52, 2.04, 2.56]) {
    box("estante", [0.35, 0.08, 5.6], [-3.95, y, 6.05], oak);
    for (let z = 3.58; z < 8.7; z += 0.41) {
      box("botella", [0.13, 0.27, 0.12], [-3.85, y + 0.17, z], z % 2 < 1 ? green : glass);
    }
  }

  for (const z of [3.25, 6.3, 8.9]) {
    const barrel = CreateCylinder("mesa de barril", {
      height: 0.9,
      diameterTop: 0.65,
      diameterBottom: 0.72,
      tessellation: 24,
    }, scene);
    barrel.position.set(2.65, 0.45, z);
    barrel.material = oak;
    const barrelCollider = CreateCylinder("colisión del barril", { diameter: 0.75, height: 1, tessellation: 24 }, scene);
    barrelCollider.position.copyFrom(barrel.position);
    setWalkCollider(barrelCollider);

    for (const y of [0.18, 0.71]) {
      const band = CreateCylinder("aro de barril", { height: 0.055, diameter: 0.75, tessellation: 24 }, scene);
      band.position.set(2.65, y, z);
      band.material = iron;
    }
    const stool = CreateCylinder("taburete", { height: 0.46, diameter: 0.38, tessellation: 16 }, scene);
    stool.position.set(3.55, 0.23, z + 0.43);
    stool.material = green;
    setWalkCollider(stool.clone("colisión del taburete", null, true));
  }

  for (const z of [3.5, 7.8]) {
    box("viga", [8.6, 0.19, 0.28], [0, 3.29, z], oak);
    box("pantalla de lámpara", [0.52, 0.14, 0.34], [0, 3.06, z], lamp);
    const bulb = new PointLight("luz cálida de sala", new Vector3(0, 2.92, z), scene);
    bulb.diffuse = Color3.FromHexString("#FFD39A");
    bulb.intensity = 0.34;
    bulb.range = 6;
  }

  return { scene, camera };
}
