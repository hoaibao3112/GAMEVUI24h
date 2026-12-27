import { MAP_HALF_DEPTH, MAP_HALF_WIDTH } from "@quan-co/shared";

export interface TableClusterSpec {
  readonly id: string;
  readonly x: number;
  readonly z: number;
}

export interface StaticColliderBox {
  readonly id: string;
  readonly position: [number, number, number];
  readonly halfExtents: [number, number, number];
}

export interface MarketStallSpec {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly rotationY: number;
  readonly awningColor: string;
}

export const FLOOR_HALF_WIDTH = MAP_HALF_WIDTH;
export const FLOOR_HALF_DEPTH = MAP_HALF_DEPTH;

export const BOUNDARY_COLLIDERS: readonly StaticColliderBox[] = [
  {
    id: "wall-north",
    position: [0, 1.5, -MAP_HALF_DEPTH - 0.3],
    halfExtents: [MAP_HALF_WIDTH + 1, 1.5, 0.5],
  },
  {
    id: "wall-west",
    position: [-MAP_HALF_WIDTH - 0.3, 1.5, 0],
    halfExtents: [0.5, 1.5, MAP_HALF_DEPTH + 1],
  },
  {
    id: "wall-east",
    position: [MAP_HALF_WIDTH + 0.3, 1.5, 0],
    halfExtents: [0.5, 1.5, MAP_HALF_DEPTH + 1],
  },
  // River embankment guardrails at z = 32.3, leaving Pier entrance open at x ∈ [14, 32]
  {
    id: "river-rail-west",
    position: [-20, 0.9, 32.4],
    halfExtents: [34, 0.9, 0.4],
  },
  {
    id: "river-rail-east",
    position: [43, 0.9, 32.4],
    halfExtents: [11, 0.9, 0.4],
  },
  // Pier edges & tip railing (Pier spans x ∈ [14, 32], z ∈ [31.8, 44.5])
  {
    id: "pier-rail-west",
    position: [13.6, 0.9, 38.4],
    halfExtents: [0.4, 0.9, 6.4],
  },
  {
    id: "pier-rail-east",
    position: [32.4, 0.9, 38.4],
    halfExtents: [0.4, 0.9, 6.4],
  },
  {
    id: "pier-rail-south",
    position: [23, 0.9, 44.8],
    halfExtents: [9.4, 0.9, 0.4],
  },
];

