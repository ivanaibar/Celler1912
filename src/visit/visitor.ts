import { lookOrientation, walkingOffset, type GroundVector, type Orientation } from "./navigation";

export interface VisitorCamera {
  readOrientation(): Orientation;
  orient(orientation: Orientation): void;
  move(offset: GroundVector): void;
}

export interface VisitorInput {
  look(deltaX: number, deltaY: number): void;
  walk(x: number, z: number, elapsedMilliseconds: number): void;
}

export function createVisitor(camera: VisitorCamera): VisitorInput {
  return {
    look(deltaX, deltaY) {
      camera.orient(lookOrientation(camera.readOrientation(), deltaX, deltaY));
    },
    walk(x, z, elapsedMilliseconds) {
      camera.move(walkingOffset(x, z, camera.readOrientation().yaw, elapsedMilliseconds));
    },
  };
}
