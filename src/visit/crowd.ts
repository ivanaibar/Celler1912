export interface CrowdPoint {
  x: number;
  z: number;
}

export interface CrowdPlace {
  kind: "seat" | "bar";
  /** Continues from the interior end of entrance and ends at the reserved place. */
  route: readonly CrowdPoint[];
  yaw: number;
}

export interface CrowdLayout {
  /** Runs from the street to the interior junction. */
  entrance: readonly CrowdPoint[];
  /** Runs from the same interior junction back to the street. */
  exit?: readonly CrowdPoint[];
  places: readonly CrowdPlace[];
}

export interface CrowdCustomer extends CrowdPoint {
  id: number;
  /** Radians clockwise from the positive Z axis. */
  yaw: number;
  phase: "walking" | "sitting" | "seated" | "standing" | "rising";
}

interface Segment {
  from: CrowdPoint;
  to: CrowdPoint;
  start: number;
  length: number;
  yaw: number;
}

interface Route {
  segments: Segment[];
  destination: CrowdPoint;
  length: number;
}

interface Destination {
  place: CrowdPlace;
  arrival: Route;
  departure: Route;
  accessLength: number;
}

interface Visit {
  id: number;
  destination: Destination;
  startsAt: number;
  arrivesAt: number;
  leavesAt: number;
  releasesAt: number;
  endsAt: number;
}

const metersPerMillisecond = 1.3 / 1000;

function traceRoute(start: CrowdPoint, points: readonly CrowdPoint[]): Route {
  const segments: Segment[] = [];
  let from = start;
  let length = 0;
  for (const to of points) {
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0) {
      segments.push({ from, to, start: length, length: distance, yaw: Math.atan2(dx, dz) });
      length += distance;
    }
    from = to;
  }
  return { segments, destination: from, length };
}

function turn(from: number, to: number, progress: number) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * progress;
}

function walkRoute(route: Route, distance: number, restingYaw: number, departing = false) {
  const { segments } = route;
  const index = segments.findIndex((segment) => distance < segment.start + segment.length);
  if (index === -1) return { ...route.destination, yaw: restingYaw };

  const segment = segments[index];
  const traveled = Math.max(0, distance - segment.start);
  const fraction = traveled / segment.length;
  const remaining = segment.length - traveled;
  const turnDistance = Math.min(0.28, segment.length / 2);
  let yaw = segment.yaw;
  if (departing && index === 0 && traveled < turnDistance) {
    yaw = turn(restingYaw, yaw, traveled / turnDistance);
  } else if (remaining < turnDistance) {
    const nextYaw = segments[index + 1]?.yaw ?? (departing ? yaw : restingYaw);
    yaw = turn(yaw, nextYaw, 1 - remaining / turnDistance);
  }
  return {
    x: segment.from.x + (segment.to.x - segment.from.x) * fraction,
    z: segment.from.z + (segment.to.z - segment.from.z) * fraction,
    yaw,
  };
}

export function createCrowd(layout: CrowdLayout, random: () => number = Math.random) {
  const street = layout.entrance[0];
  const junction = layout.entrance.at(-1);
  if (!street || !junction) throw new RangeError("El recorrido de entrada de los clientes está vacío.");

  const exit = layout.exit ?? [...layout.entrance].reverse();
  const destinations = layout.places.map((place): Destination => {
    const access = traceRoute(junction, place.route);
    return {
      place,
      arrival: traceRoute(street, [...layout.entrance, ...place.route]),
      departure: traceRoute(access.destination, [...place.route].reverse().concat(junction, ...exit)),
      accessLength: access.length,
    };
  });

  // One clock drives arrivals, occupancy and movement without using a physics engine.
  let now = 0;
  let nextArrival = 600;
  let nextId = 0;
  let visits: Visit[] = [];

  function arrive(time: number) {
    visits = visits.filter((visit) => visit.endsAt > time);
    const free = destinations.filter((destination) => !visits.some(
      (visit) => visit.destination === destination && visit.releasesAt > time,
    ));
    const seats = free.filter(({ place }) => place.kind === "seat");
    const available = seats.length > 0 ? seats : free;
    if (available.length === 0) return;

    const destination = available[Math.floor(random() * available.length)];
    const arrivesAt = time + destination.arrival.length / metersPerMillisecond;
    const leavesAt = arrivesAt + 25_000 + random() * 45_000;
    visits.push({
      id: nextId++,
      destination,
      startsAt: time,
      arrivesAt,
      leavesAt,
      releasesAt: leavesAt + destination.accessLength / metersPerMillisecond,
      endsAt: leavesAt + destination.departure.length / metersPerMillisecond,
    });
  }

  return {
    update(elapsedMilliseconds: number): readonly CrowdCustomer[] {
      if (Number.isFinite(elapsedMilliseconds)) now += Math.max(0, elapsedMilliseconds);
      while (nextArrival <= now) {
        arrive(nextArrival);
        nextArrival += 2_000 + random() * 3_000;
      }

      visits = visits.filter((visit) => visit.endsAt > now);
      return visits.map(({ id, destination, startsAt, arrivesAt, leavesAt }): CrowdCustomer => {
        const { arrival, departure, place } = destination;
        if (now < arrivesAt) {
          return { id, ...walkRoute(arrival, (now - startsAt) * metersPerMillisecond, place.yaw), phase: "walking" };
        }
        if (now >= leavesAt) {
          return {
            id, ...walkRoute(departure, (now - leavesAt) * metersPerMillisecond, place.yaw, true), phase: "walking",
          };
        }
        let phase: CrowdCustomer["phase"] = "standing";
        if (place.kind === "seat") {
          phase = "seated";
          if (now < arrivesAt + 1_050) phase = "sitting";
          if (now >= leavesAt - 1_180) phase = "rising";
        }
        return { id, ...arrival.destination, yaw: place.yaw, phase };
      });
    },
  };
}
