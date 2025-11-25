import { motion, AnimatePresence } from "framer-motion";
import { Power } from "lucide-react";
import { useState } from "react";

interface ConnectButtonProps {
  isConnected: boolean;
  onToggle: () => void;
}

export function ConnectButton({ isConnected, onToggle }: ConnectButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative flex justify-center items-center py-12">
      {/* Ripple Effect Container */}
      <div className="absolute inset-0 flex justify-center items-center z-0 pointer-events-none">
        <AnimatePresence>
          {isConnected && (
            <>
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0.5, scale: 1 }}
                  animate={{ opacity: 0, scale: 2.5 }}
                  transition={{
                    repeat: Infinity,
                    duration: 3,
                    delay: i * 0.8,
                    ease: "easeOut",
                  }}
                  className="absolute w-40 h-40 rounded-full border border-primary/30"
                />
              ))}
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Main Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={onToggle}
        className={`
          relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center
          transition-all duration-500 shadow-2xl backdrop-blur-md border-4
          ${isConnected 
            ? "bg-primary/10 border-primary shadow-[0_0_50px_rgba(6,182,212,0.3)]" 
            : "bg-zinc-900/80 border-zinc-700 shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:border-zinc-500"}
        `}
      >
        <div className={`
          mb-2 transition-colors duration-500
          ${isConnected ? "text-primary" : "text-zinc-400"}
        `}>
          <Power size={48} strokeWidth={isConnected ? 3 : 2} />
        </div>
        <span className={`
          font-display font-bold text-lg tracking-wider uppercase
          ${isConnected ? "text-primary" : "text-zinc-500"}
        `}>
          {isConnected ? "Connected" : "Connect"}
        </span>
        
        {/* Status Indicator Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={isConnected ? "currentColor" : "transparent"}
            strokeWidth="2"
            className="text-primary"
            strokeDasharray="289"
            strokeDashoffset={isConnected ? "0" : "289"}
            style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
          />
        </svg>
      </motion.button>
    </div>
  );
}
