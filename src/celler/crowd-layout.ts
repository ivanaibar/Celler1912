import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { cellerLayout, interiorFootprint } from "../visit/celler-layout";
import type { CrowdLayout, CrowdPlace, CrowdPoint } from "../visit/crowd";

export interface CrowdSeat extends CrowdPoint {
  yaw: number;
}

const hub = { x: 0, z: 0.7 };
const step = 0.1;
const clearance = 0.15;
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const barSpots: CrowdSeat[] = [
  { x: -5.23, z: 1.24, yaw: 0 },
  { x: -3.96, z: 1.24, yaw: 0 },
  { x: -2.68, z: 1.24, yaw: 0 },
  { x: -0.5, z: 3.8, yaw: -Math.PI / 2 },
];

export function createCrowdLayout(meshes: readonly AbstractMesh[], seats: readonly CrowdSeat[]): CrowdLayout {
  const obstacles = meshes.filter((mesh) => mesh.checkCollisions).flatMap((mesh) => {
    const { minimumWorld: min, maximumWorld: max, centerWorld: center } = mesh.getBoundingInfo().boundingBox;
    if (min.y >= 1.64 || max.y <= 0.15 || max.z <= 0) return [];
    const seat = mesh.name === "colisión de taburete";
    const round = seat || mesh.name === "colisión de barril";
    return [{ min, max, center, seat, radius: round ? (max.x - min.x) / 2 : 0 }];
  });

  function walkable({ x, z }: CrowdPoint, targetSeat?: CrowdSeat) {
    return interiorFootprint.some(([left, right, start, end]) =>
      x >= left && x <= right && z >= start && z <= end) &&
      !obstacles.some(({ min, max, center, seat, radius }) => {
        if (seat && targetSeat && Math.hypot(center.x - targetSeat.x, center.z - targetSeat.z) < 0.02) return false;
        if (radius) return (center.x - x) ** 2 + (center.z - z) ** 2 < (radius + clearance) ** 2;
        // Distance to the footprint rounds corners without letting a path cut through a solid edge.
        const dx = Math.max(min.x - x, 0, x - max.x);
        const dz = Math.max(min.z - z, 0, z - max.z);
        return dx * dx + dz * dz < clearance * clearance;
      });
  }

  function clearSegment(from: CrowdPoint, to: CrowdPoint, seat?: CrowdSeat) {
    const samples = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / (step / 2));
    for (let i = 1; i <= samples; i++) {
      const t = i / samples;
      if (!walkable({ x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t }, seat)) return false;
    }
    return true;
  }

  // Build one tree of reachable points from the door. Every customer reuses these routes.
  type Cell = { column: number; row: number; point: CrowdPoint; parent?: Cell };
  const columns = Math.round((cellerLayout.right - cellerLayout.left) / step) + 1;
  const rows = Math.round(cellerLayout.rear / step) + 1;
  const cellKey = (column: number, row: number) => row * columns + column;
  const start = { column: Math.round(-cellerLayout.left / step), row: Math.round(hub.z / step), point: hub };
  const queue: Cell[] = [start];
  const visited = new Set([cellKey(start.column, start.row)]);
  for (let index = 0; index < queue.length; index++) {
    const parent = queue[index];
    for (const [dx, dz] of directions) {
      const column = parent.column + dx;
      const row = parent.row + dz;
      if (column < 0 || column >= columns || row < 0 || row >= rows) continue;
      const key = cellKey(column, row);
      if (visited.has(key)) continue;
      const point = { x: cellerLayout.left + column * step, z: row * step };
      if (!clearSegment(parent.point, point)) continue;
      visited.add(key);
      queue.push({ column, row, point, parent });
    }
  }

  function createPlace(target: CrowdSeat, kind: CrowdPlace["kind"]): CrowdPlace | undefined {
    const seat = kind === "seat" ? target : undefined;
    let best: Cell | undefined;
    let distance = 0.62;
    for (const cell of queue) {
      const candidate = Math.hypot(cell.point.x - target.x, cell.point.z - target.z);
      if (candidate < distance && clearSegment(cell.point, target, seat)) {
        best = cell;
        distance = candidate;
      }
    }
    if (!best) return undefined;
    const path: CrowdPoint[] = [];
    for (let cell: Cell | undefined = best; cell?.parent; cell = cell.parent) path.push(cell.point);
    path.reverse();
    const route: CrowdPoint[] = [];
    let previous = hub;
    for (let index = 1; index < path.length; index++) {
      if (clearSegment(previous, path[index])) continue;
      previous = path[index - 1];
      route.push(previous);
    }
    if (path.length) route.push(path[path.length - 1]);
    return { kind, route: [...route, { x: target.x, z: target.z }], yaw: target.yaw };
  }

  const places = [
    ...seats.map((seat) => createPlace(seat, "seat")),
    ...barSpots.map((spot) => createPlace(spot, "bar")),
  ].filter((place): place is CrowdPlace => place !== undefined);

  return {
    entrance: [{ x: -10, z: -1.07 }, { x: -0.36, z: -1.07 }, { x: -0.36, z: 0.43 }, hub],
    exit: [hub, { x: 0.34, z: 0.43 }, { x: 0.34, z: -1.25 }, { x: 8, z: -1.25 }],
    places,
  };
}
