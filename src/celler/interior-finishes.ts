import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Scene } from "@babylonjs/core/scene";
import floorColor from "../assets/interior/baldosa-color.webp";
import floorNormal from "../assets/interior/baldosa-normal.webp";
import floorArm from "../assets/interior/baldosa-arm.webp";
import oakColor from "../assets/interior/madera-barnizada-color.webp";
import oakNormal from "../assets/interior/madera-barnizada-normal.webp";
import oakArm from "../assets/interior/madera-barnizada-arm.webp";
import cabinetColor from "../assets/interior/madera-oscura-color.webp";
import cabinetNormal from "../assets/interior/madera-oscura-normal.webp";
import cabinetArm from "../assets/interior/madera-oscura-arm.webp";

interface SurfaceMaps {
  color: Texture;
  normal: Texture;
  arm: Texture;
}

export function createInteriorFinishes(scene: Scene) {
  function loadMaps(colorUrl: string, normalUrl: string, armUrl: string, relief: number): SurfaceMaps {
    const color = new Texture(colorUrl, scene);
    const normal = new Texture(normalUrl, scene);
    const arm = new Texture(armUrl, scene);
    normal.gammaSpace = arm.gammaSpace = false;
    normal.level = relief;
    return { color, normal, arm };
  }

  function finish(name: string, tint: string, roughness: number, metalness = 0, maps?: SurfaceMaps) {
    const surface = new PBRMaterial(name, scene);
    surface.albedoColor = Color3.FromHexString(tint).toLinearSpace();
    surface.roughness = roughness;
    surface.metallic = metalness;
    if (maps) {
      surface.albedoTexture = maps.color;
      surface.bumpTexture = maps.normal;
      surface.metallicTexture = maps.arm;
      // Poly Haven packs occlusion, roughness and metalness into RGB.
      surface.useAmbientOcclusionFromMetallicTextureRed = true;
      surface.useRoughnessFromMetallicTextureGreen = true;
      surface.useRoughnessFromMetallicTextureAlpha = false;
      surface.useMetallnessFromMetallicTextureBlue = true;
    }
    return surface;
  }

  const timber = loadMaps(oakColor, oakNormal, oakArm, 0.62);
  const agedWood = loadMaps(cabinetColor, cabinetNormal, cabinetArm, 0.56);
  const ceramic = loadMaps(floorColor, floorNormal, floorArm, 0.68);
  return {
    oak: finish("madera barnizada de la barra y las mesas", "#FFFFFF", 0.7, 0, timber),
    cabinet: finish("madera oscura con desgaste", "#F8E9DB", 0.93, 0, agedWood),
    staves: finish("duelas de roble", "#DFD5CA", 0.94, 0, timber),
    barrelHead: finish("tablas de los fondos de bota", "#F1DFCB", 0.9, 0, timber),
    floor: finish("baldosa cerámica desgastada", "#FFF4E4", 0.9, 0, ceramic),
    plaster: finish("pared pintada de la sala", "#DDD9D0", 0.96),
    windowRecess: finish("revoco del ventanal", "#CBA891", 0.94),
    ceiling: finish("techo gris claro", "#D7D6D1", 0.94),
    iron: finish("hierro pintado de los taburetes", "#48413C", 0.58, 0.22),
    seat: finish("asiento redondo oscuro", "#473D35", 0.71),
    zinc: finish("flejes de metal envejecidos", "#92918A", 0.52, 0.58),
    counter: finish("panel gris mate de la barra", "#666769", 0.72),
  };
}
