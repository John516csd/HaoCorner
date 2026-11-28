"use client";

import React, { useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useDeskTheme } from "./DeskContext";
import { playLampClick } from "./desk-sound";
import { EASE_OUT } from "../../lib/motion";

export function DeskLampPull() {
  const { theme, toggleTheme, soundEnabled } = useDeskTheme();
  const isNight = theme === "night";
  const shouldReduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const y = useMotionValue(0);
  const chainY = useTransform(y, (latest) => Math.max(0, latest));

  const pulledDuringDragRef = useRef(false);
  const justDraggedRef = useRef(false);

  const triggerToggle = () => {
    const nextIsNight = !isNight;
    toggleTheme();
    if (soundEnabled) {
      playLampClick(nextIsNight);
    }
  };

  const handleClick = () => {
    if (justDraggedRef.current) {
      justDraggedRef.current = false;
      return;
    }

    if (!shouldReduceMotion) {
      void animate(y, 20, { duration: 0.11, ease: EASE_OUT }).then(() => {
        void animate(y, 0, {
          type: "spring",
          stiffness: 420,
          damping: 18,
        });
      });
    }

    triggerToggle();
  };

  return (
    <div
      className="fixed top-0 right-2 sm:right-6 md:right-10 z-[55] flex flex-col items-center select-none pointer-events-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Miniature Vintage Brass Lamp Canopy peeking from the top edge */}
      <div className="relative z-10 flex flex-col items-center">
        <svg
          width="46"
          height="24"
          viewBox="0 0 46 24"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.22)]"
        >
          {/* Brass stem */}
          <rect x="20" y="0" width="6" height="5" fill="#9a7234" />
          {/* Shade body */}
          <path
            d="M11 5 C11 3.5, 35 3.5, 35 5 L43 21 C43.6 22.2, 42.6 23, 41 23 L5 23 C3.4 23, 2.4 22.2, 3 21 Z"
            fill={isNight ? "#3f533c" : "#4b6147"}
            stroke="#2c3a2a"
            strokeWidth="1.2"
          />
          {/* Brass rim highlight */}
          <path
            d="M4 21.8 L42 21.8"
            stroke="#d4af64"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Warm bulb peek when night mode is active */}
          <ellipse
            cx="23"
            cy="22.5"
            rx="7"
            ry="2.2"
            fill={isNight ? "#ffd984" : "#cbd5e1"}
            opacity={isNight ? 0.95 : 0.45}
          />
        </svg>

        {/* Soft amber bulb halo under shade */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-24 h-16 rounded-full transition-opacity duration-500 blur-xl ${
            isNight ? "opacity-90" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle, rgba(255, 206, 110, 0.72) 0%, rgba(255, 174, 70, 0) 72%)",
          }}
        />
      </div>

      {/* Beaded brass pull chain translated on GPU (no layout height animation) */}
      <motion.div
        aria-hidden="true"
        style={{ y: chainY }}
        className="pointer-events-none absolute -top-[18px] left-1/2 -translate-x-1/2 w-[6px] h-[86px] z-0 will-change-transform"
      >
        <div
          className="w-full h-full mx-auto"
          style={{
            backgroundImage:
              "radial-gradient(circle, #c9a255 1.8px, #856224 2.4px, transparent 2.8px)",
            backgroundSize: "6px 6px",
            backgroundRepeat: "repeat-y",
            backgroundPosition: "center top",
          }}
        />
      </motion.div>

      {/* Pullable / Clickable Brass & Walnut Finial Handle */}
      <motion.button
        type="button"
        style={{ y }}
        drag={shouldReduceMotion ? false : "y"}
        dragConstraints={{ top: 0, bottom: 44 }}
        dragElastic={0.15}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 420, bounceDamping: 22 }}
        onDragStart={() => {
          pulledDuringDragRef.current = false;
        }}
        onDrag={(_event, info) => {
          if (!pulledDuringDragRef.current && info.offset.y >= 22) {
            pulledDuringDragRef.current = true;
            triggerToggle();
          }
        }}
        onDragEnd={(_event, info) => {
          if (Math.abs(info.offset.y) > 4 || Math.abs(info.offset.x) > 4) {
            justDraggedRef.current = true;
            requestAnimationFrame(() => {
              justDraggedRef.current = false;
            });
          }
        }}
        onClick={handleClick}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
        aria-pressed={isNight}
        aria-label={
          isNight
            ? "Switch to daylight desk mode"
            : "Pull lamp cord for warm night desk mode"
        }
        className="pointer-events-auto relative z-10 mt-[34px] flex flex-col items-center p-1.5 cursor-grab active:cursor-grabbing touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
      >
        {/* Finial SVG (brass collar + teardrop walnut knob) */}
        <svg
          width="18"
          height="28"
          viewBox="0 0 18 28"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_3px_5px_rgba(0,0,0,0.28)]"
        >
          {/* Top ring */}
          <circle
            cx="9"
            cy="3.5"
            r="2.4"
            stroke="#c9a255"
            strokeWidth="1.5"
            fill="none"
          />
          {/* Brass collar */}
          <rect x="6" y="5.5" width="6" height="3" rx="1" fill="#d4af64" />
          {/* Walnut teardrop weight */}
          <path
            d="M9 8.5 C13 13, 14.5 17.5, 13.5 21.5 C12.7 24.5, 11 26.5, 9 26.5 C7 26.5, 5.3 24.5, 4.5 21.5 C3.5 17.5, 5 13, 9 8.5 Z"
            fill={isNight ? "#b8743c" : "#6d482b"}
            stroke="#3f2715"
            strokeWidth="1.1"
          />
          {/* Subtle wood sheen */}
          <path
            d="M7.5 13.5 C6.7 16.5, 6.7 19.5, 7.6 22"
            stroke="#eab885"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>

        {/* Handwritten tooltip tag on desktop hover */}
        <span
          className={`hidden sm:block pointer-events-none origin-right absolute right-full mr-2 top-1/2 -translate-y-1/2 whitespace-nowrap px-2.5 py-1 rounded-md border border-dashed font-['Caveat'] text-base leading-none shadow-sm transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            isHovered
              ? "opacity-100 translate-x-0 scale-100"
              : "opacity-0 translate-x-1 scale-95"
          } ${
            isNight
              ? "bg-[#2c241b]/95 border-amber-400/35 text-amber-100"
              : "bg-[#fffcf2]/95 border-gray-300 text-gray-700"
          }`}
        >
          {isNight ? "Pull for daylight ☀️" : "Pull for night lamp 💡"}
        </span>
      </motion.button>
    </div>
  );
}
