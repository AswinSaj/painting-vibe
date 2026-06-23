import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface RealisticHandModelProps {
  side: "left" | "right";
  isHeld: boolean;
  isMobile: boolean;
  speedFactor: number;
  aspectRatio: number;
}

export default function RealisticHandModel({ side, isHeld, isMobile, speedFactor, aspectRatio }: RealisticHandModelProps) {
  const handGroupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  // Load the transparent hand texture from high-quality Cloudinary PNG path
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const url = side === "left"
      ? "https://res.cloudinary.com/dpvvmuevl/image/upload/v1782236576/Gemini_Generated_Image_mvut1vmvut1vmvut-removebg-preview_infrs0.png"
      : "https://res.cloudinary.com/dpvvmuevl/image/upload/v1782236599/Gemini_Generated_Image_lro0cilro0cilro0-removebg-preview_ermroy.png";
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace; // Keeps colors crisp & accurate
    return tex;
  }, [side]);

  // Dimension calculations for ideal screen filling with aspect ratio preservation
  // We ensure the total width is large enough so that at most 65% of the hand length is on-screen
  const screenEdgeX = isMobile ? 3.5 : 11.0;
  const baseHeight = isMobile ? 8.0 : 11.0;

  const minWidth = screenEdgeX / 0.65;
  const calculatedWidth = baseHeight * aspectRatio;
  const width = Math.max(calculatedWidth, minWidth);
  const height = width / aspectRatio;

  // Exact relative offsets so fingertips touch perfectly at physical group center
  const xOffset = side === "left" ? -width * 0.23 : width * 0.23;
  const yOffset = side === "left" ? height * 0.05 : -height * 0.045;

  useFrame((state) => {
    if (!handGroupRef.current) return;
    const time = state.clock.getElapsedTime();

    // 1. Map centralized speedFactor (1x to 20x) directly to holdProgress [0, 1]
    const holdProgress = Math.max(0.0, Math.min(1.0, (speedFactor - 1.0) / (19.0)));

    // 2. Micro-breathing oscillation for a "living" organic feel
    const breathing = 1.0 + Math.sin(time * 1.8) * 0.008;
    handGroupRef.current.scale.set(breathing, breathing, breathing);

    // 3. Subtle muscle tension quivering when the gap is fully closed (Creation moment)
    const quiver = holdProgress > 0.85 ? Math.sin(time * 75) * 0.004 * (holdProgress - 0.8) : 0;
    if (meshRef.current) {
      meshRef.current.position.y = yOffset + quiver;
      meshRef.current.position.x = xOffset + (side === "left" ? quiver * 0.5 : -quiver * 0.5);
    }

    // 4. Slight adaptive drift tilting as mouse gets held
    if (side === "left") {
      // Adam's drooping wrist pivots up slightly as he strives to reach God
      handGroupRef.current.rotation.z = -0.04 * (1.0 - holdProgress);
    } else {
      // God's powerful hand leans down slightly with force
      handGroupRef.current.rotation.z = 0.03 * (1.0 - holdProgress);
    }
  });

  return (
    <group ref={handGroupRef}>
      {/* 
        Aesthetic 2.5D floating watercolor plane catching highlights and ambient glows.
        We use double-sided rendering with transparency preservation.
      */}
      <mesh ref={meshRef} position={[xOffset, yOffset, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent={true}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
