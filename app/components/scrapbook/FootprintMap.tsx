"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
} from "lucide-react";
import { Tape } from "../figma-ui/Tape";
import { photoAlbums, type PhotoAlbum } from "../../data/home";
import {
  footprintPins,
  ROOTS_TRAIL_PATH,
  type FootprintLabelPosition,
  type FootprintPinId,
} from "../../data/footprints";
import { useCanDrag } from "../../hooks/use-can-drag";
import {
  SPRING_INDICATOR,
  SPRING_PAPER,
  SPRING_RESET,
  SWAP_ENTER_TRANSITION,
} from "../../lib/motion";
import { InlineCjkText } from "../../modules/home-page/InlineCjkText";
import { useOptionalDeskReset, useOptionalDeskTheme } from "./DeskContext";
import { playCardFlip } from "./desk-sound";

interface FootprintMapProps {
  onSelectFolder: (album: PhotoAlbum) => void;
}

const CHINA_MAINLAND_PATH =
  "M 92 92 L 148 56 L 192 74 L 236 124 L 320 124 L 398 92 L 468 46 L 504 82 L 482 134 L 458 162 L 430 152 L 422 174 L 464 184 L 448 200 L 476 236 L 468 286 L 446 322 L 428 342 L 408 338 L 392 344 L 360 362 L 336 346 L 286 344 L 236 324 L 176 286 L 106 246 L 64 186 L 68 134 Z";

const KOREA_PENINSULA_PATH =
  "M 482 134 L 504 128 L 520 144 L 528 176 L 544 214 L 534 228 L 516 226 L 504 202 L 494 172 L 482 152 Z";

const JEJU_ISLAND_PATH =
  "M 521 258 C 521 250, 535 247, 543 253 C 546 258, 538 264, 526 263 C 522 262, 521 260, 521 258 Z";

const HAINAN_ISLAND_PATH =
  "M 348 378 C 350 370, 364 369, 368 377 C 370 385, 358 393, 349 388 C 346 385, 347 381, 348 378 Z";

const TAIWAN_ISLAND_PATH =
  "M 482 304 C 488 296, 495 304, 494 318 C 492 332, 485 339, 479 332 C 476 322, 477 311, 482 304 Z";

const KYUSHU_EDGE_PATH =
  "M 608 214 L 640 202 L 640 286 L 614 274 L 604 246 Z";

function getLabelPositionClasses(pos: FootprintLabelPosition): string {
  switch (pos) {
    case "left":
      return "right-full mr-1.5 top-1/2 -translate-y-1/2";
    case "right":
      return "left-full ml-1.5 top-1/2 -translate-y-1/2";
    case "top-right":
      return "left-full ml-1 bottom-full mb-0.5";
    case "bottom-left":
      return "right-1 top-full mt-1";
    case "bottom-right":
    default:
      return "left-1 top-full mt-1";
  }
}

