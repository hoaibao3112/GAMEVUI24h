"use client";

import { CuboidCollider, RigidBody } from "@react-three/rapier";
import type { CafeTextureSet } from "@/scene/proceduralTextures";
import { TABLE_CLUSTERS } from "@/scene/cafeLayout";

interface CafePropsWorld {
  readonly textures: CafeTextureSet;
}

function Lantern({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.32, 6]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.18, 10, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.85}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 8]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      <mesh position={[0, -0.17, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 8]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
    </group>
  );
}

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.2, 0.44, 10]} />
        <meshStandardMaterial color="#C4512D" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <dodecahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color="#3F7D5A" roughness={0.8} />
      </mesh>
      <mesh position={[0.14, 0.72, 0.08]} castShadow>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#4E8F6A" roughness={0.8} />
      </mesh>
    </group>
  );
}

function ParkedScooter({
  position,
  rotationY,
  bodyColor,
}: {
  position: [number, number, number];
  rotationY: number;
  bodyColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rear & front wheels */}
      <mesh position={[0, 0.24, 0.48]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.12, 12]} />
        <meshStandardMaterial color="#251F1D" />
      </mesh>
      <mesh position={[0, 0.24, -0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.12, 12]} />
        <meshStandardMaterial color="#251F1D" />
      </mesh>
      {/* Chassis */}
      <mesh position={[0, 0.44, 0.05]} castShadow>
        <boxGeometry args={[0.34, 0.26, 1.05]} />
        <meshStandardMaterial color={bodyColor} roughness={0.5} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.62, 0.22]} castShadow>
        <boxGeometry args={[0.28, 0.1, 0.52]} />
        <meshStandardMaterial color="#3C2D26" />
      </mesh>
      {/* Front steering column & handlebar */}
      <mesh position={[0, 0.74, -0.44]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.22, 0.54, 0.18]} />
        <meshStandardMaterial color={bodyColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.98, -0.46]} castShadow>
        <boxGeometry args={[0.56, 0.07, 0.08]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      {/* Warm headlight */}
      <mesh position={[0, 0.88, -0.56]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#FFF6E5" emissive="#F2B441" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function PlasticStool({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.36, 0.06, 0.36]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[-0.13, 0.18, -0.13]} castShadow>
        <boxGeometry args={[0.06, 0.36, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0.13, 0.18, -0.13]} castShadow>
        <boxGeometry args={[0.06, 0.36, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[-0.13, 0.18, 0.13]} castShadow>
        <boxGeometry args={[0.06, 0.36, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0.13, 0.18, 0.13]} castShadow>
        <boxGeometry args={[0.06, 0.36, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </group>
  );
}

function IcedCoffeeGlass({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.075, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.036, 0.15, 8]} />
        <meshStandardMaterial color="#8B5A2B" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.038, 0.034, 0.04, 8]} />
        <meshStandardMaterial color="#FFF6E5" />
      </mesh>
      <mesh position={[0.015, 0.17, 0]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.006, 0.006, 0.12, 6]} />
        <meshStandardMaterial color="#D6D3D1" />
      </mesh>
    </group>
  );
}

