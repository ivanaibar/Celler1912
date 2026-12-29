import { expect, test } from "@playwright/test";
import { createCrowd, type CrowdLayout } from "../src/visit/crowd";

const layout: CrowdLayout = {
  entrance: [{ x: 0, z: -1 }, { x: 0, z: 0 }],
  exit: [{ x: 0, z: 0 }, { x: 0.4, z: 0 }, { x: 0.4, z: -1 }],
  places: [
    { kind: "bar", route: [{ x: -0.5, z: 0 }], yaw: Math.PI },
    { kind: "seat", route: [{ x: 0.5, z: 0 }], yaw: 0 },
  ],
};

test("los clientes entran, reservan primero el asiento y ocupan la barra cuando está lleno", () => {
  const crowd = createCrowd(layout, () => 0);
  expect(crowd.update(500)).toEqual([]);
  expect(crowd.update(600)).toEqual([
    expect.objectContaining({ id: 0, x: 0, phase: "walking" }),
  ]);
  expect(crowd.update(5_000)).toEqual([
    { id: 0, x: 0.5, z: 0, yaw: 0, phase: "seated" },
    { id: 1, x: -0.5, z: 0, yaw: Math.PI, phase: "standing" },
  ]);
});

test("los clientes salen por el recorrido de salida y dejan libres las plazas", () => {
  const crowd = createCrowd(layout, () => 0);
  expect(crowd.update(27_600)).toContainEqual(
    expect.objectContaining({ id: 0, x: 0.4, phase: "walking" }),
  );
  expect(crowd.update(3_000)).toContainEqual(
    expect.objectContaining({ id: 2, x: 0.5, phase: "sitting" }),
  );
  expect(crowd.update(0).some(({ id }) => id === 0 || id === 1)).toBe(false);
});

test("el cliente se sienta y se levanta en el mismo taburete antes de caminar hacia la salida", () => {
  const crowd = createCrowd(layout, () => 0);
  const customer = (elapsed: number) => crowd.update(elapsed).find(({ id }) => id === 0);
  const seat = { x: 0.5, z: 0, yaw: 0 };

  expect(customer(1_900)).toMatchObject({ ...seat, phase: "sitting" });
  expect(customer(1_050)).toMatchObject({ ...seat, phase: "seated" });
  expect(customer(23_000)).toMatchObject({ ...seat, phase: "rising" });
  expect(customer(1_000)).toMatchObject({ phase: "walking" });
});

test("la duración varía al inyectar azar y el movimiento admite distintos intervalos de actualización", () => {
  const shortStay = createCrowd(layout, () => 0);
  const longStay = createCrowd(layout, () => 0.99);
  expect(shortStay.update(32_000).some(({ id }) => id === 0)).toBe(false);
  expect(longStay.update(32_000)).toContainEqual(expect.objectContaining({ id: 0, phase: "seated" }));

  const incremental = createCrowd(layout, () => 0.42);
  const batched = createCrowd(layout, () => 0.42);
  for (let frame = 0; frame < 60; frame++) incremental.update(1_000);
  expect(incremental.update(0)).toEqual(batched.update(60_000));
});
