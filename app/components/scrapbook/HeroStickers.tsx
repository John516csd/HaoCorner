"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { notchKit } from "../../data/projects";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useCanDrag } from "../../hooks/use-can-drag";
import { EASE_OUT, SPRING_RESET, initialWhenVisible } from "../../lib/motion";
import { useOptionalDeskReset } from "./DeskContext";

interface TactileStickerBaseProps {
  children: React.ReactNode;
  rotation: number;
  delay: number;
  className?: string;
}

function TactileStickerBase({
  children,
  rotation,
  delay,
  className = "",
}: TactileStickerBaseProps) {
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lastResetRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const resetVersion = desk?.resetVersion ?? 0;
    if (resetVersion > lastResetRef.current) {
      lastResetRef.current = resetVersion;
      void animate(x, 0, SPRING_RESET);
      void animate(y, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, x, y]);

  return (
    <motion.div
      style={{ x, y }}
      initial={{ rotate: rotation }}
      animate={{ rotate: rotation }}
      whileHover={
        canDrag
          ? {
              scale: 1.06,
              rotate: rotation > 0 ? rotation + 2 : rotation - 2,
              zIndex: 40,
            }
          : undefined
      }
      whileDrag={{
        scale: 1.1,
        rotate: rotation * 0.4,
        zIndex: 55,
      }}
      transition={{ type: "spring", stiffness: 500, damping: 32 }}
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={(_event, info) => {
        setIsDragging(false);
        if (Math.hypot(info.offset.x, info.offset.y) > 4) {
          desk?.reportMoved();
        }
      }}
      className={`relative select-none ${
        canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y"
      } ${isDragging ? "z-50" : ""} ${className}`}
    >
      <motion.div
        initial={initialWhenVisible({ opacity: 1, scale: 0.94 })}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.24, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function HeroLocationTag() {
  return (
    <motion.div
      initial={initialWhenVisible({ opacity: 0.85, y: 6 })}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04, duration: 0.24, ease: EASE_OUT }}
      className="desk-eyebrow-rule desk-muted inline-flex items-center gap-1.5 pb-0.5 border-b border-dashed border-gray-300/90 font-['Caveat'] text-xl sm:text-2xl text-gray-500 tracking-wide transition-colors duration-300"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="opacity-75 shrink-0"
      >
        <path d="M12 21s-6.5-5.3-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.7 12 21 12 21Z" />
        <circle cx="12" cy="10.5" r="2.3" />
      </svg>
      <span className="whitespace-nowrap">Shenzhen · Frontend Engineer</span>
    </motion.div>
  );
}

