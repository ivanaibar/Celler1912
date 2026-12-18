import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { CreateTube } from "@babylonjs/core/Meshes/Builders/tubeBuilder";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import { cellerLayout, streetLayout } from "../visit/celler-layout";
import type { Geometry } from "./geometry";

export function buildStreet(scene: Scene, geometry: Geometry) {
  const { material, box, cylinder, sign, tiledGround } = geometry;
  const { left, right, doorHalfWidth, ceiling } = cellerLayout;
  const { curb, oppositeCurb, oppositeFront } = streetLayout;
  const salmon = material("estuco salmón", "#CC967D");
  const trim = material("piedra clara de los marcos", "#DBCDC0");
  const stone = material("zócalo de piedra", "#A99888");
  const dark = material("metal oscuro", "#393530");
  const walnut = material("marco de madera", "#543829");
  const window = material("reflejo oscuro del cristal", "#474340");
  const frost = material("vinilo translúcido", "#A49C90");
  const brick = material("ladrillo de la fachada opuesta", "#926953");
  const bark = material("corteza", "#736250");
  const green = material("copa de árbol", "#626B40");
  const foliage = material("hojas iluminadas", "#7D8451");
  const paving = ["#ADA89D", "#B6AFA4", "#A29F94", "#C0B9AA", "#A7A397"];

  tiledGround("adoquines del carrer Major", [41, curb - oppositeCurb], [-4, -0.035, (curb + oppositeCurb) / 2], [0.24, 0.13], 8, 8,
    ["#73716A", "#827F78", "#8E8980", "#5F5E58", "#797871"], "#55534C", true);
  tiledGround("acera del Celler", [22.1, -curb], [(right - 20) / 2, 0, curb / 2], [0.32, 0.32], 4, 4, paving, "#746F66");
  tiledGround("acera de enfrente", [41, oppositeCurb - oppositeFront], [-4, 0, (oppositeCurb + oppositeFront) / 2],
    [0.32, 0.32], 4, 4, paving, "#746F66");
  tiledGround("pavimento de Sant Roc", [12.5, 23], [8.35, 0, 6.84], [0.52, 0.52], 5, 5, paving, "#716E67");
  box("bordillo de Major", [22.1, 0.12, 0.11], [(right - 20) / 2, -0.055, curb], stone);
  box("bordillo de enfrente", [41, 0.12, 0.11], [-4, -0.055, oppositeCurb], stone);

  for (const x of [-18, -15.1, -12.2, -9.3, -6.4, -3.5, 1.35]) {
    cylinder("bolardo negro", 0.09, 0.76, [x, 0.38, curb + 0.14], dark);
    cylinder("banda de bolardo", 0.096, 0.045, [x, 0.67, curb + 0.14], trim);
  }

  const facadeEdge = 0.18;
  function wallBetween(from: number, to: number) {
    box("paño de fachada", [to - from, ceiling, 0.32], [(from + to) / 2, ceiling / 2, 0], salmon, true);
    box("zócalo de fachada", [to - from, 0.19, 0.035], [(from + to) / 2, 0.095, -facadeEdge], stone);
  }

  let previous = left;
  for (const x of [-5.95, -4.04, -2.12]) {
    const half = 0.66;
    wallBetween(previous, x - half);
    box("fondo de escaparate", [half * 2, 2.72, 0.26], [x, 1.36, 0], window, true);
    box("banda mate del escaparate", [1.2, 0.84, 0.012], [x, 1.15, -0.143], frost);
    box("dintel del escaparate", [half * 2, ceiling - 2.72, 0.32], [x, (ceiling + 2.72) / 2, 0], salmon);
    for (const side of [-1, 1]) {
      box("jamba clara", [0.13, 2.82, 0.12], [x + side * half, 1.41, -0.18], trim);
    }
    box("dintel claro", [1.46, 0.14, 0.12], [x, 2.8, -0.18], trim);
    previous = x + half;
  }
  wallBetween(previous, -doorHalfWidth);
  wallBetween(doorHalfWidth, right);
  box("dintel de entrada", [doorHalfWidth * 2, ceiling - 3.02, 0.34], [0, (ceiling + 3.02) / 2, 0], salmon, true);
  box("montante superior de madera", [1.94, 0.12, 0.23], [0, 2.28, 0], walnut);
  box("vidrio superior", [1.85, 0.67, 0.09], [0, 2.67, -0.04], window);
  for (const side of [-1, 1]) {
    box("cerco claro de entrada", [0.15, 3.02, 0.14], [side * doorHalfWidth, 1.51, -0.19], trim);
  }
  box("dintel claro de entrada", [2.12, 0.16, 0.14], [0, 3.01, -0.19], trim);
  // Open the left leaf to leave the passage free while keeping the dark timber frame.
  box("canto de la puerta abierta", [0.095, 2.25, 0.84], [-0.86, 1.13, 0.64], walnut, true);
  box("tirador de latón", [0.12, 0.39, 0.05], [-0.79, 1.11, 0.99], trim);
  sign("rótulo del cristal", ["Celler", "1912"], 0.95, 0.53, [0, 2.67, -0.099], "#F6EDE0", "transparent", "italic bold 118px Georgia");
  sign("número 55", ["55"], 0.19, 0.16, [-1.23, 2.11, -0.17], "#344248", "#E6DED3", "bold 151px sans-serif");
  sign("placa de la calle Major", ["CARRER", "MAJOR"], 0.55, 0.32, [1.56, 2.18, -0.17], "#3D4142", "#EFE3D0", "bold 78px sans-serif");

  box("planta superior del inmueble", [right - left, 5.2, 1.8], [(left + right) / 2, 6.05, 0.73], salmon, true);
  box("moldura inferior de fachada", [right - left + 0.15, 0.16, 0.46], [(left + right) / 2, 3.59, -0.14], trim);
  for (const x of [-5.86, -3.19, -0.38]) {
    box("ventanal superior", [1.54, 2.12, 0.11], [x, 4.93, -0.23], window);
    box("balcón de piedra", [1.95, 0.19, 0.66], [x, 3.97, -0.43], trim);
    box("pasamanos de balcón", [1.85, 0.06, 0.05], [x, 4.91, -0.75], dark);
    for (let rail = -6; rail <= 6; rail++) {
      box("barrote", [0.025, 0.86, 0.03], [x + rail * 0.14, 4.46, -0.75], dark);
    }
  }

  for (const [x, width, height, surface] of [
    [-16, 8.5, 7.7, brick], [-10.2, 5, 8.8, trim], [-14.7, 9.2, 7.9, stone], [1.2, 9.2, 8, trim],
  ] as const) {
    const opposite = x === -14.7 || x === 1.2;
    const z = opposite ? oppositeFront - 1.8 : 1.8;
    box("edificio del carrer Major", [width, height, 3.6], [x, height / 2, z], surface, true);
    for (const offset of [-width * 0.3, width * 0.3]) {
      for (const y of [2.15, 4.5, 6.6]) {
        box("hueco de edificio vecino", [0.95, 1.37, 0.08], [x + offset, y, opposite ? oppositeFront + 0.04 : -0.04], window);
      }
    }
  }

  // Pointed brick arches and the patterned band observed opposite number 55.
  box("cuerpo de fachada de ladrillo", [5.1, 7.4, 0.34], [-4.3, 3.7, oppositeFront - 0.17], brick, true);
  const ceramic = material("cerámica de fachada", "#65717E");
  const ceramicAccent = material("detalle de cerámica", "#A9925B");
  box("friso cerámico", [5.08, 0.42, 0.07], [-4.3, 3.57, oppositeFront + 0.025], ceramic);
  for (let index = 0; index < 19; index++) {
    const diamond = box("detalle del friso", [0.11, 0.11, 0.012], [-6.65 + index * 0.26, 3.57, oppositeFront + 0.064], ceramicAccent);
    diamond.rotation.z = Math.PI / 4;
  }
  for (const x of [-5.55, -3.02]) {
    box("portón oscuro", [1.49, 2.09, 0.03], [x, 1.06, oppositeFront + 0.035], dark);
    for (const direction of [-1, 1]) {
      const path = Array.from({ length: 10 }, (_, index) => {
        const t = index / 9;
        return new Vector3(x + direction * 0.86 * Math.cos(t * Math.PI / 2), 1.65 + t * 1.27, oppositeFront + 0.077);
      });
      const arch = CreateTube("arco apuntado", { path, radius: 0.085, tessellation: 6 }, scene);
      arch.material = stone;
      box("jamba del arco", [0.17, 1.65, 0.13], [x + direction * 0.86, 0.825, oppositeFront + 0.071], stone);
    }
    box("balconera de ladrillo", [0.91, 1.63, 0.05], [x, 5.17, oppositeFront + 0.046], dark);
    box("vierteaguas superior", [1.23, 0.12, 0.21], [x, 4.29, oppositeFront + 0.07], stone);
  }

  for (const z of [1.5, 7.0, 13]) {
    cylinder("tronco de Sant Roc", 0.37, 3.5, [6.45, 1.75, z], bark, 0.22).checkCollisions = true;
    for (const [dx, height, dz, diameter] of [[0, 4.1, 0, 3], [0.9, 3.7, 0.25, 1.8], [-0.95, 3.9, -0.2, 2.1]]) {
      const crown = CreateSphere("copa", { diameter, segments: 7 }, scene);
      crown.position.set(6.45 + dx, height, z + dz);
      crown.scaling.y = 0.76;
      crown.material = dx > 0 ? foliage : green;
    }
  }
  for (const z of [1.6, 6.1]) {
    for (const shift of [-0.72, 0.72]) box("pata de banco", [0.09, 0.47, 0.42], [5.1 + shift, 0.235, z], dark);
    box("asiento de banco", [1.76, 0.09, 0.43], [5.1, 0.46, z], walnut);
    box("respaldo de banco", [1.76, 0.24, 0.065], [5.1, 0.67, z + 0.2], walnut);
  }

  // The apartment block closes the view behind the trees on Sant Roc.
  box("edificio del lado de la plaza", [4.5, 8.5, 14.5], [15.05, 4.25, 8.8], brick, true);
  box("soportal de la plaza", [1.12, 0.24, 14.6], [12.4, 3.14, 8.8], trim);
  for (const z of [2.4, 5.5, 8.6, 11.7, 14.8]) {
    box("pilar del edificio de la plaza", [0.42, 3.12, 0.42], [12.08, 1.56, z], trim);
    box("hueco del soportal", [0.08, 2.45, 1.8], [12.75, 1.225, z + 1.3], window);
    for (const y of [4.35, 6.75]) {
      box("ventana hacia la plaza", [0.11, 1.44, 1.68], [12.75, y, z], window);
      box("balcón sobre la plaza", [0.89, 0.16, 2.1], [12.41, y - 0.79, z], trim);
      box("barandilla hacia la plaza", [0.05, 0.73, 1.98], [12.01, y - 0.35, z], dark);
    }
  }
  for (const [position, size] of [
    [[-21, 1.2, -3.1], [0.3, 2.4, 7]], [[14.5, 1.2, 7.6], [0.3, 2.4, 23]],
    [[7.8, 1.2, 18.3], [13.5, 2.4, 0.3]], [[8.9, 1.2, -6.32], [13.6, 2.4, 0.18]],
  ] as const) {
    box("límite del recorrido", [...size], [...position], dark, true).isVisible = false;
  }
}
