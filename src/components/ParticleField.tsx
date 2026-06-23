import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleFieldProps {
  isHeld: boolean;
  speedFactor: number;
}

interface ParticleData {
  x: number;
  y: number;
  z: number;
  baseSpeed: number;
  color: THREE.Color;
  size: number;
}

const PARTICLE_COUNT = 160;
const COLOR_PALETTE = [
  new THREE.Color("#FF3366"), // Vibrant Neon Red/Pink
  new THREE.Color("#3399FF"), // Vibrant Neon Blue
  new THREE.Color("#33FFCC"), // Teal/Mint
  new THREE.Color("#FFCC33"), // Golden Yellow
  new THREE.Color("#E066FF"), // Radiant Violet
];

const WHITE_COLOR = new THREE.Color("#FFFFFF");

export default function ParticleField({ isHeld, speedFactor }: ParticleFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const particles = useRef<ParticleData[]>([]);
  const speedScale = useRef(1.0);
  const colorLerp = useRef(0.0);

  // Initialize particles once on mount
  useEffect(() => {
    const tempParticles: ParticleData[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      tempParticles.push({
        x: (Math.random() - 0.5) * 35,
        y: (Math.random() - 0.5) * 35,
        z: Math.random() * -50 - 2, // distributed between -2 and -52
        baseSpeed: 0.06 + Math.random() * 0.08,
        color: COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)],
        size: 0.12 + Math.random() * 0.16,
      });
    }
    particles.current = tempParticles;

    // Set initial colors to pure white
    if (meshRef.current) {
      tempParticles.forEach((_, idx) => {
        meshRef.current?.setColorAt(idx, WHITE_COLOR);
      });
      meshRef.current.instanceColor!.needsUpdate = true;
    }
  }, []);

  useFrame(() => {
    if (!meshRef.current || particles.current.length === 0) return;

    // Direct binding to the elegant, gradually accelerating speedFactor from the state coordinator
    speedScale.current = speedFactor;

    // Smoothly interpolate color interpolation factor (0 = white, 1 = colorful)
    const targetColorLerp = isHeld ? 1.0 : 0.0;
    colorLerp.current += (targetColorLerp - colorLerp.current) * 0.08;

    const dummy = new THREE.Object3D();
    const tempColor = new THREE.Color();

    particles.current.forEach((p, idx) => {
      // Calculate current velocity
      const velocity = p.baseSpeed * speedScale.current;
      p.z += velocity;

      // Wrap around once particles pass behind the camera (z > 12)
      if (p.z > 12) {
        p.z = -52 - Math.random() * 10;
        p.x = (Math.random() - 0.5) * 35;
        p.y = (Math.random() - 0.5) * 35;
      }

      // Configure translation
      dummy.position.set(p.x, p.y, p.z);

      // Cyberpunk Warp Streak Effect: stretch the cubes along the Z-axis as speed scale increases
      const scaleZ = p.size * (1.0 + (speedScale.current - 1.0) * 1.5);
      dummy.scale.set(p.size, p.size, scaleZ);

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(idx, dummy.matrix);

      // Interpolate individual particle color based on current hold state
      tempColor.copy(WHITE_COLOR).lerp(p.color, colorLerp.current);
      meshRef.current!.setColorAt(idx, tempColor);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh 
      ref={meshRef} 
      args={[new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), PARTICLE_COUNT]}
    />
  );
}
