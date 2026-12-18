import { expect, test } from "@playwright/test";
import { lookOrientation, visitZone, walkingOffset } from "../src/visit/navigation";

test("la marcha diagonal y los fotogramas lentos respetan el límite de velocidad", () => {
  const offset = walkingOffset(1, 1, Math.PI / 2, 200);
  expect(Math.hypot(offset.x, offset.z)).toBeCloseTo(0.16);
  expect(offset.x).toBeGreaterThan(0);
  expect(offset.z).toBeLessThan(0);
});

test("el giro limita la inclinación y permite mirar a ambos lados", () => {
  expect(lookOrientation({ yaw: 0, pitch: 0 }, 100, -1_000)).toEqual({ yaw: 0.3, pitch: -1.35 });
  expect(lookOrientation({ yaw: 0, pitch: 0 }, -100, 1_000)).toEqual({ yaw: -0.3, pitch: 1.35 });
});

test("la zona cambia al atravesar la entrada dentro de los límites del local", () => {
  expect(visitZone({ x: 0, z: 0 })).toBe("street");
  expect(visitZone({ x: 0, z: 0.2 })).toBe("interior");
  expect(visitZone({ x: -6, z: 5 })).toBe("interior");
  expect(visitZone({ x: -6, z: 9 })).toBe("street");
  expect(visitZone({ x: 0, z: 8 })).toBe("interior");
  expect(visitZone({ x: -4.7, z: 14 })).toBe("interior");
  expect(visitZone({ x: -3, z: 12.4 })).toBe("interior");
  expect(visitZone({ x: 2.2, z: 5 })).toBe("street");
  expect(visitZone({ x: -3, z: 15 })).toBe("street");
});
