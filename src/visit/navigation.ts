import { cellerLayout, interiorFootprint } from "./celler-layout";

const walkSpeed = 3.2;
const lookSensitivity = 0.003;
const maximumPitch = 1.35;

export interface GroundVector {
  x: number;
  z: number;
}

export interface Orientation {
  yaw: number;
  pitch: number;
}

export function walkingOffset(x: number, z: number, yaw: number, elapsedMilliseconds: number): GroundVector {
  const step = walkSpeed * Math.min(elapsedMilliseconds, 50) / 1000 / Math.max(1, Math.hypot(x, z));
  const cosine = Math.cos(yaw);
  const sine = Math.sin(yaw);
  return {
    x: (x * cosine + z * sine) * step,
    z: (z * cosine - x * sine) * step,
  };
}

export function lookOrientation({ yaw, pitch }: Orientation, deltaX: number, deltaY: number): Orientation {
  return {
    yaw: yaw + deltaX * lookSensitivity,
    pitch: Math.max(-maximumPitch, Math.min(maximumPitch, pitch + deltaY * lookSensitivity)),
  };
}

export function visitZone({ x, z }: GroundVector): "interior" | "street" {
  const inside = z > cellerLayout.entrance && interiorFootprint.some(([left, right, start, end]) =>
    x >= left && x <= right && z >= start && z <= end);
  return inside ? "interior" : "street";
}
