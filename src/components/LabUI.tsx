import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Info, X, Zap, Cpu, Eye, Compass, MousePointerClick, Twitter } from "lucide-react";

interface LabUIProps {
  isHeld: boolean;
  speedFactor: number;
  showVideo?: boolean;
}

export default function LabUI({ isHeld, speedFactor, showVideo = false }: LabUIProps) {
  const [timerStr, setTimerStr] = useState("00:00:000");
  const [showLearnMore, setShowLearnMore] = useState(false);

  // High-performance dynamic stopwatch updating at 60FPS
  useEffect(() => {
    const startTime = performance.now();
    let frameId: number;

    const tick = () => {
      const diff = performance.now() - startTime;
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const ms = Math.floor(diff % 1000);

      const minsStr = mins.toString().padStart(2, "0");
      const secsStr = secs.toString().padStart(2, "0");
      const msStr = ms.toString().padStart(3, "0");

      setTimerStr(`${minsStr}:${secsStr}:${msStr}`);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className={`absolute inset-0 ${showVideo ? "z-[55]" : "z-10"} pointer-events-none flex flex-col justify-between p-8 md:p-10 select-none`}>
      
      {/* HEADER ROW */}
      <header className="flex justify-between items-start w-full">
        {/* Top-Left */}
        <div className="flex flex-col gap-1 pointer-events-auto items-start">
          <div className="text-[12px] tracking-[0.2em] opacity-90 text-white font-mono uppercase">
            PromptedDev
          </div>
          <button
            id="btn-learn-more"
            onClick={() => setShowLearnMore(true)}
            className="text-[10px] tracking-[0.3em] opacity-40 hover:opacity-100 border-t border-white/20 pt-1 cursor-pointer transition-all font-mono uppercase text-left w-full mt-0.5 active:scale-95 duration-150"
          >
            LEARN MORE
          </button>
        </div>

        {/* Top-Right */}
        <div className="text-right flex flex-col items-end">
        </div>
      </header>

      {/* CENTRAL / HELPER INSTRUCTIONS - Fade out when holding mouse to avoid clutter */}
      <AnimatePresence>
        {!isHeld && (
          <motion.div
            initial={{ opacity: 1, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="self-center flex flex-col items-center gap-2 text-center"
          >
            <div className="flex items-center gap-2 text-[10px] md:text-xs font-mono text-white/30 tracking-widest animate-pulse">
              <MousePointerClick size={12} className="text-white/40" />
              <span>CLICK & HOLD ANYWHERE TO ENGAGE HYPERDRIVE</span>
            </div>
            <div className="flex items-center gap-1.5 text-[9px] md:text-[10px] font-mono text-white/20 tracking-wider">
              <span>MOVE CURSOR TO ROTATE VOXEL HAND</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER ROW */}
      {!showVideo && (
        <footer className="flex justify-between items-end w-full">
          {/* Bottom-Left */}
          <div className="flex flex-col items-start">
            <div className="text-[16px] tracking-[0.1em] font-light text-white font-mono tabular-nums">
              {timerStr}
            </div>
          </div>

          {/* Bottom-Right */}
          <div className="flex flex-col items-end font-mono pointer-events-auto">
            <div className="text-[14px] tracking-[0.15em] opacity-90 text-white font-mono uppercase">
              HOLD FOR SPEED | {speedFactor.toFixed(2)}x
            </div>
            <div className="w-32 h-[1px] bg-white/20 mt-2 relative overflow-hidden">
              <motion.div
                className="absolute left-0 top-0 h-full bg-white"
                animate={{ width: `${(speedFactor / 20.0) * 100}%` }}
                transition={{ duration: 0.15 }}
              />
            </div>
          </div>
        </footer>
      )}

      {/* DETAILED LAB OVERLAY (MODAL INTERACTION) */}
      <AnimatePresence>
        {showLearnMore && (
          <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md pointer-events-auto z-50">
            <motion.div
              id="learn-more-panel"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative max-w-xl w-full bg-[#0d0d0d] border border-white/10 rounded-xl p-6 md:p-8 flex flex-col gap-6 shadow-2xl shadow-pink-500/5 select-text"
            >
              {/* Close Button */}
              <button
                id="btn-close-learn"
                onClick={() => setShowLearnMore(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* Title Header */}
              <div className="flex flex-col gap-1 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-pink-500">
                  <Cpu size={18} />
                  <span className="font-mono text-xs uppercase tracking-widest font-black">
                    EXPERIMENTAL BUILD // PROMPTEDDEV
                  </span>
                </div>
                <h3 className="text-white text-xl font-bold font-sans tracking-tight">
                  No-Code Digital Art Experiment
                </h3>
              </div>

              {/* Functional Content Grid */}
              <div className="flex flex-col gap-5 text-stone-300 font-sans text-sm leading-relaxed">
                <p>
                  This application is a high-fidelity creative digital art experiment created entirely using <strong className="text-white font-semibold">no-code tools</strong>. It explores the relationship between touch, speed, and responsive visual canvases.
                </p>

                <p className="text-stone-400">
                  Move your cursor to orbit and tilt the voxel scene. Click and hold anywhere to build momentum, drawing the hands together and driving the colorful particle field to warp speeds.
                </p>

                <div className="mt-2 p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-white">
                    <Twitter size={16} className="text-pink-500" />
                    <span className="font-mono text-xs uppercase tracking-wider font-bold">Follow the Creator</span>
                  </div>
                  <p className="text-xs text-stone-400 leading-normal">
                    Follow me on Twitter/X to check out more interactive digital experiences, generative design, and advanced AI creations.
                  </p>
                  <a
                    href="https://x.com/prompteddev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-neutral-200 text-black font-sans font-bold text-xs rounded-lg transition-all shadow-lg hover:shadow-white/5 pointer-events-auto self-start"
                  >
                    <Twitter size={14} className="fill-black text-black" />
                    <span>Follow @prompteddev</span>
                  </a>
                </div>
              </div>

              {/* Backing footer */}
              <div className="flex items-center justify-end border-t border-white/10 pt-4 font-mono text-[10px] text-white/40 uppercase tracking-widest mt-2">
                <button
                  id="btn-dismiss-learn"
                  onClick={() => setShowLearnMore(false)}
                  className="px-3 py-1 border border-white/20 hover:border-white text-white rounded transition-colors uppercase tracking-widest cursor-pointer text-[9px] font-bold"
                >
                  DISMISS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
