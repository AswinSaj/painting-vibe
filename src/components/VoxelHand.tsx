import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import RealisticHandModel from "./RealisticHandModel";

interface VoxelHandsProps {
  isMobile: boolean;
  isHeld: boolean;
  speedFactor: number;
}

export default function VoxelHand({ isMobile, isHeld, speedFactor }: VoxelHandsProps) {
  const containerGroupRef = useRef<THREE.Group>(null);
  const leftHandGroupRef = useRef<THREE.Group>(null);
  const rightHandGroupRef = useRef<THREE.Group>(null);

  // Since both Gemini-generated images are 1:1, we initialize aspect ratio to 1.0 (square) to prevent stretching
  const [leftAspect, setLeftAspect] = useState(1.0);
  const [rightAspect, setRightAspect] = useState(1.0);

  useEffect(() => {
    const imgL = new Image();
    imgL.src = "https://res.cloudinary.com/dpvvmuevl/image/upload/v1782236576/Gemini_Generated_Image_mvut1vmvut1vmvut-removebg-preview_infrs0.png";
    imgL.onload = () => {
      if (imgL.width > 0) {
        setLeftAspect(imgL.width / imgL.height);
      }
    };

    const imgR = new Image();
    imgR.src = "https://res.cloudinary.com/dpvvmuevl/image/upload/v1782236599/Gemini_Generated_Image_lro0cilro0cilro0-removebg-preview_ermroy.png";
    imgR.onload = () => {
      if (imgR.width > 0) {
        setRightAspect(imgR.width / imgR.height);
      }
    };
  }, []);

  // Transition progress tracker
  const holdProgress = useRef(0.0);

  useFrame((state) => {
    if (!containerGroupRef.current || !leftHandGroupRef.current || !rightHandGroupRef.current) return;

    // 1. Hands rotate slightly on the Y-axis and X-axis based on horizontal/vertical cursor tracking
    const targetRotY = state.pointer.x * 0.32;  // rotating on Y-axis based on pointer.x
    const targetRotX = state.pointer.y * 0.22;  // tilt on X-axis based on pointer.y

    containerGroupRef.current.rotation.y += (targetRotY - containerGroupRef.current.rotation.y) * 0.08;
    containerGroupRef.current.rotation.x += (targetRotX - containerGroupRef.current.rotation.x) * 0.08;

    // 2. Continuous smooth speed glide for the holding action
    const targetHoldProgress = Math.max(0.0, Math.min(1.0, (speedFactor - 1.0) / (20.0 - 1.0)));
    holdProgress.current = targetHoldProgress;

    // 3. Translate hands towards/away from each other based on hold progress and screen edges
    const screenEdgeX = isMobile ? 3.5 : 11.0;
    const baseHeight = isMobile ? 8.0 : 11.0;

    // We make sure the widths are sized to satisfy the maximum 62% visibility constraint on touch
    const leftMinWidth = screenEdgeX / 0.62;
    const leftWidth = Math.max(baseHeight * leftAspect, leftMinWidth);

    const rightMinWidth = screenEdgeX / 0.62;
    const rightWidth = Math.max(baseHeight * rightAspect, rightMinWidth);

    // Fingertips extend onto the screen by exactly 35% of their total width at base speed (holdProgress = 0)
    // This is exactly a 20% absolute increase compared to the previous ~14-15% initial visibility.
    const visibleOffsetLeft = leftWidth * 0.35;
    const visibleOffsetRight = rightWidth * 0.35;

    // Fingertips meet exactly at X = 0 when holdProgress = 1
    const leftTouchX = -leftWidth * 0.27;
    // Starts partially on-screen at base speed so they are beautifully visible (35% of length on-screen)
    const leftBaseX = -screenEdgeX + visibleOffsetLeft - leftWidth * 0.27;
    const leftY = isMobile ? 0.3 : 0.0;
    const leftZ = 0;

    leftHandGroupRef.current.position.x = leftBaseX + (leftTouchX - leftBaseX) * holdProgress.current;
    leftHandGroupRef.current.position.y = leftY;
    leftHandGroupRef.current.position.z = leftZ;

    // Adam's hand rotates as he reaches out
    const leftBaseRotZ = -0.05;
    const leftTouchRotZ = 0.15; 
    leftHandGroupRef.current.rotation.z = leftBaseRotZ + (leftTouchRotZ - leftBaseRotZ) * holdProgress.current;
    leftHandGroupRef.current.rotation.y = -0.25 * holdProgress.current;
    leftHandGroupRef.current.rotation.x = 0.12 * holdProgress.current;

    // Right hand starts outside and reaches toward center
    const rightTouchX = rightWidth * 0.27;
    const rightBaseX = screenEdgeX - visibleOffsetRight + rightWidth * 0.27;
    const rightY = isMobile ? 0.3 : 0.0;
    const rightZ = 0;

    rightHandGroupRef.current.position.x = rightBaseX + (rightTouchX - rightBaseX) * holdProgress.current;
    rightHandGroupRef.current.position.y = rightY;
    rightHandGroupRef.current.position.z = rightZ;

    // God's hand orientation
    const rightBaseRotZ = 0.05;
    const rightTouchRotZ = -0.15;
    rightHandGroupRef.current.rotation.z = rightBaseRotZ + (rightTouchRotZ - rightBaseRotZ) * holdProgress.current;
    rightHandGroupRef.current.rotation.y = 0.30 * holdProgress.current;
    rightHandGroupRef.current.rotation.x = -0.10 * holdProgress.current;
  });

  return (
    <group ref={containerGroupRef}>
      {/* LEFT REACHING HAND (ADAM) */}
      <group ref={leftHandGroupRef}>
        <RealisticHandModel
          side="left"
          isHeld={isHeld}
          isMobile={isMobile}
          speedFactor={speedFactor}
          aspectRatio={leftAspect}
        />
      </group>

      {/* RIGHT POINTING HAND (GOD) */}
      <group ref={rightHandGroupRef}>
        <RealisticHandModel
          side="right"
          isHeld={isHeld}
          isMobile={isMobile}
          speedFactor={speedFactor}
          aspectRatio={rightAspect}
        />
      </group>
    </group>
  );
}