export function HeroStickers() {
  return (
    <div className="hero-stickers flex flex-wrap items-center justify-center lg:justify-start gap-4 mt-1">
      {/* 1. Compact Glossy Holographic Die-Cut Vinyl Badge */}
      <TactileStickerBase rotation={-4} delay={0.18}>
        <div className="desk-sticker group/holo relative p-[3px] rounded-[14px] bg-white shadow-[0_2px_2px_rgba(0,0,0,0.1),0_8px_18px_rgba(31,41,55,0.14)]">
          <div
            className="relative overflow-hidden rounded-[11px] px-3 py-1.5 flex items-center gap-2 border border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
            style={{
              background:
                "linear-gradient(125deg, #dff3ff 0%, #ebe6ff 34%, #fde2f1 66%, #fef5c5 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="sticker-holo-sheen pointer-events-none absolute inset-0"
            />
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none relative z-10 text-indigo-700 shrink-0"
            >
              <path
                d="M12 2.5L20.5 7.2V16.8L12 21.5L3.5 16.8V7.2L12 2.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M12 12L20.5 7.2M12 12L3.5 7.2M12 12V21.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <span className="pointer-events-none relative z-10 font-['Kalam'] font-bold text-base text-slate-800 leading-none whitespace-nowrap">
              Web &amp; 3D
            </span>
          </div>

          {/* Subtle curled bottom-right peel corner */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 rounded-tl-[5px] bg-gradient-to-tl from-slate-300/80 via-white to-white shadow-[-1px_-1px_2px_rgba(0,0,0,0.12)]"
          />
        </div>
      </TactileStickerBase>

      {/* 2. Compact Retro Embossed Dymo Plastic Label Tape */}
      <TactileStickerBase rotation={3.5} delay={0.23}>
        <div
          className="desk-sticker-dymo relative"
          style={{
            filter:
              "drop-shadow(0 2px 2px rgba(0,0,0,0.22)) drop-shadow(0 6px 12px rgba(0,0,0,0.16))",
          }}
        >
          <div
            className="relative px-3.5 py-2 bg-[#232327] text-white overflow-hidden border-y border-white/15"
            style={{
              clipPath:
                "polygon(2% 0%, 98% 0%, 100% 18%, 97.5% 36%, 100% 52%, 97.5% 68%, 100% 84%, 98% 100%, 2% 100%, 0% 84%, 2.5% 68%, 0% 52%, 2.5% 36%, 0% 18%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-white/18 to-transparent"
            />
            <div className="pointer-events-none relative z-10 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.85)] shrink-0"
              />
              <span
                className="font-mono text-xs font-extrabold tracking-[0.16em] uppercase whitespace-nowrap text-[#f5f3ee]"
                style={{
                  textShadow:
                    "0 1.4px 0 rgba(0,0,0,0.95), 0 -0.6px 0 rgba(255,255,255,0.4)",
                }}
              >
                AI-NATIVE
              </span>
            </div>
          </div>
        </div>
      </TactileStickerBase>

      {/* 3. True Irregular-Silhouette Die-Cut Fujifilm 35mm Film Canister Sticker */}
      <TactileStickerBase rotation={-5} delay={0.28}>
        <div
          className="relative"
          title="Fujifilm 400 · 35mm"
          style={{
            filter:
              "drop-shadow(0 2px 2px rgba(0,0,0,0.14)) drop-shadow(0 7px 14px rgba(31,41,55,0.16))",
          }}
        >
          <svg
            width="116"
            height="68"
            viewBox="0 0 116 68"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Fujifilm 35mm film canister sticker"
            className="pointer-events-none"
          >
            {/* Outer irregular die-cut white vinyl contour */}
            <g
              stroke="#fcfaf4"
              strokeWidth="10"
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="#fcfaf4"
            >
              <path d="M52 17 H106 V36 H78 L68 48 H52 Z" />
              <rect x="24" y="6" width="16" height="6" rx="2" />
              <rect x="13" y="12" width="38" height="48" rx="4" />
            </g>

            {/* Protruding amber-brown film leader with sprocket holes */}
            <path
              d="M50 17 H105.5 V35.5 H78 L67.5 47.5 H50 Z"
              fill="#5d3b24"
              stroke="#3b2314"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M52 18.5 H103"
              stroke="#8b5d3b"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            {[56, 66, 76, 86, 96].map((x) => (
              <rect
                key={x}
                x={x}
                y="20.2"
                width="4.5"
                height="3.2"
                rx="0.7"
                fill="#fcfaf4"
              />
            ))}
            {[56, 66].map((x) => (
              <rect
                key={x}
                x={x}
                y="41.2"
                width="4.5"
                height="3.2"
                rx="0.7"
                fill="#fcfaf4"
              />
            ))}
            <text
              x="76"
              y="32"
              textAnchor="middle"
              fill="#e7c39c"
              fontSize="6.4"
              fontWeight="700"
              fontFamily="monospace"
              letterSpacing="0.8"
            >
              35MM · 36
            </text>

            {/* Top spool spindle & dark metal end caps */}
            <rect
              x="24"
              y="6.2"
              width="16"
              height="5.8"
              rx="1.8"
              fill="#27272a"
            />
            <rect
              x="12.5"
              y="11.5"
              width="39"
              height="6.2"
              rx="2.2"
              fill="#1f2024"
            />
            <rect
              x="12.5"
              y="54.2"
              width="39"
              height="5.8"
              rx="2"
              fill="#1f2024"
            />

            {/* Canister label wrap: iconic Fuji emerald, cream & vermilion */}
            <rect x="14" y="17.5" width="36" height="36.8" fill="#0d7a52" />
            <rect x="14" y="31" width="36" height="19" fill="#f7f1de" />
            <rect x="14" y="29" width="36" height="2.4" fill="#d43f2d" />
            <rect x="14" y="50" width="36" height="4.2" fill="#0d7a52" />

            {/* Specular vertical cylinder sheen */}
            <rect
              x="17"
              y="17.5"
              width="5"
              height="36.8"
              fill="#ffffff"
              fillOpacity="0.16"
            />

            <text
              x="32"
              y="26"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="6.8"
              fontWeight="900"
              fontFamily="monospace"
              letterSpacing="1.1"
            >
              FUJI
            </text>
            <text
              x="32"
              y="40.5"
              textAnchor="middle"
              fill="#1c1917"
              fontSize="8.8"
              fontWeight="900"
              fontFamily="Georgia, serif"
            >
              400
            </text>
            <text
              x="32"
              y="47.5"
              textAnchor="middle"
              fill="#57534e"
              fontSize="5.2"
              fontWeight="700"
              fontFamily="monospace"
              letterSpacing="0.5"
            >
              SOLO TRIPS
            </text>
          </svg>
        </div>
      </TactileStickerBase>

      <HeroProjectLinks />
    </div>
  );
}

function HeroProjectLinks() {
  const canDrag = useCanDrag();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="hero-project-links flex flex-wrap justify-center lg:justify-start items-center basis-full gap-6">
      <motion.div
        initial={{ rotate: 3.5 }}
        animate={{ rotate: 3.5 }}
        whileHover={
          canDrag && !shouldReduceMotion ? { scale: 1.06, rotate: 1.5 } : undefined
        }
        transition={{ type: "spring", stiffness: 450, damping: 28 }}
        className="relative"
      >
        <motion.div
          initial={initialWhenVisible({ opacity: 1, scale: 0.94 })}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.33, duration: 0.24, ease: EASE_OUT }}
        >
          <Link
            href="/music"
            prefetch={false}
            aria-label="Open 3D Vinyl Room with 365 records"
            className="group/vinyl relative inline-flex items-center pr-6 active:scale-[0.97] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl"
          >
            {/* Peeking 7-inch grooved black vinyl disc */}
            <div
              aria-hidden="true"
              className="sticker-vinyl-disc absolute right-0 top-1/2 -translate-y-1/2 w-[54px] h-[54px] rounded-full bg-[#141416] border-2 border-[#2a2a2e] shadow-[0_3px_10px_rgba(0,0,0,0.3)] flex items-center justify-center transition-transform duration-300 group-hover/vinyl:translate-x-2"
              style={{
                background:
                  "radial-gradient(circle, #2a2a2d 0%, #141416 42%, #0a0a0c 100%)",
              }}
            >
              <div className="sticker-vinyl-spin w-full h-full rounded-full relative flex items-center justify-center">
                <div className="absolute inset-1.5 rounded-full border border-white/10" />
                <div className="absolute inset-3 rounded-full border border-white/10" />
                <div className="w-5 h-5 rounded-full bg-[#d97706] border border-amber-900/40 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#faf9f6]" />
                </div>
              </div>
            </div>

            {/* Glossy record sleeve with real miniature album artwork */}
            <div className="desk-sticker relative z-10 p-[3px] rounded-[13px] bg-white shadow-[0_2px_3px_rgba(0,0,0,0.12),0_7px_16px_rgba(31,41,55,0.16)]">
              <div className="relative overflow-hidden rounded-[10px] bg-[#fbf4e4] border border-amber-900/15 px-2.5 py-1.5 flex items-center gap-2.5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-4 -left-4 w-16 h-24 bg-gradient-to-r from-transparent via-white/55 to-transparent rotate-[28deg]"
                />
                <img
                  src="/eason/covers/u87.webp"
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-9 h-9 rounded-[4px] object-cover border border-black/15 shadow-sm shrink-0"
                />
                <div className="relative z-10 flex flex-col leading-tight pr-0.5">
                  <span className="font-['Kalam'] font-bold text-base text-stone-900 whitespace-nowrap">
                    365 Records ↗
                  </span>
                  <span className="font-mono text-[9.5px] font-bold tracking-[0.11em] uppercase text-amber-800/85">
                    Vinyl Room
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      </motion.div>

      <a
        href={notchKit.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit NotchKit, my Mac app (opens in a new tab)"
        className="desk-sticker hero-mac-sticker bg-white p-[3px] rounded-[13px] shadow-[0_2px_3px_rgba(0,0,0,0.12),0_7px_16px_rgba(31,41,55,0.16)] focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <span className="relative flex items-center text-left gap-2 px-2 py-1.5 border border-sky-900/15 rounded-[10px] bg-sky-100">
          <span aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 rounded-b-md bg-gray-800" />
          <img src={notchKit.sticker} alt="" width="40" height="40" />
          <span className="flex flex-col leading-tight pr-1 pt-0.5 sm:min-w-[105px]">
            <span className="font-handnote-title font-bold text-base sm:text-[17px] text-slate-900 whitespace-nowrap">
              {notchKit.title} ↗
            </span>
            <span className="font-mono text-[9.5px] font-bold tracking-[0.11em] uppercase text-sky-800">
              My Mac App
            </span>
          </span>
        </span>
      </a>
    </div>
  );
}
