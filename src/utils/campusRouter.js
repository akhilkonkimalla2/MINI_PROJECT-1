import { CAMPUS_LOCATIONS, MAIN_GATE_ORIGIN } from '../data/campusData.js';

// Road intersections along the Vishnupur campus layout (0-100 coordinate space)
const ROAD_NODES = {
  gate1: { x: 50, y: 92, landmark: 'Main Entrance Gate 1' },
  gateWest: { x: 30, y: 86, landmark: 'Visitor Parking P1 & Guest House turnoff' },
  gateEast: { x: 68, y: 86, landmark: 'East Utility Arcade (Bank & ATMs)' },
  lawnSouth: { x: 50, y: 78, landmark: 'Green Meadows Central Lawn' },
  adminPlaza: { x: 50, y: 68, landmark: 'Main Admin Block portico' },
  westRoad: { x: 24, y: 66, landmark: 'West Campus Workshop Road' },
  eastService: { x: 78, y: 68, landmark: 'East Medical & Dental Circle' },
  centralCross: { x: 50, y: 52, landmark: 'Central Boulevard & Academic Crossroads' },
  banyanWest: { x: 32, y: 52, landmark: 'Banyan Avenue (SVECW & Auditorium path)' },
  vitbJunction: { x: 64, y: 52, landmark: 'VITB & East Academic Junction' },
  libraryPlaza: { x: 50, y: 38, landmark: 'Central Library Plaza' },
  mediaTurn: { x: 34, y: 36, landmark: 'Media Wing & Radio Vishnu walkway' },
  lakeWalk: { x: 64, y: 34, landmark: 'Lake View Food Court Walk' },
  sportsGate: { x: 48, y: 22, landmark: 'Sports Complex Entrance Plaza' },
  hostelWest: { x: 24, y: 24, landmark: 'Girls Hostel Security Gate' },
  hostelEast: { x: 78, y: 24, landmark: 'North-East Hostel Avenue' },
};

const ROAD_EDGES = [
  ['gate1', 'lawnSouth'],
  ['gate1', 'gateWest'],
  ['gate1', 'gateEast'],
  ['gateWest', 'lawnSouth'],
  ['gateWest', 'westRoad'],
  ['gateEast', 'lawnSouth'],
  ['gateEast', 'eastService'],
  ['lawnSouth', 'adminPlaza'],
  ['adminPlaza', 'westRoad'],
  ['adminPlaza', 'centralCross'],
  ['westRoad', 'banyanWest'],
  ['banyanWest', 'centralCross'],
  ['centralCross', 'vitbJunction'],
  ['vitbJunction', 'eastService'],
  ['banyanWest', 'mediaTurn'],
  ['centralCross', 'libraryPlaza'],
  ['vitbJunction', 'lakeWalk'],
  ['mediaTurn', 'libraryPlaza'],
  ['libraryPlaza', 'lakeWalk'],
  ['mediaTurn', 'hostelWest'],
  ['libraryPlaza', 'sportsGate'],
  ['lakeWalk', 'hostelEast'],
  ['hostelWest', 'sportsGate'],
  ['sportsGate', 'hostelEast'],
];

// Nearest road node for each built-in campus point
const LOCATION_ANCHORS = {
  'main-gate-1': 'gate1',
  'main-admin-block': 'adminPlaza',
  'admissions-office': 'adminPlaza',
  'fee-counter': 'adminPlaza',
  'exam-cell': 'adminPlaza',
  'guest-house-parents': 'gateWest',
  'indian-bank-sbi-atms': 'gateEast',
  'medical-center-ambulance': 'eastService',
  'vishnu-dental-college': 'eastService',
  'seetha-polytechnic': 'westRoad',
  'ac-auditorium': 'banyanWest',
  svecw: 'banyanWest',
  'radio-vishnu-904': 'mediaTurn',
  vitb: 'vitbJunction',
  'shri-vishnu-pharmacy': 'vitbJunction',
  'bv-raju-college': 'libraryPlaza',
  'central-library': 'libraryPlaza',
  'main-canteen-food-court': 'lakeWalk',
  'girls-hostels': 'hostelWest',
  'boys-hostels': 'hostelEast',
  'sports-complex': 'sportsGate',
  'campus-gym': 'sportsGate',
  'swimming-pool': 'sportsGate',
};

const SHUTTLE_SUPPORTED_NODES = new Set([
  'gate1',
  'gateWest',
  'gateEast',
  'lawnSouth',
  'adminPlaza',
  'banyanWest',
  'centralCross',
  'vitbJunction',
  'eastService',
  'libraryPlaza',
  'lakeWalk',
  'sportsGate',
  'hostelWest',
  'hostelEast',
]);

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function getNearestRoadNode(coordinates) {
  let nearestKey = 'centralCross';
  let minDist = Infinity;
  Object.entries(ROAD_NODES).forEach(([key, node]) => {
    const d = dist(coordinates, node);
    if (d < minDist) {
      minDist = d;
      nearestKey = key;
    }
  });
  return nearestKey;
}