export function OldQuarterArchitecture({ textures }: CafePropsWorld) {
  return (
    <group>
      {/* 2-story Old Quarter shophouse facade along North side */}
      <mesh position={[0, 3.2, -9.8]} castShadow receiveShadow>
        <boxGeometry args={[24.8, 6.4, 1.4]} />
        <meshStandardMaterial map={textures.ochreWall} roughness={0.88} />
      </mesh>

      {/* Pitched terracotta roof */}
      <mesh position={[0, 6.75, -9.6]} rotation={[0.35, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[25.2, 0.35, 3.2]} />
        <meshStandardMaterial map={textures.terracottaRoof} roughness={0.8} />
      </mesh>

      {/* Ground-floor awning */}
      <mesh position={[0, 3.15, -7.8]} rotation={[0.18, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[24.6, 0.22, 2.5]} />
        <meshStandardMaterial map={textures.terracottaRoof} roughness={0.8} />
      </mesh>

      {/* Vintage shop signboard */}
      <mesh position={[0, 3.65, -7.1]} castShadow>
        <boxGeometry args={[4.8, 1.35, 0.14]} />
        <meshStandardMaterial map={textures.cafeSign} />
      </mesh>

      {/* Warm arched entrance & glowing interior backdrop */}
      <mesh position={[0, 1.45, -9.06]}>
        <boxGeometry args={[3.4, 2.9, 0.12]} />
        <meshStandardMaterial color="#3D2418" />
      </mesh>
      <mesh position={[0, 1.4, -9.0]}>
        <boxGeometry args={[2.8, 2.6, 0.08]} />
        <meshStandardMaterial color="#FFE29A" emissive="#F2B441" emissiveIntensity={0.6} />
      </mesh>

      {/* Ground floor louvered wooden windows */}
      {[-6.2, -4.2, 4.2, 6.2].map((wx) => (
        <group key={`gf-win-${wx}`} position={[wx, 1.65, -9.05]}>
          <mesh>
            <boxGeometry args={[1.25, 1.6, 0.12]} />
            <meshStandardMaterial color="#4E3524" />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[1.0, 1.32, 0.05]} />
            <meshStandardMaterial color="#FFE099" emissive="#F2B441" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Second-floor balcony & wooden shutters */}
      <mesh position={[0, 4.15, -8.55]} castShadow>
        <boxGeometry args={[16.0, 0.2, 1.2]} />
        <meshStandardMaterial color="#5B3725" />
      </mesh>
      <mesh position={[0, 4.65, -8.0]} castShadow>
        <boxGeometry args={[16.0, 0.8, 0.1]} />
        <meshStandardMaterial color="#3D2418" />
      </mesh>
      {[-5.5, -1.8, 1.8, 5.5].map((wx) => (
        <group key={`up-win-${wx}`} position={[wx, 5.1, -9.05]}>
          <mesh>
            <boxGeometry args={[1.4, 1.6, 0.14]} />
            <meshStandardMaterial color="#3F7D5A" />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[1.05, 1.25, 0.06]} />
            <meshStandardMaterial color="#FFDF91" emissive="#F2B441" emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}

      {/* Veranda pillars */}
      {[-10.8, -3.6, 3.6, 10.8].map((px) => (
        <mesh key={`pillar-${px}`} position={[px, 1.55, -6.9]} castShadow>
          <boxGeometry args={[0.32, 3.1, 0.32]} />
          <meshStandardMaterial color="#4E3524" />
        </mesh>
      ))}

      {/* Hanging warm lanterns along veranda */}
      {[-8.5, -5.2, -2.0, 2.0, 5.2, 8.5].map((lx, idx) => (
        <Lantern
          key={`lantern-${lx}`}
          position={[lx, 2.75, -6.9]}
          color={idx % 2 === 0 ? "#F2B441" : "#E05A34"}
        />
      ))}
      <pointLight position={[-4.5, 2.6, -6.5]} color="#FFBE5C" intensity={6} distance={10} />
      <pointLight position={[4.5, 2.6, -6.5]} color="#FFBE5C" intensity={6} distance={10} />

      {/* Side decorative low brick/ochre walls */}
      <mesh position={[-12.1, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 1.1, 18.4]} />
        <meshStandardMaterial map={textures.ochreWall} roughness={0.9} />
      </mesh>
      <mesh position={[12.1, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 1.1, 18.4]} />
        <meshStandardMaterial map={textures.ochreWall} roughness={0.9} />
      </mesh>

      {/* Bar counter (East-North) */}
      <group position={[7.5, 0, -6.8]}>
        <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 1.08, 1.2]} />
          <meshStandardMaterial color="#5B3725" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.38, 0.08, 1.36]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.45} />
        </mesh>
        <IcedCoffeeGlass position={[-1.1, 1.16, 0.2]} />
        <IcedCoffeeGlass position={[-0.85, 1.16, -0.1]} />
        <mesh position={[1.0, 1.36, 0]} castShadow>
          <boxGeometry args={[0.55, 0.4, 0.45]} />
          <meshStandardMaterial color="#3C2D26" />
        </mesh>
      </group>

      {/* Tamarind tree (West-North) */}
      <group position={[-7.5, 0, -5.2]}>
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <cylinderGeometry args={[0.92, 0.98, 0.32, 12]} />
          <meshStandardMaterial color="#87736A" />
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.44, 2.9, 9]} />
          <meshStandardMaterial color="#4E3524" roughness={0.95} />
        </mesh>
        <mesh position={[-0.55, 2.8, 0.2]} rotation={[0, 0, 0.5]} castShadow>
          <cylinderGeometry args={[0.14, 0.22, 1.4, 7]} />
          <meshStandardMaterial color="#4E3524" roughness={0.95} />
        </mesh>
        <mesh position={[0.6, 2.95, -0.15]} rotation={[0, 0, -0.45]} castShadow>
          <cylinderGeometry args={[0.14, 0.22, 1.3, 7]} />
          <meshStandardMaterial color="#4E3524" roughness={0.95} />
        </mesh>
        <mesh position={[0, 3.8, 0]} castShadow>
          <dodecahedronGeometry args={[2.1, 1]} />
          <meshStandardMaterial color="#3F7D5A" roughness={0.85} />
        </mesh>
        <mesh position={[-1.4, 3.4, 0.6]} castShadow>
          <dodecahedronGeometry args={[1.35, 1]} />
          <meshStandardMaterial color="#4C8D67" roughness={0.85} />
        </mesh>
        <mesh position={[1.4, 3.55, -0.5]} castShadow>
          <dodecahedronGeometry args={[1.4, 1]} />
          <meshStandardMaterial color="#387050" roughness={0.85} />
        </mesh>
      </group>

      {/* Parked scooters along west sidewalk */}
      <ParkedScooter position={[-10.3, 0, -5.0]} rotationY={-0.35} bodyColor="#588B76" />
      <ParkedScooter position={[-10.3, 0, -3.7]} rotationY={-0.3} bodyColor="#FFF6E5" />

      {/* Street tea / phở cart along east wall */}
      <group position={[10.4, 0, -3.5]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.9, 1.9]} />
          <meshStandardMaterial color="#C4512D" />
        </mesh>
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[1.45, 0.14, 2.1]} />
          <meshStandardMaterial color="#F2B441" />
        </mesh>
        <mesh position={[-0.6, 1.35, -0.85]}>
          <boxGeometry args={[0.07, 0.95, 0.07]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
        <mesh position={[0.6, 1.35, -0.85]}>
          <boxGeometry args={[0.07, 0.95, 0.07]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
        <mesh position={[-0.6, 1.35, 0.85]}>
          <boxGeometry args={[0.07, 0.95, 0.07]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
        <mesh position={[0.6, 1.35, 0.85]}>
          <boxGeometry args={[0.07, 0.95, 0.07]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
      </group>

      {/* Potted plants flanking facade */}
      <PottedPlant position={[-3.2, 0, -7.8]} />
      <PottedPlant position={[3.2, 0, -7.8]} />

      {/* Curb posts along south street edge */}
      {[-8.5, -3.5, 3.5, 8.5].map((cx) => (
        <mesh key={`curb-${cx}`} position={[cx, 0.35, 8.75]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.7, 8]} />
          <meshStandardMaterial color="#2E2019" />
        </mesh>
      ))}
    </group>
  );
}

export function ChessTableClusters({ textures }: CafePropsWorld) {
  return (
    <group>
      {TABLE_CLUSTERS.map((table, idx) => (
        <group key={table.id} position={[table.x, 0, table.z]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.92, 0.45, 0.74]} position={[0, 0.45, 0]} />
          </RigidBody>

          {/* Wooden table */}
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.08, 0.8]} />
            <meshStandardMaterial color="#7C4D30" roughness={0.78} />
          </mesh>
          <mesh position={[-0.38, 0.26, -0.3]} castShadow>
            <boxGeometry args={[0.07, 0.52, 0.07]} />
            <meshStandardMaterial color="#4E3524" />
          </mesh>
          <mesh position={[0.38, 0.26, -0.3]} castShadow>
            <boxGeometry args={[0.07, 0.52, 0.07]} />
            <meshStandardMaterial color="#4E3524" />
          </mesh>
          <mesh position={[-0.38, 0.26, 0.3]} castShadow>
            <boxGeometry args={[0.07, 0.52, 0.07]} />
            <meshStandardMaterial color="#4E3524" />
          </mesh>
          <mesh position={[0.38, 0.26, 0.3]} castShadow>
            <boxGeometry args={[0.07, 0.52, 0.07]} />
            <meshStandardMaterial color="#4E3524" />
          </mesh>

          {/* 8x8 Chessboard */}
          <mesh position={[0, 0.612, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.028, 0.48]} />
            <meshStandardMaterial map={textures.chessboard} roughness={0.5} />
          </mesh>

          {/* Decorative low-poly chess pieces on board */}
          <mesh position={[-0.1, 0.67, -0.08]} castShadow>
            <cylinderGeometry args={[0.02, 0.028, 0.09, 8]} />
            <meshStandardMaterial color="#FFF6E5" />
          </mesh>
          <mesh position={[0.06, 0.68, -0.02]} castShadow>
            <cylinderGeometry args={[0.022, 0.03, 0.11, 8]} />
            <meshStandardMaterial color="#FFF6E5" />
          </mesh>
          <mesh position={[0.08, 0.675, 0.1]} castShadow>
            <cylinderGeometry args={[0.02, 0.028, 0.1, 8]} />
            <meshStandardMaterial color="#2E2019" />
          </mesh>
          <mesh position={[-0.08, 0.665, 0.12]} castShadow>
            <cylinderGeometry args={[0.018, 0.025, 0.08, 8]} />
            <meshStandardMaterial color="#2E2019" />
          </mesh>

          {/* Iced milk coffee & teapot */}
          <IcedCoffeeGlass position={[0.34, 0.6, 0.22]} />
          <mesh position={[-0.34, 0.65, -0.22]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.1, 8]} />
            <meshStandardMaterial color="#A85C3A" roughness={0.6} />
          </mesh>

          {/* 2 plastic stools */}
          <PlasticStool
            position={[-0.72, 0, 0]}
            color={idx % 2 === 0 ? "#3F7D5A" : "#C4512D"}
          />
          <PlasticStool
            position={[0.72, 0, 0]}
            color={idx % 2 === 0 ? "#C4512D" : "#3F7D5A"}
          />
        </group>
      ))}
    </group>
  );
}

