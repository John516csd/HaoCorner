"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { Tape } from "../figma-ui/Tape";
import {
  deskGearItems,
  type DeskGearId,
  type DeskGearItem,
} from "../../data/desk";
import { useCanDrag } from "../../hooks/use-can-drag";
import {
  SPRING_INDICATOR,
  SPRING_PAPER,
  SPRING_RESET,
  SWAP_ENTER_TRANSITION,
} from "../../lib/motion";
import { InlineCjkText } from "../../modules/home-page/InlineCjkText";
import { useOptionalDeskReset } from "./DeskContext";

function renderGearSvg(id: DeskGearId) {
  if (id === "fujifilm") {
    return (
      <svg
        width="104"
        height="76"
        viewBox="0 0 104 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="desk-fuji-top" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e4e4e7" />
            <stop offset="50%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <radialGradient id="desk-fuji-lens" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#0f766e" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
        {/* Die-cut white sticker silhouette */}
        <g
          stroke="#fcfaf4"
          strokeWidth="9"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="#fcfaf4"
        >
          <rect x="20" y="10" width="12" height="8" rx="2" />
          <rect x="64" y="11" width="10" height="7" rx="2" />
          <rect x="11" y="17" width="82" height="49" rx="7" />
        </g>

        {/* Shutter button & exposure dials */}
        <rect x="20" y="10" width="12" height="7" rx="1.8" fill="#64748b" />
        <rect x="23" y="8" width="6" height="3" rx="1" fill="#dc2626" />
        <rect x="64" y="11" width="11" height="6" rx="1.5" fill="#94a3b8" />

        {/* Silver top plate */}
        <rect x="11" y="17" width="82" height="15" rx="6" fill="url(#desk-fuji-top)" />
        {/* Leatherette black body */}
        <rect x="11" y="29" width="82" height="37" rx="6" fill="#202226" />
        <rect x="11" y="29" width="82" height="3" fill="#334155" />

        {/* Rangefinder optical viewfinder & AF window */}
        <rect
          x="18"
          y="20.5"
          width="13"
          height="7.5"
          rx="1.5"
          fill="#0f172a"
          stroke="#94a3b8"
          strokeWidth="1"
        />
        <rect
          x="36"
          y="21.5"
          width="6"
          height="5"
          rx="1"
          fill="#fef3c7"
          stroke="#94a3b8"
          strokeWidth="0.8"
        />

        {/* Multi-coated prime lens barrel */}
        <circle cx="56" cy="45" r="19.5" fill="#334155" stroke="#cbd5e1" strokeWidth="1.5" />
        <circle cx="56" cy="45" r="15.5" fill="#18181b" stroke="#64748b" strokeWidth="1.2" />
        <circle cx="56" cy="45" r="11.5" fill="url(#desk-fuji-lens)" />
        {/* Lens specular highlight */}
        <path
          d="M49 38.5 A 9 9 0 0 1 59 35.5"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="59.5" cy="48.5" r="2" fill="#ffffff" fillOpacity="0.25" />

        {/* Subtle red Fuji accent dot */}
        <circle cx="83" cy="23.5" r="2" fill="#dc2626" />
      </svg>
    );
  }

  if (id === "headphones") {
    return (
      <svg
        width="92"
        height="82"
        viewBox="0 0 92 82"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Die-cut white sticker silhouette */}
        <g
          stroke="#fcfaf4"
          strokeWidth="9"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="#fcfaf4"
        >
          <path d="M18 46 C18 22, 30 11, 46 11 C62 11, 74 22, 74 46" fill="none" strokeWidth="16" />
          <rect x="11" y="42" width="17" height="27" rx="8" />
          <rect x="64" y="42" width="17" height="27" rx="8" />
        </g>

        {/* Brushed aluminum yokes */}
        <path
          d="M19 46 V39 M73 46 V39"
          stroke="#94a3b8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Stitched leather headband */}
        <path
          d="M19 42 C19 21, 31 12, 46 12 C61 12, 73 21, 73 42"
          stroke="#4b3222"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M23 36 C25 22, 34 15, 46 15 C58 15, 67 22, 69 36"
          stroke="#7c5338"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 3"
        />

        {/* Matte graphite earcups & soft cushions */}
        <rect x="11" y="42" width="16" height="27" rx="7.5" fill="#27272a" />
        <rect x="21" y="44" width="6.5" height="23" rx="3" fill="#3f3f46" />
        <circle cx="17.5" cy="55.5" r="4.5" stroke="#64748b" strokeWidth="1.2" />

        <rect x="65" y="42" width="16" height="27" rx="7.5" fill="#27272a" />
        <rect x="64.5" y="44" width="6.5" height="23" rx="3" fill="#3f3f46" />
        <circle cx="74.5" cy="55.5" r="4.5" stroke="#64748b" strokeWidth="1.2" />
      </svg>
    );
  }

  if (id === "keyboard") {
    return (
      <svg
        width="116"
        height="68"
        viewBox="0 0 116 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Die-cut white sticker silhouette */}
        <rect
          x="8"
          y="13"
          width="100"
          height="44"
          rx="7"
          fill="#fcfaf4"
          stroke="#fcfaf4"
          strokeWidth="9"
          strokeLinejoin="round"
        />

        {/* Retro warm aluminum-cream chassis */}
        <rect
          x="8"
          y="13"
          width="100"
          height="44"
          rx="6"
          fill="#e7e0d2"
          stroke="#a89f91"
          strokeWidth="1.5"
        />
        <rect x="12" y="17" width="92" height="36" rx="3" fill="#3f3f46" />

        {/* Sculpted keycap rows */}
        {/* Row 1 */}
        <rect x="14" y="19" width="7.5" height="6.5" rx="1.2" fill="#c2410c" />
        {[23.5, 33, 42.5, 52, 61.5, 71, 80.5, 90].map((kx) => (
          <rect key={kx} x={kx} y="19" width="7.5" height="6.5" rx="1.2" fill="#faf7f0" />
        ))}
        <circle cx="100" cy="22.2" r="2.6" fill="#d97706" />

        {/* Row 2 */}
        <rect x="14" y="27.5" width="11" height="6.5" rx="1.2" fill="#cbd5e1" />
        {[27, 36.5, 46, 55.5, 65, 74.5, 84].map((kx) => (
          <rect key={kx} x={kx} y="27.5" width="7.5" height="6.5" rx="1.2" fill="#faf7f0" />
        ))}
        <rect x="93.5" y="27.5" width="9" height="6.5" rx="1.2" fill="#cbd5e1" />

        {/* Row 3 */}
        <rect x="14" y="36" width="13" height="6.5" rx="1.2" fill="#cbd5e1" />
        {[29, 38.5, 48, 57.5, 67, 76.5].map((kx) => (
          <rect key={kx} x={kx} y="36" width="7.5" height="6.5" rx="1.2" fill="#faf7f0" />
        ))}
        <rect x="86" y="36" width="16.5" height="6.5" rx="1.2" fill="#c2410c" />

        {/* Row 4 (Spacebar) */}
        <rect x="14" y="44.5" width="9" height="6.5" rx="1.2" fill="#cbd5e1" />
        <rect x="25" y="44.5" width="9" height="6.5" rx="1.2" fill="#cbd5e1" />
        <rect x="36" y="44.5" width="38" height="6.5" rx="1.2" fill="#faf7f0" />
        <rect x="76" y="44.5" width="8" height="6.5" rx="1.2" fill="#cbd5e1" />
        <rect x="86" y="44.5" width="8" height="6.5" rx="1.2" fill="#cbd5e1" />
        <rect x="96" y="44.5" width="6.5" height="6.5" rx="1.2" fill="#0f766e" />
      </svg>
    );
  }

  if (id === "coffee") {
    return (
      <svg
        width="84"
        height="82"
        viewBox="0 0 84 82"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Die-cut white sticker silhouette */}
        <g
          stroke="#fcfaf4"
          strokeWidth="9"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="#fcfaf4"
        >
          <circle cx="38" cy="45" r="24" />
          <path d="M58 38 H69 C73 38, 75 41, 75 45 C75 49, 73 52, 69 52 H58" />
        </g>

        {/* Rising steam wisps */}
        <path
          d="M31 16 Q28 11 32 6 M41 14 Q45 9 41 4"
          stroke="#94a3b8"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Ceramic mug handle */}
        <path
          d="M57 38 H68.5 C72 38, 74 40.5, 74 45 C74 49.5, 72 52, 68.5 52 H57"
          stroke="#e2d7c5"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Top-down speckled stoneware mug rim */}
        <circle cx="38" cy="45" r="23.5" fill="#ede4d3" stroke="#cbbca4" strokeWidth="1.5" />
        <circle cx="38" cy="45" r="19" fill="#451a03" />
        <circle cx="38" cy="45" r="16.5" fill="#78350f" />
        {/* Warm crema highlight arc */}
        <path
          d="M27 38 A 13 13 0 0 1 46 33"
          stroke="#d97706"
          strokeOpacity="0.6"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M30 52 A 12 12 0 0 0 47 54"
          stroke="#fef3c7"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Ceramic speckles */}
        <circle cx="20" cy="36" r="1" fill="#a89984" />
        <circle cx="53" cy="57" r="1.1" fill="#a89984" />
        <circle cx="25" cy="61" r="0.9" fill="#a89984" />
      </svg>
    );
  }

  // notebook + brass pen
  return (
    <svg
      width="98"
      height="82"
      viewBox="0 0 98 82"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Die-cut white sticker silhouette */}
      <g
        stroke="#fcfaf4"
        strokeWidth="9"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="#fcfaf4"
      >
        <rect x="14" y="13" width="46" height="58" rx="4" />
        <path d="M72 15 L80 15 L80 62 L76 70 L72 62 Z" />
      </g>

      {/* Cream pages peeking out right edge */}
      <rect x="16" y="15" width="46" height="54" rx="3" fill="#f5eedc" stroke="#cbd5e1" strokeWidth="1" />
      {/* Forest green pocket journal cover */}
      <rect x="14" y="13" width="44" height="58" rx="3.5" fill="#166534" />
      {/* Spine crease */}
      <line x1="20" y1="13" x2="20" y2="71" stroke="#0f4724" strokeWidth="2" />
      {/* Elastic closure strap */}
      <rect x="48" y="13" width="4" height="58" fill="#0f291a" />
      {/* Minimalist cream journal label */}
      <rect x="25" y="25" width="18" height="12" rx="1.5" fill="#faf7ee" />
      <line x1="28" y1="29.5" x2="40" y2="29.5" stroke="#64748b" strokeWidth="1.2" />
      <line x1="28" y1="33" x2="36" y2="33" stroke="#94a3b8" strokeWidth="1.1" />

      {/* Solid brass rollerball pen */}
      <rect x="72" y="15" width="7.5" height="47" rx="2" fill="#d4af64" stroke="#8c6829" strokeWidth="1" />
      <rect x="73.5" y="17" width="2" height="42" fill="#fef3c7" fillOpacity="0.55" />
      <rect x="70.2" y="21" width="2.2" height="14" rx="1" fill="#b48a3e" />
      <path d="M72 62 L75.75 70 L79.5 62 Z" fill="#b48a3e" />
      <circle cx="75.75" cy="70" r="1" fill="#1e293b" />
    </svg>
  );
}

