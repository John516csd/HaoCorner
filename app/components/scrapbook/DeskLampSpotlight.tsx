"use client";

import React, { useEffect, useRef } from "react";
import { useDeskTheme } from "./DeskContext";

export function DeskLampSpotlight() {
  const { theme } = useDeskTheme();
  const isNight = theme === "night";
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNight || typeof window === "undefined") return;

    const canFollowPointer =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

    if (!canFollowPointer) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.72;
    let targetY = window.innerHeight * 0.25;
    let currentX = targetX;
    let currentY = targetY;

    const applyTransform = (x: number, y: number) => {
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      if (Math.hypot(targetX - currentX, targetY - currentY) < 0.4) {
        currentX = targetX;
        currentY = targetY;
        applyTransform(currentX, currentY);
        rafId = 0;
        return;
      }

      applyTransform(currentX, currentY);
      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    applyTransform(currentX, currentY);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isNight]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-[15] overflow-hidden transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        isNight ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Top-right warm tungsten desk lamp wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 760px at 88% 4%, rgba(255, 200, 118, 0.14) 0%, rgba(255, 180, 90, 0.05) 45%, transparent 78%)",
        }}
      />

      {/* Pointer-following warm light pool: only mounted when night lamp is active */}
      {isNight && (
        <div
          ref={glowRef}
          className="hidden lg:block fixed top-0 left-0 w-[840px] h-[840px] -ml-[420px] -mt-[420px] will-change-transform pointer-events-none"
          style={{
            transform: "translate3d(72vw, 24vh, 0)",
            background:
              "radial-gradient(circle 420px at center, rgba(255, 214, 145, 0.09) 0%, rgba(255, 195, 110, 0.03) 42%, transparent 72%)",
          }}
        />
      )}

      {/* Cozy dark perimeter vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 55% 42%, transparent 52%, rgba(10, 7, 5, 0.42) 100%)",
        }}
      />
    </div>
  );
}
