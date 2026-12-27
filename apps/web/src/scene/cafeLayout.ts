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

export const FLOOR_HALF_WIDTH = MAP_HALF_WIDTH;
export const FLOOR_HALF_DEPTH = MAP_HALF_DEPTH;

export const BOUNDARY_COLLIDERS: readonly StaticColliderBox[] = [
  {
    id: "wall-north",
    position: [0, 1.5, -MAP_HALF_DEPTH - 0.15],
    halfExtents: [MAP_HALF_WIDTH + 0.5, 1.5, 0.4],
  },
  {
    id: "wall-south",
    position: [0, 1.5, MAP_HALF_DEPTH + 0.15],
    halfExtents: [MAP_HALF_WIDTH + 0.5, 1.5, 0.4],
  },
  {
    id: "wall-west",
    position: [-MAP_HALF_WIDTH - 0.15, 1.5, 0],
    halfExtents: [0.4, 1.5, MAP_HALF_DEPTH + 0.5],
  },
  {
    id: "wall-east",
    position: [MAP_HALF_WIDTH + 0.15, 1.5, 0],
    halfExtents: [0.4, 1.5, MAP_HALF_DEPTH + 0.5],
  },
];

export const PROP_COLLIDERS: readonly StaticColliderBox[] = [
  // Quầy cà phê góc Đông Bắc
  { id: "col-bar-counter", position: [7.5, 0.6, -6.8], halfExtents: [2.2, 0.6, 0.7] },
  // Thân cây me góc Tây Bắc
  { id: "col-tamarind-trunk", position: [-7.5, 1.2, -5.2], halfExtents: [0.55, 1.2, 0.55] },
  // Hai chiếc xe máy đỗ sát tường Tây
  { id: "col-scooters", position: [-10.3, 0.6, -4.4], halfExtents: [0.95, 0.6, 1.55] },
  // Xe đẩy trà chanh/cà phê góc Đông
  { id: "col-cart", position: [10.4, 0.85, -3.5], halfExtents: [0.8, 0.85, 1.1] },
  // Các chậu cây dọc hiên quán
  { id: "col-planter-1", position: [-3.2, 0.45, -7.8], halfExtents: [0.4, 0.45, 0.4] },
  { id: "col-planter-2", position: [3.2, 0.45, -7.8], halfExtents: [0.4, 0.45, 0.4] },
  // Cọc bó vỉa thấp rìa đường
  { id: "col-curb-1", position: [-8.5, 0.35, 8.75], halfExtents: [0.22, 0.35, 0.22] },
  { id: "col-curb-2", position: [-3.5, 0.35, 8.75], halfExtents: [0.22, 0.35, 0.22] },
  { id: "col-curb-3", position: [3.5, 0.35, 8.75], halfExtents: [0.22, 0.35, 0.22] },
  { id: "col-curb-4", position: [8.5, 0.35, 8.75], halfExtents: [0.22, 0.35, 0.22] },
];

export const TABLE_CLUSTERS: readonly TableClusterSpec[] = [
  { id: "table-1", x: -5.0, z: -2.4 },
  { id: "table-2", x: 0.0, z: -2.4 },
  { id: "table-3", x: 5.0, z: -2.4 },
  { id: "table-4", x: -5.0, z: 2.0 },
  { id: "table-5", x: 0.0, z: 2.0 },
  { id: "table-6", x: 5.0, z: 2.0 },
];