export const PROP_COLLIDERS: readonly StaticColliderBox[] = [
  // Central Crossroads wooden signpost
  { id: "col-crossroads-sign", position: [0, 1.2, -6.2], halfExtents: [0.55, 1.2, 0.45] },

  // Quán Cờ Vỉa Hè (North-West Zone): shophouses facade, bar counter, trees, scooters, cart
  { id: "col-cafe-shophouses", position: [-34, 3.0, -42.5], halfExtents: [18.5, 3.0, 2.2] },
  { id: "col-cafe-bar", position: [-28, 0.6, -35.8], halfExtents: [3.4, 0.6, 0.8] },
  { id: "col-cafe-tamarind-1", position: [-45.5, 1.3, -23.5], halfExtents: [0.7, 1.3, 0.7] },
  { id: "col-cafe-tamarind-2", position: [-45.5, 1.3, -8.0], halfExtents: [0.7, 1.3, 0.7] },
  { id: "col-cafe-scooters", position: [-49.8, 0.6, -30.5], halfExtents: [1.1, 0.6, 2.0] },
  { id: "col-cafe-tea-cart", position: [-18.2, 0.9, -35.2], halfExtents: [1.0, 0.9, 1.2] },

  // Sân Đình Bàn Cờ Lớn (North-Center Zone): Tam Quan gate pillars, giant chessboard, temple pavilion
  { id: "col-temple-gate-west-outer", position: [-10.2, 2.2, -13.0], halfExtents: [0.9, 2.2, 0.9] },
  { id: "col-temple-gate-west-inner", position: [-5.2, 2.2, -13.0], halfExtents: [0.85, 2.2, 0.85] },
  { id: "col-temple-gate-east-inner", position: [5.2, 2.2, -13.0], halfExtents: [0.85, 2.2, 0.85] },
  { id: "col-temple-gate-east-outer", position: [10.2, 2.2, -13.0], halfExtents: [0.9, 2.2, 0.9] },
  { id: "col-giant-chessboard", position: [0, 0.6, -25.5], halfExtents: [4.2, 0.6, 4.2] },
  { id: "col-temple-pavilion", position: [0, 2.8, -40.5], halfExtents: [9.5, 2.8, 3.6] },
  { id: "col-temple-banyan-west", position: [-12.2, 1.4, -33.5], halfExtents: [0.7, 1.4, 0.7] },
  { id: "col-temple-banyan-east", position: [12.2, 1.4, -33.5], halfExtents: [0.7, 1.4, 0.7] },

  // Phố Chợ Tấp Nập (North-East Zone): shop facades & market stalls
  { id: "col-market-shophouses", position: [34, 3.0, -42.5], halfExtents: [18.5, 3.0, 2.2] },
  { id: "col-market-stall-n1", position: [21, 1.1, -33.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-n2", position: [30, 1.1, -33.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-n3", position: [39, 1.1, -33.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-n4", position: [47, 1.1, -33.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-s1", position: [21, 1.1, -18.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-s2", position: [30, 1.1, -18.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-s3", position: [39, 1.1, -18.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-s4", position: [47, 1.1, -18.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-w1", position: [21, 1.1, -4.5], halfExtents: [2.1, 1.1, 1.2] },
  { id: "col-market-stall-w2", position: [34, 1.1, -4.5], halfExtents: [2.1, 1.1, 1.2] },

  // Công Viên Hồ Sen (South-West Zone): Lotus Pond basin left/right of walkable bridge (x ∈ [-29.5, -25.5])
  { id: "col-lotus-pond-west", position: [-36.5, 0.5, 24.5], halfExtents: [6.8, 0.5, 4.2] },
  { id: "col-lotus-pond-east", position: [-18.5, 0.5, 24.5], halfExtents: [6.8, 0.5, 4.2] },
  { id: "col-park-willow-1", position: [-46.5, 1.3, 21.0], halfExtents: [0.65, 1.3, 0.65] },
  { id: "col-park-willow-2", position: [-7.5, 1.3, 21.5], halfExtents: [0.65, 1.3, 0.65] },

  // Bến Tàu Gỗ quay stalls/benches
  { id: "col-pier-tea-kiosk", position: [39.0, 1.1, 21.5], halfExtents: [1.8, 1.1, 1.2] },
];

export const TABLE_CLUSTERS: readonly TableClusterSpec[] = [
  { id: "table-1", x: -41.5, z: -27.5 },
  { id: "table-2", x: -34.0, z: -27.5 },
  { id: "table-3", x: -26.5, z: -27.5 },
  { id: "table-4", x: -19.5, z: -27.5 },
  { id: "table-5", x: -41.5, z: -17.5 },
  { id: "table-6", x: -34.0, z: -17.5 },
  { id: "table-7", x: -26.5, z: -17.5 },
  { id: "table-8", x: -19.5, z: -17.5 },
  { id: "table-9", x: -34.0, z: -7.5 },
  { id: "table-10", x: -24.0, z: -7.5 },
];

export const MARKET_STALLS: readonly MarketStallSpec[] = [
  { id: "stall-n1", x: 21, z: -33.5, rotationY: 0, awningColor: "#C4512D" },
  { id: "stall-n2", x: 30, z: -33.5, rotationY: 0, awningColor: "#3F7D5A" },
  { id: "stall-n3", x: 39, z: -33.5, rotationY: 0, awningColor: "#F2B441" },
  { id: "stall-n4", x: 47, z: -33.5, rotationY: 0, awningColor: "#C4512D" },
  { id: "stall-s1", x: 21, z: -18.5, rotationY: Math.PI, awningColor: "#F2B441" },
  { id: "stall-s2", x: 30, z: -18.5, rotationY: Math.PI, awningColor: "#C4512D" },
  { id: "stall-s3", x: 39, z: -18.5, rotationY: Math.PI, awningColor: "#3F7D5A" },
  { id: "stall-s4", x: 47, z: -18.5, rotationY: Math.PI, awningColor: "#F2B441" },
  { id: "stall-w1", x: 21, z: -4.5, rotationY: 0, awningColor: "#3F7D5A" },
  { id: "stall-w2", x: 34, z: -4.5, rotationY: 0, awningColor: "#C4512D" },
];