export function FootprintMap({ onSelectFolder }: FootprintMapProps) {
  const [activePinId, setActivePinId] = useState<FootprintPinId>("sichuan");
  const [isDraggingCard, setIsDraggingCard] = useState(false);

  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const soundEnabled = useOptionalDeskTheme()?.soundEnabled ?? true;
  const shouldReduceMotion = useReducedMotion();

  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const lastResetRef = useRef(desk?.resetVersion ?? 0);

  useEffect(() => {
    const version = desk?.resetVersion ?? 0;
    if (version !== lastResetRef.current) {
      lastResetRef.current = version;
      void animate(cardX, 0, SPRING_RESET);
      void animate(cardY, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, cardX, cardY]);

  const activeIndex = Math.max(
    0,
    footprintPins.findIndex((pin) => pin.id === activePinId)
  );
  const activePin = footprintPins[activeIndex] ?? footprintPins[0];
  const linkedAlbum = activePin.albumId
    ? photoAlbums.find((album) => album.id === activePin.albumId) ?? null
    : null;
  const coverImage = linkedAlbum?.photos[0]?.src ?? activePin.previewImage;

  const isRootsHighlighted =
    activePin.id === "zhaoqing" ||
    activePin.id === "guangzhou" ||
    activePin.id === "shenzhen";

  const selectPin = (id: FootprintPinId) => {
    if (id === activePinId) return;
    if (soundEnabled) {
      playCardFlip();
    }
    setActivePinId(id);
  };

  const stepPin = (delta: number) => {
    const nextIdx =
      (activeIndex + delta + footprintPins.length) % footprintPins.length;
    selectPin(footprintPins[nextIdx].id);
  };

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-6 w-full max-w-5xl mx-auto">
      {/* Left: Hand-Illustrated Vintage Folded-Paper Atlas */}
      <div
        className="relative w-full lg:w-[63%] select-none"
        style={{ transform: "rotate(-1deg)" }}
      >
        <Tape
          color="yellow"
          rotation={-6}
          className="absolute -top-3 left-8 w-16 h-6 z-30 pointer-events-none"
        />
        <Tape
          color="blue"
          rotation={5}
          className="absolute -bottom-3 right-10 w-16 h-6 z-30 pointer-events-none"
        />

        {/* Atlas sheet wrapper: relative with visible pin labels while inner artwork clips cleanly */}
        <div className="desk-atlas-sheet relative w-full aspect-[640/420] rounded-[8px_14px_10px_12px/12px_8px_12px_8px] border border-amber-900/20 bg-[#dce8e6] shadow-[2px_10px_28px_rgba(0,0,0,0.13)]">
          {/* Clipped parchment, coastline artwork, fold creases & antique inner border */}
          <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
            <svg
              viewBox="0 0 640 420"
              className="w-full h-full block select-none"
              role="img"
              aria-label="Vintage illustrated travel footprint atlas across China and Jeju Island"
            >
              <defs>
                <radialGradient
                  id="atlas-paper-vignette"
                  cx="50%"
                  cy="48%"
                  r="64%"
                >
                  <stop offset="0%" stopColor="#fdf8eb" stopOpacity="0.12" />
                  <stop offset="72%" stopColor="#e8dec4" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#b89f78" stopOpacity="0.32" />
                </radialGradient>
                <filter
                  id="atlas-land-glow"
                  x="-8%"
                  y="-8%"
                  width="116%"
                  height="116%"
                >
                  <feDropShadow
                    dx="0"
                    dy="2"
                    stdDeviation="2.5"
                    floodColor="#7c684a"
                    floodOpacity="0.22"
                  />
                </filter>
              </defs>

              {/* Soft watercolor sea wash */}
              <rect width="640" height="420" fill="#d9e7e4" />

              {/* Vintage latitude & longitude graticule lines */}
              <g
                stroke="#9a8970"
                strokeWidth="0.8"
                strokeDasharray="3 5"
                opacity="0.24"
              >
                <line x1="0" y1="84" x2="640" y2="84" />
                <line x1="0" y1="168" x2="640" y2="168" />
                <line x1="0" y1="252" x2="640" y2="252" />
                <line x1="0" y1="336" x2="640" y2="336" />
                <line x1="128" y1="0" x2="128" y2="420" />
                <line x1="256" y1="0" x2="256" y2="420" />
                <line x1="384" y1="0" x2="384" y2="420" />
                <line x1="512" y1="0" x2="512" y2="420" />
              </g>

              {/* Faint coastal water ripples */}
              <g
                fill="none"
                stroke="#8aa8a4"
                strokeWidth="1"
                opacity="0.35"
              >
                <path d={CHINA_MAINLAND_PATH} strokeWidth="6" opacity="0.25" />
                <path d="M 488 278 Q 502 272 516 278" strokeLinecap="round" />
                <path d="M 548 276 Q 562 270 576 276" strokeLinecap="round" />
                <path d="M 424 382 Q 442 375 460 382" strokeLinecap="round" />
                <path d="M 434 394 Q 448 388 462 394" strokeLinecap="round" />
              </g>

              {/* Antique parchment landmasses */}
              <g
                filter="url(#atlas-land-glow)"
                fill="#f4e9d3"
                stroke="#8c7659"
                strokeWidth="1.4"
                strokeLinejoin="round"
              >
                <path d={CHINA_MAINLAND_PATH} />
                <path d={KOREA_PENINSULA_PATH} />
                <path d={JEJU_ISLAND_PATH} />
                <path d={HAINAN_ISLAND_PATH} />
                <path d={TAIWAN_ISLAND_PATH} />
                <path d={KYUSHU_EDGE_PATH} />
              </g>

              {/* Sepia hand-drawn terrain doodles (snow peaks & spruce trees) */}
              <g
                fill="none"
                stroke="#9c8360"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.52"
              >
                {/* Xinjiang Tianshan snow peaks */}
                <path d="M 136 106 L 146 88 L 156 106" />
                <path d="M 149 106 L 158 92 L 168 106" />
                <path d="M 142 95 L 146 97 L 150 95" />
                {/* Xinjiang spruce doodles */}
                <path d="M 96 146 L 101 134 L 106 146 Z" />
                <path d="M 105 150 L 109 140 L 113 150 Z" />

                {/* Sichuan Gongga snow peaks */}
                <path d="M 234 226 L 246 205 L 258 226" />
                <path d="M 250 226 L 260 211 L 270 226" />
                <path d="M 241 214 L 246 216 L 251 214" />

                {/* Tiny Tibetan / highland plateaus dots */}
                <path d="M 184 220 Q 204 214 224 220" strokeDasharray="2 3" />
                <path d="M 194 232 Q 212 227 228 232" strokeDasharray="2 3" />
              </g>

              {/* Pearl River Delta Roots Dotted Trail */}
              <path
                d={ROOTS_TRAIL_PATH}
                fill="none"
                stroke="#7c6d4f"
                strokeWidth={isRootsHighlighted ? 2.2 : 1.5}
                strokeDasharray="3 4"
                strokeLinecap="round"
                opacity={isRootsHighlighted ? 0.92 : 0.48}
              />

              {/* Dotted Flight Arcs from Shenzhen */}
              {footprintPins.map((pin) => {
                if (!pin.flightArc) return null;
                const isActive = pin.id === activePin.id;
                return (
                  <g key={`arc-${pin.id}`}>
                    <path
                      d={pin.flightArc.path}
                      fill="none"
                      stroke="#c94f3d"
                      strokeWidth={isActive ? 2.2 : 1.5}
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                      opacity={isActive ? 0.92 : 0.36}
                    />
                    <g
                      transform={`translate(${pin.flightArc.planeX}, ${pin.flightArc.planeY}) rotate(${pin.flightArc.planeAngle})`}
                      opacity={isActive ? 0.95 : 0.45}
                    >
                      <path
                        d="M -6 -4 L 7 0 L -6 4 L -3 0 Z"
                        fill="#c94f3d"
                      />
                    </g>
                  </g>
                );
              })}

              {/* Vintage Compass Rose (bottom-left) */}
              <g transform="translate(64, 356)" opacity="0.72">
                <circle
                  cx="0"
                  cy="0"
                  r="19"
                  fill="#f8f2e2"
                  fillOpacity="0.65"
                  stroke="#8c7659"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <path
                  d="M 0 -17 L 3.8 -3.8 L 17 0 L 3.8 3.8 L 0 17 L -3.8 3.8 L -17 0 L -3.8 -3.8 Z"
                  fill="none"
                  stroke="#7c6648"
                  strokeWidth="1.1"
                />
                <path d="M 0 -17 L 3.5 -3.5 L 0 0 L -3.5 -3.5 Z" fill="#c94f3d" />
                <text
                  x="0"
                  y="-22"
                  textAnchor="middle"
                  fill="#6e5a3e"
                  fontSize="10"
                  fontWeight="700"
                  style={{ fontFamily: "Kalam, cursive" }}
                >
                  N
                </text>
              </g>

              {/* Hand-lettered bottom-left cartouche next to compass rose */}
              <g transform="translate(104, 349)" opacity="0.82">
                <text
                  x="0"
                  y="4"
                  fill="#5e4b32"
                  fontSize="15"
                  fontWeight="700"
                  style={{ fontFamily: "Kalam, cursive" }}
                >
                  Footprint Atlas
                </text>
                <text
                  x="0"
                  y="21"
                  fill="#7c6648"
                  fontSize="13"
                  style={{ fontFamily: "Caveat, cursive" }}
                >
                  6 stops · 4 photo albums
                </text>
              </g>

              {/* Soft antique vignette */}
              <rect
                width="640"
                height="420"
                fill="url(#atlas-paper-vignette)"
                pointerEvents="none"
              />
            </svg>

            {/* 3-Panel Fold Crease Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <div
                className="absolute inset-y-0 left-1/3 w-3 -translate-x-1/2"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(120,96,64,0.09) 0%, rgba(255,252,244,0.34) 48%, rgba(120,96,64,0.12) 100%)",
                }}
              />
              <div
                className="absolute inset-y-0 left-2/3 w-3 -translate-x-1/2"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(120,96,64,0.1) 0%, rgba(255,252,244,0.34) 52%, rgba(120,96,64,0.09) 100%)",
                }}
              />
              <div
                className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(120,96,64,0.08) 0%, rgba(255,252,244,0.28) 50%, rgba(120,96,64,0.09) 100%)",
                }}
              />
              {/* Double antique hairline inner frame */}
              <div className="absolute inset-2 rounded-[6px] border border-amber-900/20" />
              <div className="absolute inset-3 rounded-[4px] border border-amber-900/10" />
            </div>
          </div>

          {/* Unclipped Interactive Pushpin Layer */}
          <div className="absolute inset-0 z-20 overflow-visible">
            {footprintPins.map((pin) => {
              const isActive = pin.id === activePin.id;
              const isAlbum = pin.kind === "album";
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => selectPin(pin.id)}
                  aria-pressed={isActive}
                  aria-label={`Select ${pin.name} (${pin.region})`}
                  style={{
                    left: `${(pin.x / 640) * 100}%`,
                    top: `${(pin.y / 420) * 100}%`,
                  }}
                  className={`group/pin absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-full ${
                    isActive ? "z-30" : "z-20 hover:z-30"
                  }`}
                >
                  {/* Animated ink halo around active pin */}
                  {isActive && (
                    <motion.span
                      layoutId="atlas-active-pin-ring"
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 rounded-full border-2 border-dashed border-[#c94f3d]/85 bg-amber-200/30"
                      transition={SPRING_INDICATOR}
                    />
                  )}

                  {/* Tactile 3D Pushpin SVG */}
                  <span
                    className={`relative block transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-active/pin:scale-95 ${
                      isActive
                        ? "scale-125 -translate-y-0.5"
                        : "group-hover/pin:scale-115 group-hover/pin:-translate-y-0.5"
                    }`}
                  >
                    <svg
                      width="20"
                      height="24"
                      viewBox="0 0 20 24"
                      fill="none"
                      aria-hidden="true"
                      className="overflow-visible drop-shadow-[0_2px_2px_rgba(0,0,0,0.28)]"
                    >
                      {/* Needle shadow & tip */}
                      <path
                        d="M 10 13 L 10 22"
                        stroke="#4b4237"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      {/* Pushpin collar */}
                      <ellipse
                        cx="10"
                        cy="11.5"
                        rx="5.5"
                        ry="2.3"
                        fill={isAlbum ? "#a33327" : "#8b5e18"}
                      />
                      {/* Glossy pushpin head */}
                      <circle
                        cx="10"
                        cy="7.5"
                        r="6"
                        fill={isAlbum ? "#dc4c3e" : "#b9822c"}
                        stroke="#fdfaf3"
                        strokeWidth="1.2"
                      />
                      <circle
                        cx="8"
                        cy="5.5"
                        r="1.8"
                        fill="#ffffff"
                        fillOpacity="0.55"
                      />
                    </svg>
                  </span>

                  {/* Handwritten paper label tag */}
                  <span
                    className={`pointer-events-none absolute whitespace-nowrap font-['Kalam'] text-[9.5px] sm:text-xs font-bold leading-none px-1 sm:px-1.5 py-0.5 rounded-[4px] border transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] shadow-[0_1px_4px_rgba(0,0,0,0.12)] ${getLabelPositionClasses(
                      pin.labelPosition
                    )} ${
                      isActive
                        ? "bg-[#fff8dd] text-stone-900 border-amber-700/45 scale-105"
                        : "bg-[#fcf8ec]/92 text-stone-700 border-amber-900/20 group-hover/pin:bg-[#fff8dd] group-hover/pin:text-stone-900"
                    }`}
                  >
                    {isAlbum && (
                      <span
                        aria-hidden="true"
                        className="inline-block w-1.5 h-1.5 rounded-full bg-[#dc4c3e] mr-1 align-middle"
                      />
                    )}
                    {pin.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: 1:1 Draggable Mini-Polaroid Field Note */}
      <motion.div
        style={{ x: cardX, y: cardY }}
        drag={canDrag}
        dragMomentum={false}
        dragElastic={0}
        onDragStart={() => setIsDraggingCard(true)}
        onDragEnd={(_event, info) => {
          setIsDraggingCard(false);
          if (Math.hypot(info.offset.x, info.offset.y) > 4) {
            desk?.reportMoved();
          }
        }}
        initial={false}
        animate={{
          rotate: isDraggingCard ? 0 : 2.2,
          scale: isDraggingCard ? 1.03 : 1,
        }}
        whileHover={
          shouldReduceMotion || !canDrag
            ? undefined
            : {
                rotate: 1,
                scale: 1.01,
              }
        }
        transition={SPRING_PAPER}
        className={`relative w-full max-w-[320px] lg:w-[34%] lg:-ml-4 z-30 shrink-0 select-none ${
          canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y"
        }`}
      >
        <Tape
          color={activePin.tapeColor}
          rotation={-2}
          isDragging={isDraggingCard}
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 z-20 pointer-events-none"
        />

        <div className="desk-atlas-polaroid relative bg-[#fffdf8] rounded-[4px] border border-stone-900/[0.08] shadow-[2px_10px_24px_rgba(0,0,0,0.14)] p-3.5 pb-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activePin.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 6, rotate: -0.6, filter: "blur(2px)" }
              }
              animate={{
                opacity: 1,
                y: 0,
                rotate: 0,
                filter: "blur(0px)",
              }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, rotate: 0.6, filter: "blur(2px)" }
              }
              transition={SWAP_ENTER_TRANSITION}
            >
              {/* Photo Frame */}
              {linkedAlbum ? (
                <button
                  type="button"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  onClick={() => onSelectFolder(linkedAlbum)}
                  aria-label={`Open ${linkedAlbum.title} photo album`}
                  className="group/thumb relative block w-full aspect-[4/3] bg-stone-100 rounded-[2px] overflow-hidden border border-stone-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <img
                    src={coverImage}
                    alt={`${activePin.name} highlight`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-105 select-none pointer-events-none"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-stone-900/75 px-2.5 py-0.5 font-['Caveat'] text-sm text-amber-50 backdrop-blur-xs">
                    <Camera size={12} />
                    {linkedAlbum.photos.length} photos
                  </span>
                </button>
              ) : (
                <div className="relative w-full aspect-[4/3] bg-stone-100 rounded-[2px] overflow-hidden border border-stone-200/70">
                  <img
                    src={coverImage}
                    alt={activePin.name}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-stone-900/70 px-2.5 py-0.5 font-['Caveat'] text-sm text-amber-50">
                    <Compass size={12} />
                    chapter pin
                  </span>
                </div>
              )}

              {/* Heading + Date / Coordinates */}
              <div className="mt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-['Kalam'] font-bold text-xl text-stone-900 leading-tight">
                    {activePin.name}
                  </h3>
                  <span className="font-['Caveat'] text-base text-stone-500 shrink-0">
                    {activePin.date}
                  </span>
                </div>
                <p className="font-['Caveat'] text-base text-stone-500 leading-snug">
                  {activePin.region} · {activePin.coords}
                </p>
              </div>

              {/* Handwritten Story Excerpt */}
              <p className="mt-2 font-['Caveat'] text-lg leading-snug text-stone-700">
                <InlineCjkText
                  text={activePin.excerpt}
                  className="font-story-cn text-[0.92em]"
                />
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Action & Stepper Row */}
          <div className="border-t border-dashed border-stone-300/70 pt-2.5 mt-3 flex items-center justify-between gap-2">
            {linkedAlbum ? (
              <button
                type="button"
                onPointerDownCapture={(e) => e.stopPropagation()}
                onClick={() => onSelectFolder(linkedAlbum)}
                className="inline-flex items-center gap-1 font-['Kalam'] font-bold text-sm sm:text-base text-stone-800 underline decoration-wavy decoration-amber-500/85 underline-offset-4 hover:text-amber-900 active:scale-[0.97] transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                <Camera size={14} className="text-[#c94f3d]" />
                Open album
                <ArrowUpRight size={14} />
              </button>
            ) : (
              <a
                href="#about"
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 font-['Kalam'] font-bold text-sm sm:text-base text-stone-700 underline decoration-wavy decoration-amber-600/70 underline-offset-4 hover:text-stone-900 active:scale-[0.97] transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                See in My Journey ↑
              </a>
            )}

            <div
              onPointerDownCapture={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => stepPin(-1)}
                aria-label="Previous footprint stop"
                className="p-1 rounded hover:bg-stone-900/5 text-stone-600 hover:text-stone-900 active:scale-[0.95] transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-['Caveat'] text-base text-stone-500 tabular-nums min-w-[40px] text-center">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(footprintPins.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => stepPin(1)}
                aria-label="Next footprint stop"
                className="p-1 rounded hover:bg-stone-900/5 text-stone-600 hover:text-stone-900 active:scale-[0.95] transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