export function getAllRoutablePoints(locations = CAMPUS_LOCATIONS) {
  return [MAIN_GATE_ORIGIN, ...locations];
}

export function findCampusPoint(id, locations = CAMPUS_LOCATIONS) {
  if (id === MAIN_GATE_ORIGIN.id) return MAIN_GATE_ORIGIN;
  return locations.find((loc) => loc.id === id) || null;
}

function shortestRoadPath(startKey, endKey) {
  if (startKey === endKey) return [startKey];

  const adjacency = {};
  Object.keys(ROAD_NODES).forEach((k) => {
    adjacency[k] = [];
  });
  ROAD_EDGES.forEach(([u, v]) => {
    const w = dist(ROAD_NODES[u], ROAD_NODES[v]);
    adjacency[u].push({ node: v, weight: w });
    adjacency[v].push({ node: u, weight: w });
  });

  const distances = {};
  const prev = {};
  const unvisited = new Set(Object.keys(ROAD_NODES));

  unvisited.forEach((k) => {
    distances[k] = Infinity;
  });
  distances[startKey] = 0;

  while (unvisited.size > 0) {
    let current = null;
    for (const candidate of unvisited) {
      if (current === null || distances[candidate] < distances[current]) {
        current = candidate;
      }
    }
    if (current === null || distances[current] === Infinity || current === endKey) break;
    unvisited.delete(current);

    for (const edge of adjacency[current]) {
      if (!unvisited.has(edge.node)) continue;
      const alt = distances[current] + edge.weight;
      if (alt < distances[edge.node]) {
        distances[edge.node] = alt;
        prev[edge.node] = current;
      }
    }
  }

  const path = [];
  let step = endKey;
  while (step) {
    path.unshift(step);
    step = prev[step];
  }
  return path;
}

export function computeCampusRoute(fromId, toId, locations = CAMPUS_LOCATIONS) {
  const from = findCampusPoint(fromId, locations);
  const to = findCampusPoint(toId, locations);
  if (!from || !to) return null;

  if (from.id === to.id) {
    return {
      from,
      to,
      points: [from.coordinates],
      distanceMeters: 0,
      walkMinutes: 0,
      cartInfo: 'Battery cart stand nearby',
      cartAvailable: true,
      directions: [`You are already at ${to.name} (${to.landmarkHint}).`],
    };
  }

  const startAnchor = LOCATION_ANCHORS[from.id] || getNearestRoadNode(from.coordinates);
  const endAnchor = LOCATION_ANCHORS[to.id] || getNearestRoadNode(to.coordinates);
  const nodeKeys = shortestRoadPath(startAnchor, endAnchor);

  const points = [from.coordinates];
  nodeKeys.forEach((key) => {
    const node = ROAD_NODES[key];
    const last = points[points.length - 1];
    if (dist(last, node) > 1.5) {
      points.push({ x: node.x, y: node.y });
    }
  });
  const lastPoint = points[points.length - 1];
  if (dist(lastPoint, to.coordinates) > 1.5) {
    points.push(to.coordinates);
  }

  let totalUnits = 0;
  for (let i = 1; i < points.length; i += 1) {
    totalUnits += dist(points[i - 1], points[i]);
  }

  const distanceMeters = Math.max(40, Math.round((totalUnits * 6.5) / 10) * 10);
  const walkMinutes = Math.max(1, Math.round(distanceMeters / 75));

  const cartAvailable =
    SHUTTLE_SUPPORTED_NODES.has(startAnchor) && SHUTTLE_SUPPORTED_NODES.has(endAnchor);

  const cartInfo = cartAvailable
    ? 'Battery cart available (5–7 min loop)'
    : 'Battery cart to nearest plaza + short walk';

  let directions;
  if (from.id === MAIN_GATE_ORIGIN.id && to.waypoints?.length) {
    directions = [...to.waypoints.slice(0, 3), `Arrive at ${to.name} (${to.landmarkHint})`];
  } else {
    const intermediateLandmarks = nodeKeys
      .map((k) => ROAD_NODES[k].landmark)
      .filter((label, idx, arr) => arr.indexOf(label) === idx);

    directions = [`Start from ${from.name} toward ${intermediateLandmarks[0]}`];
    if (intermediateLandmarks.length > 2) {
      const mid = intermediateLandmarks[Math.floor(intermediateLandmarks.length / 2)];
      directions.push(`Continue along campus road past ${mid}`);
    }
    if (intermediateLandmarks.length > 1) {
      directions.push(`Head toward ${intermediateLandmarks[intermediateLandmarks.length - 1]}`);
    }
    directions.push(`Arrive at ${to.name} (${to.landmarkHint})`);
    directions = directions.slice(0, 4);
  }

  return {
    from,
    to,
    points,
    distanceMeters,
    walkMinutes,
    cartInfo,
    cartAvailable,
    directions,
  };
}
