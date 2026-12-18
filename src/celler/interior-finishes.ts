import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Scene } from "@babylonjs/core/scene";
import type { Geometry } from "./geometry";

export function createInteriorFinishes(scene: Scene, { material }: Geometry) {
  function timber(name: string, colors: readonly string[], across: boolean, varnished = false) {
    const size = 256;
    const texture = new DynamicTexture(name, { width: size, height: size }, scene, true);
    const context = texture.getContext();
    if (across) {
      context.translate(size, 0);
      context.rotate(Math.PI / 2);
    }

    // Repeatable, wavy grain and darker seams between the boards.
    const boardWidth = size / colors.length;
    for (const [index, color] of colors.entries()) {
      context.fillStyle = color;
      context.fillRect(index * boardWidth, 0, boardWidth + 1, size);
      context.fillStyle = "rgba(54, 29, 15, 0.30)";
      context.fillRect(index * boardWidth, 0, 1, size);
    }
    for (let x = 1; x < size; x += 2) {
      const phase = x * 1.37;
      context.strokeStyle = x % 5 === 0 ? "rgba(255, 227, 177, 0.13)" : "rgba(53, 26, 13, 0.10)";
      context.beginPath();
      for (let y = 0; y <= size; y += 8) {
        const grain = x + Math.sin(y / 29 + phase) * 1.8 + Math.cos(y / 67 + phase) * 1.2;
        if (y === 0) context.moveTo(grain, y);
        else context.lineTo(grain, y);
      }
      context.stroke();
    }
    texture.update();
    const surface = material(name, "#FFFFFF");
    surface.diffuseTexture = texture;
    if (varnished) {
      surface.specularColor = Color3.FromHexString("#665747");
      surface.specularPower = 36;
    }
    return surface;
  }

  return {
    oak: timber("madera barnizada de la barra y las mesas", ["#AE8757", "#B99462", "#B38A55", "#BF9A65"], true, true),
    cabinet: timber("madera oscura con veta vertical", ["#6D4D34", "#75543A", "#684A32", "#825E41"], false),
    staves: timber("duelas de roble", ["#91683D", "#A7804E", "#987045", "#AA8150", "#88623B", "#AB8250", "#9C7746", "#9E7445"], true),
    barrelHead: timber("tablas de los fondos de bota", ["#A77A4D", "#A98453", "#987244", "#B19061"], true),
    iron: material("hierro pintado de los taburetes", "#302B26"),
    seat: material("asiento redondo oscuro", "#3B322B"),
    zinc: material("flejes de metal envejecidos", "#73746F"),
    counter: material("panel gris mate de la barra", "#535456"),
  };
}