export function OppositeStreetBackdrop({ textures }: CafePropsWorld) {
  const houses = [
    { x: -16, w: 6.5, h: 6.2, color: "#D69E52" },
    { x: -9, w: 6.0, h: 7.4, color: "#C88A4B" },
    { x: -2.2, w: 6.8, h: 5.8, color: "#E2AE58" },
    { x: 5.0, w: 6.4, h: 7.0, color: "#CF8E55" },
    { x: 12.2, w: 7.0, h: 6.1, color: "#DFAD5B" },
  ] as const;

  return (
    <group>
      {/* Street asphalt */}
      <mesh position={[0, -0.15, 14.5]} receiveShadow>
        <boxGeometry args={[52, 0.1, 11.4]} />
        <meshStandardMaterial map={textures.roadAsphalt} roughness={0.92} />
      </mesh>
      {/* Curbs */}
      <mesh position={[0, -0.05, 9.1]} receiveShadow>
        <boxGeometry args={[26, 0.12, 0.4]} />
        <meshStandardMaterial color="#A78A68" />
      </mesh>
      <mesh position={[0, -0.05, 20.3]} receiveShadow>
        <boxGeometry args={[52, 0.12, 2.2]} />
        <meshStandardMaterial map={textures.sidewalkTile} />
      </mesh>

      {/* Opposite Old Quarter shophouses (visual skyline) */}
      {houses.map((house) => (
        <group key={`opp-${house.x}`} position={[house.x, 0, 23.8]}>
          <mesh position={[0, house.h / 2, 0]}>
            <boxGeometry args={[house.w, house.h, 4.2]} />
            <meshStandardMaterial color={house.color} roughness={0.9} />
          </mesh>
          <mesh position={[0, house.h + 0.35, 0]}>
            <boxGeometry args={[house.w + 0.4, 0.7, 4.6]} />
            <meshStandardMaterial color="#B84726" />
          </mesh>
          <mesh position={[0, house.h * 0.62, -2.14]}>
            <boxGeometry args={[house.w * 0.45, 1.1, 0.08]} />
            <meshStandardMaterial color="#FFE099" emissive="#F2B441" emissiveIntensity={0.28} />
          </mesh>
        </group>
      ))}

      {/* Street trees on opposite sidewalk */}
      {[-12.5, 1.5, 15.5].map((tx) => (
        <group key={`opp-tree-${tx}`} position={[tx, 0, 20.5]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.2, 0.32, 2.8, 7]} />
            <meshStandardMaterial color="#4E3524" />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <dodecahedronGeometry args={[1.8, 1]} />
            <meshStandardMaterial color="#3F7D5A" />
          </mesh>
        </group>
      ))}

      {/* Sunset sun disc */}
      <mesh position={[-28, 11, 26]}>
        <sphereGeometry args={[3.6, 16, 16]} />
        <meshBasicMaterial color="#FFD27D" />
      </mesh>
    </group>
  );
}
