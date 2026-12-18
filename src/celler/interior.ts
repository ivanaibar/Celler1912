import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import { setWalkCollider } from "../walk-camera";
import { cellerLayout } from "../visit/celler-layout";
import type { Geometry } from "./geometry";

export function buildInterior(scene: Scene, geometry: Geometry) {
  const { material, box, cylinder, sign, tiledGround } = geometry;
  const { left, right, rear, ceiling } = cellerLayout;
  const width = right - left;
  const center = (left + right) / 2;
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
  const bottleMaterials = [
    material("vidrio verde de botella", "#354133"),
    material("vidrio ámbar de botella", "#584637"),
    material("vidrio oscuro de botella", "#292D28"),
  ];
  const paper = material("papel de etiqueta", "#E0C89D");
  const glass = material("cristal de vitrina", "#BCCFC4");
  glass.alpha = 0.19;
  const daylight = material("cristal de Sant Roc", "#C9D7D4");
  daylight.alpha = 0.34;
  daylight.emissiveColor.set(0.15, 0.18, 0.18);
  const light = material("pantalla encendida", "#F8E8C9");
  light.emissiveColor.set(0.68, 0.54, 0.34);

  tiledGround("baldosa cerámica de la bodega", [width, rear + 0.18], [center, 0.006, (rear - 0.18) / 2],
    [0.48, 0.48], 4, 4, ["#BB9370", "#AF8262", "#C09C79", "#A78467", "#C2A18A"], "#7D6959");
  box("techo de la bodega", [width, 0.17, rear], [center, ceiling, rear / 2], white);
  box("pared medianera", [0.27, ceiling, rear], [left, ceiling / 2, rear / 2], cream, true);
  box("pared del fondo", [width, ceiling, 0.3], [center, ceiling / 2, rear], cream, true);

  for (const z of [1.35, 4.12, 6.89, 9.66, 12.43]) {
    box("antepecho de Sant Roc", [0.31, 0.49, 2.77], [right, 0.245, z], plaster, true);
    box("dintel de Sant Roc", [0.31, 0.78, 2.77], [right, 3.06, z], plaster, true);
    box("cristal del ventanal lateral", [0.05, 2.17, 1.52], [right, 1.56, z], daylight, true);
    for (const side of [-1, 1]) {
      box("paño entre ventanales", [0.31, 2.18, 0.62], [right, 1.58, z + side * 1.075], plaster, true);
      box("marco lateral del ventanal", [0.14, 2.27, 0.11], [right - 0.19, 1.59, z + side * 0.77], darkWood);
    }
    box("alféizar lateral", [0.26, 0.11, 1.7], [right - 0.21, 0.49, z], oak);
    box("montante lateral", [0.09, 2.2, 0.05], [right - 0.23, 1.56, z], darkWood);
  }
  box("cierre lateral del fondo", [0.31, ceiling, 1.05], [right, ceiling / 2, rear - 0.525], plaster, true);

  function verticalBottle(x: number, y: number, z: number, index: number) {
    const color = bottleMaterials[index % bottleMaterials.length];
    cylinder("botella", 0.074, 0.18, [x, y + 0.09, z], color);
    cylinder("cuello", 0.033, 0.102, [x, y + 0.23, z], color);
    if (index % 2 === 0) box("etiqueta de botella", [0.055, 0.074, 0.008], [x, y + 0.098, z - 0.037], paper);
  }

  function raisedBarrel(x: number, y: number, z: number, axis: "x" | "z", diameter: number) {
    const parts = [
      cylinder("bota horizontal", diameter, 0.51, [x, y, z], darkWood, diameter * 0.93),
      cylinder("frente de la bota", diameter * 0.92, 0.035,
        [x + (axis === "x" ? 0.27 : 0), y, z - (axis === "z" ? 0.27 : 0)], stave),
    ];
    for (const offset of [-0.19, 0.18]) {
      parts.push(cylinder("aro de bota", diameter * 1.015, 0.042,
        [x + (axis === "x" ? offset : 0), y, z + (axis === "z" ? offset : 0)], metal));
    }
    for (const part of parts) {
      if (axis === "x") part.rotation.z = Math.PI / 2;
      else part.rotation.x = Math.PI / 2;
    }
  }

  // The counter and raised barrel rack follow the long side of the front room.
  const counterX = -4.65;
  const counterZ = 4.8;
  box("listón de pie de barra", [0.07, 0.065, 5.95], [counterX + 0.63, 0.23, counterZ], metal);
  box("frente gris de la barra", [1.08, 1.03, 6.02], [counterX, 0.515, counterZ], gray);
  box("sobre de madera de la barra", [1.28, 0.11, 6.25], [counterX, 1.085, counterZ], oak);
  const counter = box("colisión de la barra", [1.28, 1, 6.25], [counterX, 0.5, counterZ], oak);
  setWalkCollider(counter);
  box("base de la vitrina", [0.61, 0.07, 3.86], [counterX - 0.21, 1.17, 3.92], metal);
  box("frente de cristal", [0.021, 0.39, 3.86], [counterX + 0.095, 1.395, 3.92], glass);
  box("cubierta de cristal", [0.61, 0.022, 3.86], [counterX - 0.21, 1.59, 3.92], glass);
  for (const z of [2.0, 3.92, 5.84]) {
    box("perfil de la vitrina", [0.035, 0.42, 0.035], [counterX + 0.096, 1.39, z], metal);
  }
  const garnishes = [material("encurtido verde", "#86864B"), material("conserva", "#C19152"), material("banderilla", "#A35C37")];
  for (let tray = 0; tray < 10; tray++) {
    const z = 2.29 + tray * 0.36;
    box("bandeja de la vitrina", [0.44, 0.035, 0.27], [counterX - 0.19, 1.228, z], metal);
    for (const x of [-0.33, -0.2, -0.07]) {
      cylinder("conservas de la vitrina", 0.085, 0.05, [counterX + x, 1.257, z], garnishes[tray % 3]);
    }
  }

  box("estante corrido bajo las botas", [0.89, 0.11, 6.56], [-6.53, 2.46, 4.97], darkWood);
  box("estante alto de botas", [0.79, 0.075, 6.56], [-6.65, 2.73, 4.97], metal);
  for (let index = 0; index < 7; index++) {
    const z = 2.18 + index * 0.91;
    box("montante metálico del altillo", [0.055, 1, 0.055], [-6.18, 2.91, z - 0.45], metal);
    raisedBarrel(-6.62, 3.025, z, "x", 0.54);
    verticalBottle(-6.19, 2.52, z, index);
    verticalBottle(-6.19, 2.52, z + 0.34, index + 1);
  }
  box("cuerpo de nevera de madera", [0.68, 2.12, 1.5], [-6.55, 1.06, 3.27], darkWood);
  for (const y of [0.43, 1.04, 1.67]) {
    box("puerta de la nevera", [0.08, 0.54, 1.28], [-6.17, y, 3.27], oak);
    box("tirador oscuro de la nevera", [0.11, 0.055, 0.23], [-6.1, y + 0.13, 3.31], metal);
  }

  function wineRack(x: number, z: number, rackWidth: number) {
    const rows = 6;
    const columns = 5;
    const cell = rackWidth / columns;
    const rack = box("trasera de botellero", [rackWidth, 2.66, 0.37], [x, 1.33, z], darkWood);
    setWalkCollider(rack.clone("colisión del botellero", null, true));
    for (let row = 0; row <= rows; row++) {
      box("balda de botellero", [rackWidth, 0.035, 0.4], [x, 0.07 + row * 0.42, z - 0.18], shelf);
    }
    for (let column = 0; column <= columns; column++) {
      box("divisor de botellero", [0.045, 2.54, 0.4], [x - rackWidth / 2 + column * cell, 1.34, z - 0.18], shelf);
    }
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const left = x - rackWidth / 2 + column * cell;
        if (row > 3) {
          for (let bottle = 1; bottle <= 4; bottle++) {
            verticalBottle(left + bottle * cell / 5, 0.1 + row * 0.42, z - 0.31, row + column + bottle);
          }
        } else {
          for (let bottle = 1; bottle <= 4; bottle++) {
            const mesh = cylinder("botella en horizontal", 0.102, 0.31,
              [left + bottle * cell / 5, 0.15 + row * 0.42 + (bottle % 2) * 0.075, z - 0.32],
              bottleMaterials[(column + bottle) % 3]);
            mesh.rotation.x = Math.PI / 2;
          }
        }
      }
    }
  }

  // Inferred passage between the shopfront room and the older rear section.
  box("dintel del paso a la bodega original", [width, 0.66, 0.38], [center, 3.13, 8.5], cream);
  wineRack(-4.37, 8.52, 4.7);
  for (const [x, y] of [[-5.8, 3.02], [-4.85, 3.02], [-3.9, 3.02], [-2.95, 3.02]]) {
    raisedBarrel(x, y, 8.33, "z", 0.61);
  }
  box("pilar del paso interior", [0.47, 2.88, 0.5], [-1.77, 1.44, 8.5], cream, true);
  wineRack(-4.75, 14.45, 4.6);
  for (const x of [-1.45, -0.47, 0.51, 1.48]) {
    raisedBarrel(x, 1.27, 14.2, "z", 0.84);
    box("soporte de bota de vino", [0.86, 0.11, 0.62], [x, 0.8, 14.12], darkWood);
  }

  for (const [x, z] of [[-1.42, 2.76], [1.17, 4.84], [-1.83, 6.62], [-3.1, 11.18], [1.05, 11.92]]) {
    cylinder("mesa de barril", 0.77, 0.92, [x, 0.46, z], stave, 0.7);
    cylinder("tablero de mesa de barril", 0.79, 0.067, [x, 0.927, z], oak);
    for (const y of [0.17, 0.37, 0.74]) {
      cylinder("aro del barril de mesa", 0.779 - y * 0.04, 0.056, [x, y, z], silver);
    }
    setWalkCollider(cylinder("colisión de mesa", 0.79, 1, [x, 0.5, z], oak));
    for (const offset of [-0.56, 0.61]) {
      cylinder("asiento redondo", 0.35, 0.053, [x, 0.68, z + offset], metal);
      for (const dx of [-0.11, 0.11]) {
        for (const dz of [-0.11, 0.11]) {
          cylinder("pata de taburete", 0.027, 0.65, [x + dx, 0.325, z + offset + dz], metal);
        }
      }
      setWalkCollider(cylinder("colisión de taburete", 0.37, 1, [x, 0.5, z + offset], metal));
    }
  }

  for (const z of [2.7, 5.4, 8.0, 11.35, 13.3]) {
    const x = z < 9 ? -2.35 : -2.6;
    cylinder("cable de lámpara", 0.023, 0.69, [x, 3.07, z], metal);
    cylinder("pantalla industrial", 0.34, 0.21, [x, 2.67, z], gray, 0.13);
    cylinder("interior iluminado", 0.28, 0.025, [x, 2.56, z], light);
    const bulb = new PointLight("luz de sala", new Vector3(x, 2.47, z), scene);
    bulb.diffuse = Color3.FromHexString("#FFDEB5");
    bulb.intensity = 0.21;
    bulb.range = 5.5;
  }
  sign("pizarra del mostrador", ["VINS · VERMUT", "A GRANEL"], 1.11, 0.57,
    [-5.4, 1.98, 8.02], "#E9DEBD", "#363731", "bold 63px sans-serif");
}
