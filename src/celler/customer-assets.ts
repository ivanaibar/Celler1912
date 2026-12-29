import { RawTexture } from "@babylonjs/core/Materials/Textures/rawTexture.js";
import { Texture } from "@babylonjs/core/Materials/Textures/texture.js";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial.js";
import { Color3 } from "@babylonjs/core/Maths/math.color.js";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder.js";
import { Mesh } from "@babylonjs/core/Meshes/mesh.js";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData.js";
import type { Scene } from "@babylonjs/core/scene.js";

// Each section describes the actual width and depth at a height in metres.
type Section = [height: number, halfWidth: number, halfDepth: number, centerZ?: number, frontRelief?: number];
type Point = [number, number, number];

export function createCustomerAssets(scene: Scene) {
  const weaveSize = 32;
  const pixels = new Uint8Array(weaveSize * weaveSize * 4);
  for (let y = 0; y < weaveSize; y++) {
    for (let x = 0; x < weaveSize; x++) {
      const offset = (y * weaveSize + x) * 4;
      const fiber = (x + (y % 4) * 2) % 8 < 4 ? 1 : -1;
      const shade = 246 + fiber * 6 + ((x * 19 + y * 31) % 7) - 3;
      pixels.set([shade, shade, shade, 255], offset);
    }
  }
  const weave = RawTexture.CreateRGBATexture(pixels, weaveSize, weaveSize, scene, true, false,
    Texture.TRILINEAR_SAMPLINGMODE);
  weave.name = "trama de tela";
  weave.uScale = 4;
  weave.vScale = 4;

  function surface(name: string, color: string) {
    const material = new StandardMaterial(name, scene);
    material.diffuseColor = Color3.FromHexString(color);
    material.specularColor.set(0.055, 0.05, 0.045);
    return material;
  }

  function profile(name: string, sections: Section[], sides = 12, shape = 1): Mesh {
    const positions: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];
    const stride = sides + 1;
    const minY = sections[0][0];
    const height = sections[sections.length - 1][0] - minY;
    for (const [y, width, depth, center = 0, frontRelief = 0] of sections) {
      for (let side = 0; side <= sides; side++) {
        const angle = Math.PI + side / sides * 2 * Math.PI;
        const x = Math.sin(angle);
        const z = Math.cos(angle);
        positions.push(width * Math.sign(x) * Math.abs(x) ** shape, y,
          center + depth * Math.sign(z) * Math.abs(z) ** shape + frontRelief * Math.max(0, z) ** 28);
        uvs.push(side / sides, (y - minY) / height);
      }
    }
    for (let level = 0; level < sections.length - 1; level++) {
      for (let side = 0; side < sides; side++) {
        const here = level * stride + side;
        const next = here + 1;
        indices.push(here, here + stride, next, next, here + stride, next + stride);
      }
    }
    const last = (sections.length - 1) * stride;
    for (let side = 1; side < sides - 1; side++) {
      indices.push(0, side, side + 1, last, last + side + 1, last + side);
    }
    const vertices = new VertexData();
    vertices.positions = positions;
    vertices.indices = indices;
    vertices.uvs = uvs;
    const normals: number[] = [];
    VertexData.ComputeNormals(positions, indices, normals);
    // Duplicate the rear UV edge for wrapping and use one normal on both sides.
    for (let level = 0; level < sections.length; level++) {
      const first = level * stride * 3;
      const end = first + sides * 3;
      for (let axis = 0; axis < 3; axis++) {
        const mean = (normals[first + axis] + normals[end + axis]) / 2;
        normals[first + axis] = mean;
        normals[end + axis] = mean;
      }
    }
    vertices.normals = normals;
    const mesh = new Mesh(name, scene);
    vertices.applyToMesh(mesh);
    return mesh;
  }

  function ellipsoid(name: string, at: Point, size: Point, tilt = 0) {
    const mesh = CreateSphere(name, { diameter: 1, segments: 6 }, scene);
    mesh.position.set(...at);
    mesh.scaling.set(...size);
    mesh.rotation.z = tilt;
    mesh.bakeCurrentTransformIntoVertices();
    return mesh;
  }

  function pattern(name: string, material: StandardMaterial, ...parts: Mesh[]) {
    const mesh = parts.length === 1 ? parts[0] : Mesh.MergeMeshes(parts, true)!;
    mesh.name = name;
    mesh.material = material;
    mesh.isVisible = false;
    mesh.isPickable = false;
    return mesh;
  }

  const tops = [
    { cloth: "#4F676A", trim: "#34474A", width: 1 },
    { cloth: "#895F53", trim: "#61413A", width: 0.95 },
    { cloth: "#68705A", trim: "#444C3D", width: 1.07 },
    { cloth: "#5B6176", trim: "#414656", width: 0.97 },
    { cloth: "#796F60", trim: "#585044", width: 1.03 },
  ].map(({ cloth, trim, width }, index) => {
    const fabric = surface("tejido", cloth);
    fabric.diffuseTexture = weave;
    const edging = surface("acabado del tejido", trim);
    const zipped = index % 2 === 0;
    const jacket = profile("prenda", [
      [-.055, .124, .096, -.007], [-.029, .139, .104, -.008],
      [.115, .142, .102, -.01], [.264, .151, .112, -.001],
      [.366, .181, .116, -.008], [.421, .163, .103, -.012],
      [.464, .083, .077, -.014], [.473, .045, .045, -.012],
    ], 16, .79);
    const trimParts = [
      profile("cuello de la prenda", [[.449, .077, .074, -.013], [.49, .057, .055, -.008]], 14),
    ];
    if (zipped) {
      trimParts.push(
        ellipsoid("cremallera", [0, .261, .113], [.009, .325, .008]),
        ellipsoid("tirador", [0, .394, .117], [.014, .029, .009]),
        ellipsoid("borde del bolsillo", [.089, .198, .099], [.055, .008, .015], .28),
      );
    }
    return {
      width,
      body: pattern("prenda", fabric, jacket),
      trim: pattern("costuras y cuello", edging, ...trimParts),
      upperArm: pattern("manga", fabric, profile("manga", [
        [-.245, .044, .049], [-.196, .05, .051], [-.087, .054, .057], [-.02, .055, .056], [.035, .031, .032],
      ])),
      lowerArm: pattern("antebrazo", fabric, profile("antebrazo", [
        [-.227, .034, .032], [-.193, .036, .037], [-.167, .039, .035], [-.103, .043, .043], [.023, .044, .049],
      ])),
    };
  });

  const skins = ["#D8AE91", "#AC7C60", "#805743", "#BC8972"].map((color) => {
    const skin = surface("piel", color);
    const lips = surface("labios", color);
    lips.diffuseColor.scaleInPlace(.7);
    return {
      face: pattern("rostro", skin, profile("contorno facial", [
        [-.108, .03, .028, .028], [-.089, .055, .056, .013], [-.061, .067, .066, .008],
        [-.044, .073, .072, .008], [-.035, .075, .074, .008, .005], [-.027, .076, .075, .007, .023],
        [-.018, .079, .077, .004, .023], [.004, .079, .077, .002, .013],
        [.024, .077, .079, 0, .003], [.064, .074, .076, -.005],
        [.092, .058, .061, -.009], [.108, .021, .023, -.011],
      ], 28, .87), ...[-1, 1].map((side) =>
        ellipsoid("oreja", [side * .077, -.017, -.005], [.02, .049, .031], side * -.15))),
      neck: pattern("cuello", skin, ellipsoid("cuello", [0, .505, 0], [.084, .135, .083])),
      hand: pattern("mano", skin, ellipsoid("palma", [0, -.015, 0], [.061, .082, .043]),
        ellipsoid("pulgar", [-.024, -.015, .014], [.024, .047, .026], -.32)),
      lips: pattern("labios", lips,
        ellipsoid("labios", [0, -.063, .073], [.039, .008, .011])),
    };
  });
  const hair = [
    { color: "#36302C", crown: .113, fringe: -.002, bun: false },
    { color: "#66462F", crown: .125, fringe: .014, bun: false },
    { color: "#8F8378", crown: .112, fringe: .027, bun: false },
    { color: "#302522", crown: .119, fringe: .011, bun: true },
  ].map(({ color, crown, fringe, bun }) => {
    const material = surface("cabello", color);
    const haircut = [
      profile("laterales del pelo", [
        [-.048, .052, .043, -.043], [-.01, .081, .048, -.039], [.034, .084, .061, -.021],
        [.067, .084, .083, -.003], [.093, .074, .075, -.01], [crown, .024, .026, -.018],
      ], 16),
      ellipsoid("mechón", [-.027, .084 - fringe, .055], [.104, .03, .048], -.34),
    ];
    if (bun) haircut.push(ellipsoid("recogido", [0, .026, -.103], [.081, .076, .075]));
    return {
      cap: pattern("peinado", material, ...haircut),
      brows: pattern("cejas y pupilas", material, ...[-1, 1].flatMap((side) => [
        ellipsoid("ceja", [side * .032, .027, .075], [.031, .006, .01], side * -.14),
        ellipsoid("pupila", [side * .031, .011, .077], [.009, .008, .005]),
      ])),
    };
  });

  const eyeWhite = pattern("ojos", surface("esclerótica", "#AB998C"), ...[-1, 1].map((side) =>
    ellipsoid("ojo", [side * .031, .011, .074], [.026, .01, .009], side * .11)));
  const trousers = ["#3E434B", "#4D5049", "#584E48"].map((color) => {
    const textile = surface("pantalones", color);
    textile.diffuseTexture = weave;
    return {
      thigh: pattern("pernera superior", textile, profile("muslo", [
        [-.413, .054, .057], [-.316, .063, .062, .009],
        [-.166, .072, .075], [-.024, .078, .088, -.009], [.046, .069, .081, -.008],
      ], 12, .91)),
      shin: pattern("pernera inferior", textile, profile("pantorrilla", [
        [-.367, .043, .045], [-.327, .048, .045, .004], [-.198, .054, .053, -.007],
        [-.118, .059, .063, -.008], [-.03, .054, .06, .005], [.026, .052, .056],
      ], 12, .91)),
    };
  });

  const shoe = pattern("zapato", surface("empeine", "#3B322D"), profile("empeine", [
    [-.074, .058, .104, .047], [-.053, .058, .103, .048],
    [-.032, .051, .094, .044], [-.005, .045, .066, .016], [.023, .037, .042, -.01],
  ], 14, .78));
  const sole = pattern("suela", surface("goma de la suela", "#302B2A"), profile("suela", [
    [-.086, .054, .101, .047], [-.076, .059, .106, .047], [-.068, .059, .106, .047],
  ], 14, .79));

  return { tops, skins, hair, eyeWhite, trousers, shoe, sole };
}