const NOTE_PAPERS: Record<
  DeskGearId,
  { bg: string; tape: "green" | "blue" | "pink" | "yellow" | "white" }
> = {
  fujifilm: { bg: "#eef6ee", tape: "green" },
  headphones: { bg: "#eaf3fc", tape: "blue" },
  keyboard: { bg: "#fff3e4", tape: "pink" },
  coffee: { bg: "#fbf3dc", tape: "yellow" },
  notebook: { bg: "#fdfbf2", tape: "white" },
};

const NOTE_BASE_ROTATION = 1.8;

export function DeskFlatLay() {
  const [selectedId, setSelectedId] = useState<DeskGearId>("fujifilm");
  const [isDraggingNote, setIsDraggingNote] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const prevResetRef = useRef(desk?.resetVersion ?? 0);

  useEffect(() => {
    const version = desk?.resetVersion ?? 0;
    if (version !== prevResetRef.current) {
      prevResetRef.current = version;
      animate(x, 0, SPRING_RESET);
      animate(y, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, x, y]);

  const selectedIndex = Math.max(
    0,
    deskGearItems.findIndex((item) => item.id === selectedId)
  );
  const selectedItem = deskGearItems[selectedIndex] ?? deskGearItems[0];
  const paper = NOTE_PAPERS[selectedItem.id];

  const topRow = deskGearItems.slice(0, 3);
  const bottomRow = deskGearItems.slice(3);

  const renderGearButton = (item: DeskGearItem) => {
    const isSelected = item.id === selectedId;
    return (
      <motion.button
        key={item.id}
        type="button"
        onClick={() => setSelectedId(item.id)}
        aria-pressed={isSelected}
        aria-label={`Inspect ${item.name}`}
        initial={false}
        animate={{
          rotate: isSelected ? item.rotation * 0.25 : item.rotation,
          scale: isSelected ? 1.09 : 1,
          y: isSelected ? -4 : 0,
        }}
        whileHover={
          canDrag && !shouldReduceMotion
            ? {
                scale: 1.09,
                y: -4,
                rotate: isSelected ? item.rotation * 0.25 : item.rotation * 0.4,
              }
            : undefined
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
        transition={SPRING_PAPER}
        className="group relative flex flex-col items-center px-2 pt-1 pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl"
      >
        <div
          className="desk-gear-sticker relative z-10 transition-transform duration-200"
          style={{
            filter: isSelected
              ? "drop-shadow(0 4px 5px rgba(0,0,0,0.14)) drop-shadow(0 12px 20px rgba(0,0,0,0.16))"
              : "drop-shadow(0 2px 3px rgba(0,0,0,0.1)) drop-shadow(0 6px 12px rgba(0,0,0,0.12))",
          }}
        >
          {renderGearSvg(item.id)}
        </div>

        <span
          className={`relative z-10 mt-1.5 inline-flex flex-col items-center font-['Kalam'] text-sm sm:text-base leading-none transition-colors ${
            isSelected
              ? "desk-ink font-bold text-gray-900"
              : "desk-soft text-gray-500 group-hover:text-gray-700"
          }`}
        >
          <span>{item.shortLabel}</span>
          {isSelected && (
            <motion.svg
              layoutId="desk-gear-underline"
              viewBox="0 0 64 9"
              fill="none"
              aria-hidden="true"
              className="mt-0.5 h-2 w-12 overflow-visible"
              transition={SPRING_INDICATOR}
            >
              <path
                d="M 2 5.5 C 18 2.2, 46 7.4, 62 3.8"
                stroke="#fde047"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </motion.svg>
          )}
        </span>
      </motion.button>
    );
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Flat-Lay Objects Stage: balanced 3 + 2 loose sticker cluster */}
      <div className="flex flex-col items-center gap-2 sm:gap-3 px-1 py-1 w-full">
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-7">
          {topRow.map(renderGearButton)}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-7">
          {bottomRow.map(renderGearButton)}
        </div>
      </div>

      {/* Tilted, Draggable Hand-Cut Stationery Note */}
      <motion.div
        style={{ x, y }}
        drag={canDrag}
        dragMomentum={false}
        dragElastic={0}
        onDragStart={() => {
          setIsDraggingNote(true);
          desk?.reportMoved();
        }}
        onDragEnd={() => setIsDraggingNote(false)}
        initial={false}
        animate={{
          rotate: isDraggingNote ? 0 : NOTE_BASE_ROTATION,
          scale: isDraggingNote ? 1.02 : 1,
        }}
        whileHover={
          canDrag && !shouldReduceMotion
            ? {
                rotate: 0.6,
                scale: 1.01,
              }
            : undefined
        }
        transition={SPRING_PAPER}
        className={`relative w-full max-w-[440px] select-none ${
          canDrag ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        <Tape
          color={paper.tape}
          rotation={-2}
          isDragging={isDraggingNote}
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 z-20 pointer-events-none"
        />

        <div
          className="desk-index-card relative overflow-hidden rounded-[255px_15px_225px_15px/15px_225px_15px_255px] border border-stone-900/[0.08] shadow-[2px_8px_20px_rgba(0,0,0,0.09)] px-6 sm:px-7 pt-6 pb-6 transition-colors duration-300"
          style={{ backgroundColor: paper.bg }}
        >
          {/* Faint horizontal notebook ruling */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 top-10 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(transparent 30px, rgba(148, 163, 184, 0.38) 31px)",
              backgroundSize: "100% 31px",
            }}
          />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedItem.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 6, filter: "blur(2px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, filter: "blur(2px)" }
              }
              transition={SWAP_ENTER_TRANSITION}
              className="relative z-10"
            >
              {/* Margin tag + hand-numbered index */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="font-['Caveat'] text-lg font-bold tracking-wide"
                  style={{ color: selectedItem.accentColor }}
                >
                  #{selectedItem.category.toLowerCase()}
                </span>
                <span className="font-['Caveat'] text-base text-stone-400 tabular-nums">
                  {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                  {String(deskGearItems.length).padStart(2, "0")}
                </span>
              </div>

              {/* Title & Tagline */}
              <h3 className="font-['Kalam'] font-bold text-2xl sm:text-[1.65rem] text-stone-900 leading-tight">
                {selectedItem.name}
              </h3>
              <p className="font-['Caveat'] text-lg sm:text-xl text-stone-600 mt-0.5 leading-snug">
                {selectedItem.tagline}
              </p>

              {/* Handwritten inline specs separated by dashed stationery divider */}
              <div className="mt-3 pt-2.5 border-t border-dashed border-stone-400/45 font-['Caveat'] text-[1.05rem] sm:text-lg text-stone-600 leading-snug">
                {selectedItem.specs.map((spec, idx) => (
                  <React.Fragment key={spec}>
                    {idx > 0 && (
                      <span className="mx-2 text-stone-400">·</span>
                    )}
                    <span>✦ {spec}</span>
                  </React.Fragment>
                ))}
              </div>

              {/* Personal handwritten note */}
              <p className="mt-3 font-['Caveat'] text-xl sm:text-[1.32rem] leading-[1.55] text-stone-700">
                <InlineCjkText
                  text={selectedItem.note}
                  className="font-story-cn text-[0.92em]"
                />
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
