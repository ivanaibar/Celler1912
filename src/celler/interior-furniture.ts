import { CreateLathe } from "@babylonjs/core/Meshes/Builders/latheBuilder";
import { CreateTorus } from "@babylonjs/core/Meshes/Builders/torusBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import { setWalkCollider } from "../walk-camera";
import type { Geometry } from "./geometry";
import type { createInteriorFinishes } from "./interior-finishes";

type Point = [number, number, number];

function batchByMaterial(name: string, meshes: Mesh[]) {
  const groups = new Map<Mesh["material"], Mesh[]>();
  for (const mesh of meshes) {
    const group = groups.get(mesh.material) ?? [];
    group.push(mesh);
    groups.set(mesh.material, group);
  }
  for (const group of groups.values()) {
    if (group.length > 1) {
      const merged = Mesh.MergeMeshes(group);
      if (merged) merged.name = name;
    }
  }
}

export function createInteriorFurniture(scene: Scene, { box, cylinder, material }: Geometry, finishes: ReturnType<typeof createInteriorFinishes>) {
  const { oak, cabinet, staves, barrelHead, iron, seat, zinc, counter } = finishes;
  const glass = material("cristal de la vitrina", "#ADCCC5");
  glass.alpha = 0.12;
  glass.specularColor.set(0.58, 0.66, 0.62);
  glass.specularPower = 80;
  const displayLight = material("tira blanca de la vitrina", "#FCF1D9");
  displayLight.emissiveColor.set(0.78, 0.72, 0.58);
  const tray = material("bandeja metálica", "#424644");
  tray.specularColor.set(0.26, 0.25, 0.23);
  const porcelain = material("bandeja blanca", "#EEE7D2");
  const olives = material("aceitunas", "#A4A049");
  const peppers = material("pimiento en conserva", "#A95337");
  const pickles = material("pepinillos", "#6F814B");
  const seafood = material("boquerones y anchoas", "#CCB69C");
  const bottleGlass = [
    material("vidrio verde oliva", "#374539"),
    material("vidrio de vino tinto", "#302F2B"),
    material("vidrio ámbar", "#624B32"),
  ];
  const labels = [
    material("etiqueta de papel crema", "#D9C9A6"),
    material("etiqueta de papel claro", "#E0DCD4"),
    material("etiqueta de papel kraft", "#BD9765"),
  ];
  const red = material("servilletero rojo", "#B73E2F");

  function stool(x: number, z: number) {
    const frame: Mesh[] = [];
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        const foot = cylinder("pata abierta de taburete", 0.026, 0.65, [x + dx * 0.103, 0.328, z + dz * 0.103], iron);
        foot.rotation.x = -dz * 0.11;
        foot.rotation.z = dx * 0.11;
        frame.push(foot);
      }
    }
    const hoop = CreateTorus("reposapiés circular", { diameter: 0.24, thickness: 0.019, tessellation: 16 }, scene);
    hoop.position.set(x, 0.23, z);
    hoop.material = iron;
    frame.push(hoop, cylinder("base del asiento", 0.33, 0.045, [x, 0.642, z], iron));
    batchByMaterial("estructura de taburete", frame);
    cylinder("asiento redondo oscuro", 0.34, 0.045, [x, 0.679, z], seat, 0.316);
    setWalkCollider(cylinder("colisión de taburete", 0.36, 1, [x, 0.5, z], iron));
  }

  function barrel(x: number, y: number, z: number, diameter: number, length: number, horizontal: boolean) {
    const profile = [[0.81, -0.5], [0.91, -0.31], [1, 0], [0.91, 0.31], [0.81, 0.5]];
    const shape = profile.map(([width, height]) => new Vector3(width * diameter / 2, height * length, 0));
    const shell = CreateLathe("cuerpo abombado de duelas", { shape, tessellation: 24 }, scene);
    shell.material = staves;
    const rotation = horizontal ? Math.PI / 2 : 0;
    shell.rotation.z = -rotation;
    shell.position.set(x, y, z);
    const bandMeshes: Mesh[] = [];
    for (const [width, height] of [[0.84, -0.45], [0.93, -0.26], [0.93, 0.26], [0.84, 0.45]]) {
      const offset = height * length;
      const band = cylinder("fleje", width * diameter + 0.011, length * 0.048,
        [x + (horizontal ? offset : 0), y + (horizontal ? 0 : offset), z], zinc);
      band.rotation.z = -rotation;
      bandMeshes.push(band);
    }
    batchByMaterial("flejes de bota", bandMeshes);
    const headOffset = length / 2;
    const head = cylinder("fondo de tablas de bota", diameter * 0.818, 0.022,
      [x + (horizontal ? headOffset : 0), y + (horizontal ? 0 : headOffset), z], barrelHead);
    head.rotation.z = -rotation;
    if (horizontal) {
      const tap = cylinder("grifo de la bota", 0.022, 0.09, [x + headOffset + 0.035, y - diameter * 0.21, z], zinc);
      tap.rotation.z = -rotation;
    }
  }

  function barrelTable(x: number, z: number, diameter: number) {
    barrel(x, 0.455, z, diameter, 0.89, false);
    setWalkCollider(cylinder("colisión de barril", diameter, 1, [x, 0.5, z], oak));
  }

  function table(name: string, x: number, z: number, width: number, depth: number) {
    const alongDepth = depth > width;
    const top = box(name, alongDepth ? [depth, 0.064, width] : [width, 0.064, depth], [x, 1.036, z], oak);
    top.rotation.y = alongDepth ? Math.PI / 2 : 0;
    const legs: Mesh[] = [];
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        legs.push(box("pata cuadrada", [0.037, 1, 0.037],
          [x + dx * (width / 2 - 0.105), 0.5, z + dz * (depth / 2 - 0.105)], iron));
      }
    }
    batchByMaterial("estructura de mesa alta", legs);
    setWalkCollider(box("colisión de mesa alta", [width, 1, depth], [x, 0.5, z], oak));
  }

  function counterSection(x: number, z: number, width: number, depth: number, face: "front" | "left" | "right") {
    const front = face === "front";
    const direction = face === "left" ? -1 : 1;
    const ledgeWidth = 0.19;
    box("zócalo de la barra", [width - 0.16, 0.12, depth - 0.16], [x, 0.06, z], iron);
    box("frente gris de la barra", [width - 0.12, 0.94, depth - 0.12], [x, 0.567, z], counter);
    const top = box("encimera barnizada", front ? [width, 0.075, depth] : [depth, 0.075, width], [x, 1.096, z], oak);
    const ledge = box("repisa de la barra", [front ? width : depth, 0.045, ledgeWidth],
      [x + (front ? 0 : direction * (width - ledgeWidth) / 2), 0.85, z - (front ? (depth - ledgeWidth) / 2 : 0)], oak);
    // Keep the grain along the length of each run.
    top.rotation.y = ledge.rotation.y = front ? 0 : Math.PI / 2;
    setWalkCollider(box("colisión de la barra", [width, 1, depth], [x, 0.5, z], oak));
  }

  function displayCase(x: number, z: number) {
    const width = 3.02;
    const depth = 0.49;
    const top = 1.55;
    const base = 1.16;
    const frame: Mesh[] = [box("base de la vitrina", [width, 0.051, depth], [x, base, z], zinc)];
    for (const side of [-1, 1]) {
      const edgeX = x + side * (width / 2 - 0.007);
      const edgeZ = z + side * (depth / 2 - 0.007);
      box("lateral de cristal", [0.009, top - base, depth], [edgeX, (top + base) / 2, z], glass);
      for (const y of [base + 0.036, top - 0.013]) {
        frame.push(box("perfil horizontal de vitrina", [width, 0.016, 0.016], [x, y, edgeZ], zinc));
      }
      for (const end of [-1, 1]) {
        frame.push(box("junta de la vitrina", [0.014, top - base, 0.014],
          [edgeX, (top + base) / 2, z + end * (depth / 2 - 0.007)], zinc));
      }
    }
    batchByMaterial("perfiles metálicos de la vitrina", frame);
    box("frente de cristal", [width, top - base, 0.009], [x, (top + base) / 2, z - depth / 2], glass);
    box("cubierta de cristal", [width, 0.012, depth], [x, top, z], glass);
    box("tira iluminada bajo la vitrina", [width - 0.08, 0.013, 0.019], [x, top - 0.034, z - depth / 2 + 0.027], displayLight);

    const servings: Mesh[] = [];
    for (let index = 0; index < 12; index++) {
      const centerX = x + (index % 6 - 2.5) * 0.48;
      const centerZ = z + (index < 6 ? -0.105 : 0.105);
      const dish = index % 4 === 0 ? porcelain : tray;
      servings.push(box("fondo de bandeja", [0.42, 0.024, 0.173], [centerX, 1.199, centerZ], dish));
      for (const side of [-1, 1]) {
        servings.push(box("reborde de bandeja", [0.42, 0.03, 0.012], [centerX, 1.215, centerZ + side * 0.082], dish));
        servings.push(box("reborde de bandeja", [0.012, 0.03, 0.172], [centerX + side * 0.205, 1.215, centerZ], dish));
      }
      for (let portion = 0; portion < 5; portion++) {
        const px = centerX + (portion - 2) * 0.073;
        const pz = centerZ + (portion % 2 - 0.5) * 0.066;
        if (index % 3 === 0) {
          servings.push(cylinder("aceituna de gilda", 0.051, 0.039, [px, 1.247, pz], olives, 0.045));
          servings.push(cylinder("pincho de gilda", 0.006, 0.067, [px, 1.266, pz], barrelHead));
          servings.push(box("base de la gilda", [0.046, 0.013, 0.053], [px, 1.223, pz], peppers));
        } else {
          const food = index % 3 === 1 ? pickles : seafood;
          const piece = box("pieza de conserva", [0.048, 0.022, 0.091], [px, 1.224, pz], food);
          piece.rotation.y = (portion - 2) * 0.24;
          servings.push(piece);
        }
      }
    }
    batchByMaterial("bandejas de conservas", servings);
    box("servilletero de barra", [0.12, 0.16, 0.105], [x + 1.69, 1.214, z - 0.044], red);
    box("papel del servilletero", [0.087, 0.103, 0.008], [x + 1.69, 1.214, z - 0.099], porcelain);
  }

  function refrigerator(x: number, z: number) {
    box("cuerpo de la nevera de madera", [0.68, 2.09, 1.2], [x, 1.045, z], cabinet, true);
    const hardware: Mesh[] = [];
    for (const row of [0.4, 0.91, 1.42]) {
      for (const side of [-1, 1]) {
        const cx = x + side * 0.153;
        box("puerta de la nevera", [0.292, 0.48, 0.032], [cx, row, z - 0.616], cabinet);
        box("panel de la nevera", [0.237, 0.416, 0.022], [cx, row, z - 0.637], cabinet);
        for (const y of [row - 0.159, row + 0.159]) {
          hardware.push(box("bisagra de nevera", [0.077, 0.027, 0.033], [cx + side * 0.12, y, z - 0.642], iron));
        }
        hardware.push(box("pestillo de nevera", [0.109, 0.028, 0.034], [cx - side * 0.09, row + 0.09, z - 0.648], zinc));
      }
    }
    batchByMaterial("herrajes de la nevera", hardware);
  }

  function addBottle(parts: Mesh[], [x, y, z]: Point, index: number, labelFacesLeft = false) {
    const glass = bottleGlass[index % bottleGlass.length];
    const height = 0.166 + (index % 4) * 0.019;
    parts.push(cylinder("cuerpo de botella", 0.065, height, [x, y + height / 2, z], glass));
    parts.push(cylinder("hombro de botella", 0.065, 0.036, [x, y + height + 0.018, z], glass, 0.028));
    parts.push(cylinder("cuello de botella", 0.027, 0.061, [x, y + height + 0.057, z], glass));
    const paper = labels[index % labels.length];
    parts.push(labelFacesLeft
      ? box("etiqueta de botella", [0.003, 0.076, 0.052], [x - 0.033, y + 0.084, z], paper)
      : box("etiqueta de botella", [0.052, 0.076, 0.003], [x, y + 0.084, z - 0.033], paper));
  }

  function backBar() {
    const bottles: Mesh[] = [];
    for (const y of [2.26, 2.67]) {
      box("tabla del estante detrás de la barra", [3.16, 0.051, 0.23], [-3.14, y, 4.99], cabinet);
      for (let i = 0; i < 24; i++) {
        if (i % 7 !== 5) addBottle(bottles, [-4.56 + i * 0.124, y + 0.028, 4.94], i + Math.round(y * 10));
      }
    }
    for (const x of [-4.69, -1.6]) {
      box("montante del botellero", [0.064, 0.84, 0.24], [x, 2.64, 4.99], iron);
    }
    batchByMaterial("botellas detrás de la barra", bottles);
  }

  function caskRack() {
    const x = -1.32;
    box("viga del bastidor de botas", [0.48, 0.11, 3.5], [x, 2.37, 8], cabinet);
    box("travesaño superior de hierro", [0.044, 0.045, 3.5], [x + 0.25, 3.135, 8], iron);
    const bottles: Mesh[] = [];
    for (let index = 0; index < 6; index++) {
      const z = 6.55 + index * 0.58;
      barrel(x, 2.82, z, 0.49, 0.48, true);
      box("montante del bastidor de botas", [0.05, 0.79, 0.044], [x + 0.25, 2.76, z - 0.29], iron);
      for (const offset of [-0.16, -0.03, 0.105]) {
        addBottle(bottles, [x + 0.285, 2.43, z + offset], index + Math.round((offset + 0.16) * 10));
      }
    }
    box("último montante del bastidor", [0.05, 0.79, 0.044], [x + 0.25, 2.76, 9.75], iron);
    batchByMaterial("botellas del bastidor elevado", bottles);
  }

  function galleryShelves() {
    const x = 1.94;
    const parts: Mesh[] = [];
    for (const z of [13.29, 13.99, 14.69]) {
      box("montante rojizo del botellero del fondo", [0.26, 1.43, 0.047], [x, 1.73, z], cabinet);
    }
    for (const y of [1.052, 1.458, 1.864, 2.27]) {
      box("balda del botellero del fondo", [0.29, 0.042, 1.43], [x, y, 13.99], cabinet);
      for (let index = 0; index < 13; index++) {
        if (index !== 6) addBottle(parts, [x - 0.052, y + 0.023, 13.36 + index * 0.105], index + Math.round(y * 13), true);
      }
    }
    batchByMaterial("botellas de la galería", parts);
  }

  return { stool, barrelTable, table, counterSection, displayCase, refrigerator, backBar, caskRack, galleryShelves };
}
