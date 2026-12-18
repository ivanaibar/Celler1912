import type { Material } from "@babylonjs/core/Materials/material";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import type { Scene } from "@babylonjs/core/scene";

type Point = [number, number, number];

export function createGeometry(scene: Scene) {
  function material(name: string, color: string) {
    const surface = new StandardMaterial(name, scene);
    surface.diffuseColor = Color3.FromHexString(color);
    surface.specularColor = Color3.Black();
    return surface;
  }

  function box(name: string, size: Point, position: Point, surface: Material, solid = false) {
    const [width, height, depth] = size;
    const mesh = CreateBox(name, { width, height, depth }, scene);
    mesh.position.set(...position);
    mesh.material = surface;
    mesh.checkCollisions = solid;
    return mesh;
  }

  function cylinder(name: string, diameter: number, height: number, position: Point, surface: Material, top = diameter) {
    const mesh = CreateCylinder(name, { diameterBottom: diameter, diameterTop: top, height, tessellation: 16 }, scene);
    mesh.position.set(...position);
    mesh.material = surface;
    return mesh;
  }

  function sign(name: string, lines: string[], width: number, height: number, position: Point, foreground: string, background: string, font = "sans-serif") {
    const texture = new DynamicTexture(name, { width: 512, height: 256 }, scene);
    texture.hasAlpha = background === "transparent";
    const context = texture.getContext() as CanvasRenderingContext2D;
    context.fillStyle = background;
    context.fillRect(0, 0, 512, 256);
    context.fillStyle = foreground;
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "middle";
    for (const [index, line] of lines.entries()) {
      context.fillText(line, 256, (index + 0.5) * 256 / lines.length, 476);
    }
    texture.update();
    const surface = material(name, "#FFFFFF");
    surface.diffuseTexture = texture;
    surface.emissiveColor.set(0.17, 0.16, 0.14);
    surface.useAlphaFromDiffuseTexture = texture.hasAlpha;
    const mesh = CreatePlane(name, { width, height }, scene);
    mesh.position.set(...position);
    mesh.material = surface;
    return mesh;
  }

  function tiledGround(
    name: string, size: [number, number], position: Point, tileSize: [number, number],
    columns: number, rows: number, colors: string[], mortar: string, stagger = false,
  ) {
    const [width, height] = size;
    const texture = new DynamicTexture(name, { width: 256, height: 256 }, scene, true);
    const context = texture.getContext();
    context.fillStyle = mortar;
    context.fillRect(0, 0, 256, 256);
    const w = 256 / columns;
    const h = 256 / rows;
    for (let row = 0; row < rows; row++) {
      const offset = stagger && row % 2 ? w / 2 : 0;
      for (let column = -1; column < columns; column++) {
        const color = colors[((column + columns) * 7 + row * 11 + row * column) % colors.length];
        context.fillStyle = color;
        const x = column * w + offset;
        context.fillRect(x + 1, row * h + 1, w - 2, h - 2);
        context.fillStyle = "rgba(255,255,255,0.12)";
        context.fillRect(x + 1, row * h + 1, w - 2, 1);
      }
    }
    texture.uScale = width / (columns * tileSize[0]);
    texture.vScale = height / (rows * tileSize[1]);
    texture.wrapU = Texture.WRAP_ADDRESSMODE;
    texture.wrapV = Texture.WRAP_ADDRESSMODE;
    texture.update();
    const surface = material(name, "#FFFFFF");
    surface.diffuseTexture = texture;
    const mesh = CreateGround(name, { width, height }, scene);
    mesh.position.set(...position);
    mesh.material = surface;
  }

  return { material, box, cylinder, sign, tiledGround };
}

export type Geometry = ReturnType<typeof createGeometry>;
