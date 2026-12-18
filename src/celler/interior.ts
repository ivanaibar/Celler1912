import { VertexBuffer } from "@babylonjs/core/Buffers/buffer";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import type { Scene } from "@babylonjs/core/scene";
import { cellerLayout, interiorFootprint, interiorPlan } from "../visit/celler-layout";
import { setWalkCollider } from "../walk-camera";
import type { Geometry } from "./geometry";
import { createInteriorFinishes } from "./interior-finishes";
import { createInteriorFurniture } from "./interior-furniture";
import { buildInteriorLighting } from "./interior-lighting";

export function buildInterior(scene: Scene, geometry: Geometry) {
  const meshStart = scene.meshes.length;
  const { material, box, cylinder, sign } = geometry;
  const { left, right, rear, ceiling } = cellerLayout;
  const { frontEnd, galleryLeft, washroomPassage, innerWashroom, outerWashroom } = interiorPlan;
  const finishes = createInteriorFinishes(scene);
  const { oak, cabinet, floor, zinc, windowRecess, plaster: cream, ceiling: white } = finishes;
  const { stool, barrelTable, table, counterSection, displayCase, refrigerator, backBar, caskRack, galleryShelves } =
    createInteriorFurniture(scene, geometry, finishes);
  const ceramic = material("cerámica de los lavabos", "#E0DFD6");
  const daylight = material("cristal de Sant Roc", "#C9D7D4");
  daylight.alpha = 0.21;
  daylight.emissiveColor.set(0.10, 0.13, 0.15);

  for (const [minX, maxX, start, end] of interiorFootprint) {
    const center = (minX + maxX) / 2;
    const ground = CreateGround("baldosa cerámica", { width: maxX - minX, height: end - start }, scene);
    ground.position.set(center, 0.006, (start + end) / 2);
    ground.material = floor;
    // The scan spans five tiles. Use room coordinates so the grout continues between sections.
    const textureRepeat = 2.35;
    const positions = ground.getVerticesData(VertexBuffer.PositionKind)!;
    const uv: number[] = [];
    for (let i = 0; i < positions.length; i += 3) {
      uv.push((positions[i] + ground.position.x) / textureRepeat, (positions[i + 2] + ground.position.z) / textureRepeat);
    }
    ground.setVerticesData(VertexBuffer.UVKind, uv);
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
    box("antepecho de Sant Roc", [0.31, 0.49, 2.77], [right, 0.245, z], windowRecess, true);
    box("dintel de Sant Roc", [0.31, 0.78, 2.77], [right, 3.06, z], windowRecess, true);
    box("cristal del ventanal lateral", [0.05, 2.17, 1.52], [right, 1.56, z], daylight, true);
    for (const side of [-1, 1]) {
      box("paño entre ventanales", [0.31, 2.18, 0.62], [right, 1.58, z + side * 1.075], windowRecess, true);
      box("marco lateral del ventanal", [0.14, 2.27, 0.11], [right - 0.19, 1.59, z + side * 0.77], cabinet);
    }
    box("alféizar lateral", [0.26, 0.11, 1.7], [right - 0.21, 0.49, z], oak);
  }
  wall("cierre lateral del fondo", right, 13.81, right, rear);

  wall("pared de la cocina hacia salón", -4.77, 5.18, -1.52, 5.18);
  wall("pared lateral de la cocina", -1.52, 5.18, -1.52, frontEnd);
  wall("tabique izquierdo de cocina", -4.77, 5.18, -4.77, frontEnd);
  box("volumen fijo del fondo izquierdo", [2.28, ceiling, 2.22], [-6.0, ceiling / 2, 6.83], cream, true);
  sign("rótulo de la cocina", ["CUINA"], 0.58, 0.20, [-3.25, 2.13, 5.098], "#E8DDC6", "#39362E", "bold 99px sans-serif");

  const furnitureStart = scene.meshes.length;
  counterSection(-3.23, 2.01, 4.58, 0.68, "front");
  counterSection(-5.17, 3.59, 0.70, 2.49, "left");
  counterSection(-1.28, 3.72, 0.68, 2.75, "right");
  for (const x of [-4.6, -3.32, -2.03]) stool(x, 1.31);
  for (const x of [-6.14, -4.01, -2.63]) stool(x, 0.53);
  for (const z of [2.83, 3.95, 4.96]) stool(-5.87, z);
  for (const z of [2.42, 3.49, 4.52]) stool(-6.66, z);
  for (const z of [3.15, 4.45]) stool(-0.74, z);

  displayCase(-3.34, 2.02);

  refrigerator(-3.89, 4.48);
  backBar();
  caskRack();

  for (const [x, z, width, depth] of [[1.86, 2.90, 0.47, 2.55], [1.35, 5.61, 1.40, 0.72], [-1.14, 7.42, 0.30, 2.33], [1.91, 12.98, 0.35, 3.7]]) {
    const fixed = box("mueble fijo del croquis", [width, 0.98, depth], [x, 0.49, z], cabinet);
    setWalkCollider(fixed.clone("colisión de mueble fijo", null, true));
    box("cubierta de mueble fijo", [width, 0.05, depth], [x, 1.005, z], oak);
  }

  galleryShelves();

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

  const furniture = scene.meshes.slice(furnitureStart);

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
    cylinder("grifo", 0.046, 0.16, [x, 0.96, z + 0.17], zinc);
  }
  const washroomSign = sign("señal de lavabos", ["LAVABOS"], 0.76, 0.26, [-0.95, 2.26, 13.31],
    "#F8EBD3", "#413A32", "bold 88px sans-serif");
  washroomSign.rotation.y = -Math.PI / 2;

  buildInteriorLighting(scene, geometry, scene.meshes.slice(meshStart), furniture);
  return scene.meshes.slice(meshStart);
}
