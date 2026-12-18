import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera.js";
import "@babylonjs/core/Collisions/collisionCoordinator.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";
import type { Mesh } from "@babylonjs/core/Meshes/mesh.js";
import type { Scene } from "@babylonjs/core/scene.js";
import type { VisitorCamera } from "./visit/visitor";

const eyeHeight = 1.65;
const colliderHeight = 2.4;

export function setWalkCollider(mesh: Mesh) {
  // Extend a centred box or cylinder across the player's height for a side-on collision.
  mesh.scaling.y = colliderHeight / (2 * mesh.getBoundingInfo().boundingBox.extendSize.y);
  mesh.position.y = colliderHeight / 2;
  mesh.isVisible = false;
  mesh.checkCollisions = true;
}

export function createWalkCamera(scene: Scene) {
  const camera = new FreeCamera("visitante", new Vector3(0, eyeHeight, -5.8), scene);
  camera.rotation.x = 0.045;
  camera.fov = 0.95;
  camera.minZ = 0.06;
  camera.maxZ = 65;
  camera.inertia = 0;
  camera.checkCollisions = true;
  camera.ellipsoid.set(0.3, 0.81, 0.3);
  // The collision response can lift or lower the ellipsoid at a mesh edge.
  // This route is flat, so only keep the horizontal displacement.
  camera.onCollide = () => {
    camera.position.y = eyeHeight;
  };
  return camera;
}

export function bindWalkCamera(camera: FreeCamera): VisitorCamera {
  return {
    readOrientation() {
      return { pitch: camera.rotation.x, yaw: camera.rotation.y };
    },
    orient({ pitch, yaw }) {
      camera.rotation.x = pitch;
      camera.rotation.y = yaw;
    },
    move({ x, z }) {
      camera.cameraDirection.set(x, 0, z);
    },
  };
}
