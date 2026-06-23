import { useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import VoxelHand from "./components/VoxelHand";
import ParticleField from "./components/ParticleField";
import LabUI from "./components/LabUI";

export default function App() {
  const [isHeld, setIsHeld] = useState(false);
  const [speedFactor, setSpeedFactor] = useState(1.0);
  const [isMobile, setIsMobile] = useState(false);
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  // Trigger autoplay video overlay when speed factor reaches full 20.0 (touching)
  useEffect(() => {
    if (speedFactor >= 20.0 && !showVideo) {
      setShowVideo(true);
      setIsHeld(false); // release the hold automatically to enjoy the video payoff
    }
  }, [speedFactor, showVideo]);

  // Responsive device checks
  useEffect(() => {
    const checkSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  // Smooth Speed Factor interpolation with gradual build-up and slow initial speed
  useEffect(() => {
    let frameId: number;
    let holdTime = 0.0; // tracks normalized duration [0, 1]

    const updateSpeed = () => {
      setSpeedFactor((prev) => {
        if (isHeld) {
          // Gradually build momentum slowly (~10 seconds to fully peak at 60fps)
          holdTime = Math.min(1.0, holdTime + 0.0016);
          
          // Smooth quadratic ease-in: starts gently, keeping speed low for a long duration, then gradually picks up momentum
          const easeIn = holdTime * holdTime;
          
          const maxSpeed = 20.0; // 20x speed cap
          const baseSpeed = 1.0;
          return baseSpeed + (maxSpeed - baseSpeed) * easeIn;
        } else {
          // Release momentum decays very slowly and steadily
          holdTime = Math.max(0.0, holdTime - 0.0022);
          const easeOut = holdTime * holdTime; // smooth decay curve
          
          const maxSpeed = 20.0;
          const baseSpeed = 1.0;
          return baseSpeed + (maxSpeed - baseSpeed) * easeOut;
        }
      });
      frameId = requestAnimationFrame(updateSpeed);
    };
    frameId = requestAnimationFrame(updateSpeed);
    return () => cancelAnimationFrame(frameId);
  }, [isHeld]);

  // Handle Mouse held down sequences
  const handleHoldStart = () => {
    if (showVideo) return;
    setIsHeld(true);
  };

  const handleHoldEnd = () => {
    setIsHeld(false);
  };

  // Tracking cursor location for custom UI mouse bracket elements
  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div
      id="lab-workspace"
      className="relative w-screen h-screen bg-[#000000] overflow-hidden select-none cursor-crosshair flex flex-col justify-between"
      onMouseDown={handleHoldStart}
      onMouseUp={handleHoldEnd}
      onMouseLeave={() => {
        handleHoldEnd();
        setIsHovered(false);
      }}
      onTouchStart={handleHoldStart}
      onTouchEnd={handleHoldEnd}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
    >
      {/* Dynamic scanlines & cyber grid blueprint backdrops */}
      <div 
        id="cyber-grid" 
        className="absolute inset-0 pointer-events-none opacity-[0.03] z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, #ffffff 1px, transparent 1px),
            linear-gradient(to bottom, #ffffff 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px"
        }}
      />
      <div 
        id="cyber-scanlines" 
        className="absolute inset-0 pointer-events-none z-0 opacity-[0.04]"
        style={{
          backgroundImage: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(255, 255, 255, 0.4) 50%)",
          backgroundSize: "100% 4px"
        }}
      />

      {/* Subtle Grid Overlay from Design System */}
      <div 
        className="absolute inset-0 pointer-events-none z-0" 
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.08) 1px, transparent 1px)", 
          backgroundSize: "40px 40px"
        }} 
      />

      {/* Decorative Center Crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 pointer-events-none z-10 opacity-70">
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/30"></div>
        <div className="absolute left-1/2 top-0 h-full w-[1px] bg-white/30"></div>
      </div>

      {/* Cyberpunk radial spotlight with warm elegant ivory central glow */}
      <div
        id="radial-vignette"
        className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-700"
        style={{
          background: isHeld
            ? "radial-gradient(circle at center, rgba(244, 243, 239, 0.15) 0%, rgba(0, 0, 0, 1) 75%)"
            : "radial-gradient(circle at center, rgba(244, 243, 239, 0.03) 0%, rgba(0, 0, 0, 1) 70%)"
        }}
      />

      {/* Interactive Cyber HUD Overlay */}
      <LabUI isHeld={isHeld} speedFactor={speedFactor} showVideo={showVideo} />

      {/* R3F WebGL Scene */}
      <div id="threejs-canvas-container" className="absolute inset-0 z-0">
        <Canvas
          camera={{
            position: [0, 0, 15],
            fov: isMobile ? 55 : 45,
            near: 0.1,
            far: 1000,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          {/* Saturated modern scene lighting */}
          <ambientLight intensity={0.25} />
          
          <directionalLight
            position={[5, 10, 5]}
            intensity={1.5}
            color="#FFFFFF"
          />
          <directionalLight
            position={[-8, -5, -3]}
            intensity={1.0}
            color="#7A288A"
          />
          <pointLight
            position={[0, 0, 8]}
            intensity={1.2}
            color="#FF69B4"
            distance={20}
          />
          <pointLight
            position={[2, -2, -3]}
            intensity={0.8}
            color="#3399FF"
            distance={15}
          />

          {/* Voxel Hand */}
          <VoxelHand isMobile={isMobile} isHeld={isHeld} speedFactor={speedFactor} />

          {/* Warp-Velocity Flying Pixels */}
          <ParticleField isHeld={isHeld} speedFactor={speedFactor} />
        </Canvas>
      </div>

      {/* Futuristic Cursor Crosshair brackets client side follow */}
      {isHovered && !isMobile && (
        <motion.div
          id="custom-cursor"
          className="fixed pointer-events-none z-40 -translate-x-1/2 -translate-y-1/2 hidden md:block"
          animate={{
            x: mousePos.x,
            y: mousePos.y,
          }}
          transition={{ type: "spring", stiffness: 800, damping: 35 }}
        >
          {/* Central reticle point */}
          <motion.div
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
              isHeld ? "bg-pink-500 shadow-lg shadow-pink-500/50" : "bg-white"
            }`}
            animate={{ scale: isHeld ? 1.5 : 1 }}
          />
          {/* Crosshair brackets */}
          <div className="absolute inset-0 -m-3 flex items-center justify-between w-6 h-6">
            <span className={`w-1 h-[1px] bg-white/20 transition-all duration-300 ${isHeld ? "scale-x-150 bg-pink-500/60" : ""}`} />
            <span className={`w-1 h-[1px] bg-white/20 transition-all duration-300 ${isHeld ? "scale-x-150 bg-pink-500/60" : ""}`} />
          </div>
          <div className="absolute inset-0 -m-3 flex flex-col items-center justify-between w-6 h-6">
            <span className={`w-[1px] h-1 bg-white/20 transition-all duration-300 ${isHeld ? "scale-y-150 bg-pink-500/60" : ""}`} />
            <span className={`w-[1px] h-1 bg-white/20 transition-all duration-300 ${isHeld ? "scale-y-150 bg-pink-500/60" : ""}`} />
          </div>
        </motion.div>
      )}

      {/* Cinematic Autoplay HUD overlay on complete hands touch */}
      <AnimatePresence>
        {showVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black flex items-center justify-center overflow-hidden"
          >
            {/* Absolute fullscreen video */}
            <video
              src="https://res.cloudinary.com/dpvvmuevl/video/upload/q_auto/f_auto/v1781789533/Oiiai_Cat_Psytrance_Remix_-_%E9%B1%BC%E5%A4%B4VishKop_1080p_c4w8sc.mp4"
              autoPlay={true}
              controls={false}
              playsInline={true}
              onEnded={() => setShowVideo(false)}
              className="w-full h-full object-contain"
            />

            {/* Absolute close button in the top right */}
            <button
              onClick={() => setShowVideo(false)}
              className="absolute top-6 right-6 z-[60] p-3 bg-black/40 hover:bg-black/80 text-white border border-white/20 hover:border-white/40 transition-all rounded-full cursor-pointer flex items-center justify-center backdrop-blur-md shadow-lg"
              title="Close Cinematic"
            >
              <X size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
