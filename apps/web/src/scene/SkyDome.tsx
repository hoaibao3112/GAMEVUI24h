"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export function SkyDome() {
  const meshRef = useRef<THREE.Mesh | null>(null);

  const skyTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to acquire 2D canvas context for sky dome");
    }

    // Top-to-bottom twilight sunset gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
    skyGrad.addColorStop(0.0, "#4B527A");
    skyGrad.addColorStop(0.28, "#8E6E80");
    skyGrad.addColorStop(0.44, "#D68964");
    skyGrad.addColorStop(0.55, "#F2B461");
    skyGrad.addColorStop(0.66, "#F7C983");
    skyGrad.addColorStop(1.0, "#E3A067");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle glowing sunset clouds across mid-sky
    ctx.fillStyle = "rgba(255, 224, 178, 0.28)";
    for (const cloud of [
      { x: 96, y: 204, rx: 64, ry: 12 },
      { x: 248, y: 190, rx: 86, ry: 14 },
      { x: 392, y: 212, rx: 72, ry: 11 },
    ]) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, cloud.rx, cloud.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, []);

  useEffect(() => {
    return () => {
      skyTexture.dispose();
    };
  }, [skyTexture]);

  useFrame(({ camera }) => {
    if (meshRef.current) {
      meshRef.current.position.set(camera.position.x, 0, camera.position.z);
    }
  });

  return (
    <mesh ref={meshRef} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[340, 28, 18]} />
      <meshBasicMaterial
        map={skyTexture}
        side={THREE.BackSide}
        fog={false}
        depthWrite={false}
      />
    </mesh>
  );
}
