import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import { cellerLayout, interiorFootprint, interiorPlan } from "../visit/celler-layout";
import { setWalkCollider } from "../walk-camera";
import type { Geometry } from "./geometry";

export function buildInterior(scene: Scene, { material, box, cylinder, sign, tiledGround }: Geometry) {
  const { left, right, rear, ceiling } = cellerLayout;
  const { frontEnd, galleryLeft, washroomPassage, innerWashroom, outerWashroom } = interiorPlan;
  const cream = material("pared de la sala", "#DED8C9");
  const white = material("techo claro", "#D7D6D1");
  const plaster = material("retorno de fachada", "#CB987F");
  const oak = material("roble claro", "#A87540");
  const darkWood = material("roble envejecido", "#775033");
  const stave = material("tabla clara de las botas", "#B7884E");
  const shelf = material("madera rojiza de botellero", "#8B4F2D");
  const metal = material("hierro oscuro", "#302E2A");
  const gray = material("frente gris del mostrador", "#535353");
  const silver = material("aros galvanizados", "#898783");
  const ceramic = material("cerámica de los lavabos", "#E0DFD6");
  const bottleMaterials = [
    material("vidrio verde de botella", "#354133"),
    material("vidrio ámbar de botella", "#584637"),
    material("vidrio oscuro de botella", "#292D28"),
  ];
  const glass = material("cristal de vitrina", "#BCCFC4");
  glass.alpha = 0.19;
  const daylight = material("cristal de Sant Roc", "#C9D7D4");
  daylight.alpha = 0.34;
  daylight.emissiveColor.set(0.15, 0.18, 0.18);
  const light = material("pantalla encendida", "#F8E8C9");
  light.emissiveColor.set(0.68, 0.54, 0.34);

  for (const [minX, maxX, start, end] of interiorFootprint) {
    const center = (minX + maxX) / 2;
    tiledGround("baldosa cerámica", [maxX - minX, end - start], [center, 0.006, (start + end) / 2],
      [0.48, 0.48], 4, 4, ["#BB9370", "#AF8262", "#C09C79", "#A78467", "#C2A18A"], "#7D6959");
    box("techo", [maxX - minX, 0.17, end - start], [center, ceiling, (start + end) / 2], white);
  }

  function wall(name: string, x1: number, z1: number, x2: number, z2: number) {
    box(name, [Math.max(0.14, x2 - x1), ceiling, Math.max(0.14, z2 - z1)],
      [(x1 + x2) / 2, ceiling / 2, (z1 + z2) / 2], cream, true);
  }

  wall("medianera del salón de entrada", left, 0, left, frontEnd);
  wall("cierre detrás de la cocina", left, frontEnd, galleryLeft, frontEnd);
  wall("lado izquierdo de la galería", galleryLeft, frontEnd, galleryLeft, washroomPassage.start + 0.2);
  wall("jamba del fondo junto a lavabos", galleryLeft, rear - 0.42, galleryLeft, rear);
  wall("pared del fondo de la galería", galleryLeft, rear, right, rear);

  for (const z of [1.35, 4.12, 6.89, 9.66, 12.43]) {
    box("antepecho de Sant Roc", [0.31, 0.49, 2.77], [right, 0.245, z], plaster, true);
    box("dintel de Sant Roc", [0.31, 0.78, 2.77], [right, 3.06, z], plaster, true);
    box("cristal del ventanal lateral", [0.05, 2.17, 1.52], [right, 1.56, z], daylight, true);
    for (const side of [-1, 1]) {
      box("paño entre ventanales", [0.31, 2.18, 0.62], [right, 1.58, z + side * 1.075], plaster, true);
      box("marco lateral del ventanal", [0.14, 2.27, 0.11], [right - 0.19, 1.59, z + side * 0.77], darkWood);
    }
    box("alféizar lateral", [0.26, 0.11, 1.7], [right - 0.21, 0.49, z], oak);
  }
  wall("cierre lateral del fondo", right, 13.81, right, rear);

  function stool(x: number, z: number) {
    cylinder("asiento redondo", 0.34, 0.054, [x, 0.68, z], metal);
    for (const dx of [-0.105, 0.105]) {
      for (const dz of [-0.105, 0.105]) {
        cylinder("pata de taburete", 0.027, 0.65, [x + dx, 0.325, z + dz], metal);
      }
    }
    setWalkCollider(cylinder("colisión de taburete", 0.36, 1, [x, 0.5, z], metal));
  }

  function barrelTable(x: number, z: number, diameter: number) {
    cylinder("barril de pie", diameter * 0.94, 0.92, [x, 0.46, z], stave, diameter * 0.84);
    cylinder("tablero de barril", diameter, 0.067, [x, 0.927, z], oak);
    for (const y of [0.17, 0.37, 0.74]) {
      cylinder("aro del barril", diameter * (0.95 - y * 0.08), 0.052, [x, y, z], silver);
    }
    setWalkCollider(cylinder("colisión de barril", diameter, 1, [x, 0.5, z], oak));
  }

  function table(name: string, x: number, z: number, width: number, depth: number) {
    box(name, [width, 0.08, depth], [x, 1.03, z], oak);
    for (const end of [-1, 1]) {
      box("pata de mesa alta", [0.08, 0.99, 0.09], [x, 0.495, z + end * (depth / 2 - 0.14)], metal);
    }
    setWalkCollider(box("colisión de mesa alta", [width, 1, depth], [x, 0.5, z], oak));
  }

  function counterSection(x: number, z: number, width: number, depth: number) {
    box("frente gris de la barra", [width - 0.08, 1.03, depth - 0.08], [x, 0.515, z], gray);
    box("encimera de la barra", [width, 0.11, depth], [x, 1.085, z], oak);
    setWalkCollider(box("colisión de la barra", [width, 1, depth], [x, 0.5, z], oak));
  }

  counterSection(-3.23, 2.01, 4.58, 0.68);
  counterSection(-5.17, 3.59, 0.70, 2.49);
  counterSection(-1.28, 3.72, 0.68, 2.75);
  for (const x of [-4.6, -3.32, -2.03]) stool(x, 1.31);
  for (const x of [-6.14, -4.01, -2.63]) stool(x, 0.53);
  for (const z of [2.83, 3.95, 4.96]) stool(-5.87, z);
  for (const z of [2.42, 3.49, 4.52]) stool(-6.66, z);
  for (const z of [3.15, 4.45]) stool(-0.74, z);

  box("base de la vitrina", [2.96, 0.07, 0.48], [-3.34, 1.17, 2.02], metal);
  box("frente de la vitrina", [2.96, 0.36, 0.021], [-3.34, 1.38, 1.79], glass);
  box("cubierta de cristal", [2.96, 0.022, 0.48], [-3.34, 1.57, 2.02], glass);
  const garnish = [
    material("encurtido verde", "#86864B"),
    material("conserva", "#C19152"),
    material("banderilla", "#A35C37"),
  ];
  for (let tray = 0; tray < 9; tray++) {
    const x = -4.63 + tray * 0.32;
    box("bandeja de la vitrina", [0.25, 0.035, 0.34], [x, 1.22, 2.02], metal);
    cylinder("conservas", 0.095, 0.05, [x, 1.26, 1.99], garnish[tray % garnish.length]);
  }

  wall("pared de la cocina hacia salón", -4.77, 5.18, -1.52, 5.18);
  wall("pared lateral de la cocina", -1.52, 5.18, -1.52, frontEnd);
  wall("tabique izquierdo de cocina", -4.77, 5.18, -4.77, frontEnd);
  box("volumen fijo del fondo izquierdo", [2.28, ceiling, 2.22], [-6.0, ceiling / 2, 6.83], cream, true);
  sign("rótulo de la cocina", ["CUINA"], 0.58, 0.20, [-3.25, 2.13, 5.098], "#E8DDC6", "#39362E", "bold 99px sans-serif");
  box("nevera de madera de la barra", [0.68, 2.09, 1.2], [-3.89, 1.045, 4.48], darkWood, true);
  for (const y of [0.45, 1.06, 1.67]) {
    box("puerta de la nevera", [0.055, 0.52, 1.03], [-3.53, y, 4.48], oak);
    box("tirador de nevera", [0.085, 0.06, 0.18], [-3.48, y + 0.12, 4.5], metal);
  }

  const rackLength = 3.5;
  box("estante corrido junto a cocina y galería", [0.42, 0.084, rackLength], [-1.25, 2.37, 8], darkWood);
  for (let index = 0; index < 6; index++) {
    const z = 6.5 + index * 0.58;
    const cask = cylinder("bota horizontal del estante", 0.46, 0.41, [-1.27, 2.79, z], darkWood);
    cask.rotation.z = Math.PI / 2;
    const face = cylinder("frente de bota", 0.41, 0.035, [-1.047, 2.79, z], stave);
    face.rotation.z = Math.PI / 2;
    cylinder("botella sobre el estante", 0.073, 0.23, [-1.03, 2.53, z + 0.18], bottleMaterials[index % 3]);
  }
  for (const [x, z, width, depth] of [[1.86, 2.90, 0.47, 2.55], [1.35, 5.61, 1.40, 0.72], [-1.14, 7.42, 0.30, 2.33], [1.91, 12.98, 0.35, 3.7]]) {
    const fixed = box("mueble fijo del croquis", [width, 0.98, depth], [x, 0.49, z], darkWood);
    setWalkCollider(fixed.clone("colisión de mueble fijo", null, true));
    box("cubierta de mueble fijo", [width, 0.05, depth], [x, 1.005, z], shelf);
  }

  table("mesa junto a la entrada", 1.20, 2.38, 1.05, 0.54);
  for (const x of [0.93, 1.46]) {
    stool(x, 1.82);
    stool(x, 2.94);
  }
  barrelTable(1.30, 4.20, 0.83);
  for (const [x, z] of [[0.86, 3.73], [1.71, 3.73], [0.86, 4.68], [1.73, 4.68]]) stool(x, z);
  for (const z of [7.05, 8.53]) {
    table("mesa alta a pared", 1.22, z, 1.55, 0.55);
    for (const x of [0.8, 1.53]) {
      stool(x, z - 0.55);
      stool(x, z + 0.55);
    }
  }
  barrelTable(-0.72, 9.94, 0.66);
  barrelTable(-0.71, 11.35, 0.65);
  table("mesa larga del fondo", 1.06, 12.83, 0.65, 3.05);
  for (const z of [11.92, 12.82, 13.77]) {
    stool(0.51, z);
    stool(1.62, z);
  }
  stool(1.0, 10.97);

  wall("fondo de los lavabos", innerWashroom.left, rear, galleryLeft, rear);
  wall("lado del lavabo interior", innerWashroom.left, innerWashroom.start, innerWashroom.left, rear);
  wall("muro bajo el lavabo interior", innerWashroom.left, innerWashroom.start, innerWashroom.right, innerWashroom.start);
  wall("separación del lavabo interior", innerWashroom.right, rear - 0.49, innerWashroom.right, rear);
  wall("lado del lavabo exterior", outerWashroom.left, outerWashroom.start, outerWashroom.left, outerWashroom.end);
  wall("fondo del lavabo exterior", outerWashroom.left, outerWashroom.start, outerWashroom.right, outerWashroom.start);
  wall("lado del lavabo exterior", outerWashroom.right, outerWashroom.start, outerWashroom.right, outerWashroom.end);
  wall("esquina exterior del distribuidor", outerWashroom.right, washroomPassage.start, galleryLeft, washroomPassage.start);
  for (const [x, z] of [[-4.69, 14.3], [-3.77, 12.55]]) {
    cylinder("pie de lavabo", 0.18, 0.78, [x, 0.39, z], ceramic);
    cylinder("pila de lavabo", 0.44, 0.13, [x, 0.82, z], ceramic, 0.52);
    cylinder("grifo", 0.046, 0.16, [x, 0.96, z + 0.17], silver);
  }
  const washroomSign = sign("señal de lavabos", ["LAVABOS"], 0.76, 0.26, [-0.95, 2.26, 13.31],
    "#F8EBD3", "#413A32", "bold 88px sans-serif");
  washroomSign.rotation.y = -Math.PI / 2;

  for (const [x, z] of [[-3.25, 2.53], [-5.95, 4.77], [0.59, 5.1], [0.27, 8.0], [0.5, 11.37], [0.26, 13.65], [-3.1, 13.95]]) {
    cylinder("cable de lámpara", 0.023, 0.69, [x, 3.07, z], metal);
    cylinder("pantalla industrial", 0.34, 0.21, [x, 2.67, z], gray, 0.13);
    cylinder("interior iluminado", 0.28, 0.025, [x, 2.56, z], light);
    const bulb = new PointLight("luz de sala", new Vector3(x, 2.47, z), scene);
    bulb.diffuse = Color3.FromHexString("#FFDEB5");
    bulb.intensity = 0.21;
    bulb.range = 5.5;
  }
}
