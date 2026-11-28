"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useDesk } from "./DeskContext";
import { playStampThud } from "./desk-sound";
import { getStampPreset } from "./stamp-presets";
import type { RubberStamp3DHandle } from "./RubberStamp3D";

const RubberStamp3D = dynamic(() => import("./RubberStamp3D"), { ssr: false });

interface StampLayerProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function StampLayer({ containerRef }: StampLayerProps) {
  const {
    theme,
    stamps,
    stampMode,
    setStampMode,
    activeStampId,
    addStamp,
    soundEnabled,
  } = useDesk();
  const isNight = theme === "night";
  const shouldReduceMotion = useReducedMotion();
  const [useFallback2D, setUseFallback2D] = useState(false);

  const stamp3DRef = useRef<RubberStamp3DHandle | null>(null);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const isMousePressingRef = useRef(false);
  const ghostRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const ghostCoordsRef = useRef({ x: -999, y: -999, visible: false });

  const activePreset = getStampPreset(activeStampId);
  const activeColor = isNight ? activePreset.inkNight : activePreset.inkDay;
  const use3D = !shouldReduceMotion && !useFallback2D;

  const commitStampAt = useCallback(
    (clientX: number, clientY: number, rotation: number) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const xPercent = Math.min(
        97,
        Math.max(3, ((clientX - rect.left) / rect.width) * 100)
      );
      const y = clientY - rect.top;
      const scale = Math.round((0.95 + Math.random() * 0.08) * 100) / 100;

      addStamp({
        presetId: activeStampId,
        xPercent,
        y,
        rotation,
        scale,
      });

      if (soundEnabled) {
        playStampThud();
      }
    },
    [activeStampId, addStamp, containerRef, soundEnabled]
  );

  useEffect(() => {
    if (!stampMode) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setStampMode(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [stampMode, setStampMode]);

  useEffect(() => {
    if (!stampMode) {
      isMousePressingRef.current = false;
      return;
    }

    const handleWindowPointerUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && isMousePressingRef.current) {
        isMousePressingRef.current = false;
        stamp3DRef.current?.release();
      }
    };

    window.addEventListener("pointerup", handleWindowPointerUp);
    return () => window.removeEventListener("pointerup", handleWindowPointerUp);
  }, [stampMode]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const syncGhost = () => {
    rafRef.current = 0;
    const ghost = ghostRef.current;
    if (!ghost) return;
    const { x, y, visible } = ghostCoordsRef.current;
    ghost.style.opacity = visible ? "0.45" : "0";
    ghost.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-6deg)`;
  };

  const handleOverlayPointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType !== "mouse") return;

    if (use3D && stamp3DRef.current) {
      stamp3DRef.current.move(event.clientX, event.clientY);
      return;
    }

    ghostCoordsRef.current = {
      x: event.clientX,
      y: event.clientY,
      visible: true,
    };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(syncGhost);
    }
  };

  const hidePreview = () => {
    if (use3D && stamp3DRef.current) {
      if (isMousePressingRef.current) {
        isMousePressingRef.current = false;
        stamp3DRef.current.release();
      }
      stamp3DRef.current.hide();
      return;
    }

    ghostCoordsRef.current.visible = false;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(syncGhost);
    }
  };

  const handleOverlayPointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType === "mouse") {
      if (event.button !== 0) return;

      if (use3D && stamp3DRef.current) {
        isMousePressingRef.current = true;
        const rotation = Math.round((Math.random() * 20 - 10) * 10) / 10;
        const { clientX, clientY } = event;
        stamp3DRef.current.pressDown(clientX, clientY, rotation, () => {
          commitStampAt(clientX, clientY, rotation);
        });
        return;
      }
    }

    pointerDownRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleOverlayPointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType === "mouse" && use3D && stamp3DRef.current) {
      if (isMousePressingRef.current) {
        isMousePressingRef.current = false;
        stamp3DRef.current.release();
      }
      return;
    }

    const start = pointerDownRef.current;
    pointerDownRef.current = null;
    if (!start) return;

    const distance = Math.hypot(
      event.clientX - start.x,
      event.clientY - start.y
    );
    if (distance >= 8) return;

    const rotation = Math.round((Math.random() * 20 - 10) * 10) / 10;
    const { clientX, clientY } = event;

    if (use3D && stamp3DRef.current) {
      stamp3DRef.current.tapStamp(clientX, clientY, rotation, () => {
        commitStampAt(clientX, clientY, rotation);
      });
      return;
    }

    commitStampAt(clientX, clientY, rotation);
  };

  return (
    <>
      {/* Crisp paper-tooth dry-ink micro-speckle texture (no blurry displacement) */}
      <svg
        aria-hidden="true"
        className="absolute w-0 h-0 overflow-hidden pointer-events-none"
      >
        <defs>
          <filter
            id="desk-rubber-stamp-grain"
            x="-4%"
            y="-4%"
            width="108%"
            height="108%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.15"
              numOctaves="1"
              seed="11"
              result="paperTooth"
            />
            <feColorMatrix
              in="paperTooth"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0.88"
              result="inkMask"
            />
            <feComposite in="SourceGraphic" in2="inkMask" operator="in" />
          </filter>
        </defs>
      </svg>

      {/* Document-anchored rendered stamps */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
      >
        <AnimatePresence>
          {stamps.map((stamp) => {
            const preset = getStampPreset(stamp.presetId);
            const inkColor = isNight ? preset.inkNight : preset.inkDay;
            return (
              <div
                key={stamp.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 select-none [contain:layout_paint]"
                style={{
                  left: `${stamp.xPercent}%`,
                  top: `${stamp.y}px`,
                }}
              >
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0.88 }
                      : {
                          scale: 1.08,
                          opacity: 0.55,
                          rotate: stamp.rotation,
                        }
                  }
                  animate={{
                    scale: stamp.scale,
                    opacity: isNight ? 0.92 : 0.9,
                    rotate: stamp.rotation,
                  }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { scale: 0.85, opacity: 0 }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.1 }
                      : { duration: 0.14, ease: "easeOut" }
                  }
                  className="desk-stamp-ink desk-stamp-textured"
                  style={{
                    width: preset.width,
                    height: preset.height,
                  }}
                >
                  {preset.renderSvg(inkColor, stamp.id)}
                </motion.div>
              </div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Full-viewport interactive stamping overlay when stamp mode is active */}
      {stampMode && (
        <>
          <div
            role="application"
            aria-label="Stamp canvas — click anywhere to place a stamp, press Escape to exit"
            className={`fixed inset-0 z-[45] touch-pan-y ${
              use3D ? "lg:cursor-none cursor-pointer" : "cursor-crosshair"
            }`}
            onPointerDown={handleOverlayPointerDown}
            onPointerUp={handleOverlayPointerUp}
            onPointerMove={handleOverlayPointerMove}
            onPointerLeave={hidePreview}
            onPointerCancel={() => {
              pointerDownRef.current = null;
              hidePreview();
            }}
          />

          {use3D ? (
            <RubberStamp3D
              apiRef={stamp3DRef}
              preset={activePreset}
              theme={theme}
              onFallback={() => setUseFallback2D(true)}
            />
          ) : (
            <div
              ref={ghostRef}
              aria-hidden="true"
              className="hidden lg:block pointer-events-none fixed top-0 left-0 z-[46] opacity-0 transition-opacity duration-75"
            >
              <div
                className="desk-stamp-ink"
                style={{
                  width: activePreset.width,
                  height: activePreset.height,
                  marginLeft: -activePreset.width / 2,
                  marginTop: -activePreset.height / 2,
                }}
              >
                {activePreset.renderSvg(activeColor, "ghost-preview")}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
