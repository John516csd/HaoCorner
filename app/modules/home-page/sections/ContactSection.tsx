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
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Heart,
  Mail,
} from "lucide-react";
import { Tape } from "../../../components/figma-ui/Tape";
import {
  useOptionalDeskReset,
  useOptionalDeskTheme,
} from "../../../components/scrapbook/DeskContext";
import {
  playCardFlip,
  playStampThud,
} from "../../../components/scrapbook/desk-sound";
import { useCanDrag } from "../../../hooks/use-can-drag";
import {
  SPRING_PAPER,
  SPRING_RESET,
  SWAP_ENTER_TRANSITION,
} from "../../../lib/motion";

interface ContactSectionProps {
  isMobile: boolean;
}

const EMAIL_ADDRESS = "yanchenhao57@gmail.com";

const POSTAGE_STAMPS = [
  {
    id: "gongga",
    label: "MOUNT GONGGA",
    value: "4200M",
    bg: "#eaf2eb",
    border: "#2d5a42",
  },
  {
    id: "jeju",
    label: "JEJU OLLE",
    value: "33°N",
    bg: "#e5f0f9",
    border: "#23527c",
  },
  {
    id: "shenzhen",
    label: "SHENZHEN",
    value: "518K",
    bg: "#faf0e1",
    border: "#8c4a24",
  },
] as const;

function renderStampArtwork(id: (typeof POSTAGE_STAMPS)[number]["id"]) {
  if (id === "gongga") {
    return (
      <svg
        width="44"
        height="34"
        viewBox="0 0 44 34"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 30 L17 9 L28 24 L35 14 L42 30 Z" fill="#89a894" />
        <path d="M13 15.5 L17 9 L21.5 15.5 L18.5 14 L16 16 Z" fill="#fdfaf3" />
        <path d="M32.5 17.5 L35 14 L38 18 Z" fill="#fdfaf3" />
        <circle cx="33" cy="8" r="3" fill="#e59b4c" />
      </svg>
    );
  }
  if (id === "jeju") {
    return (
      <svg
        width="44"
        height="34"
        viewBox="0 0 44 34"
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="19" width="40" height="13" fill="#6ca0c4" opacity="0.65" />
        <path
          d="M4 23 Q 11 20 18 23 T 32 23 T 42 23"
          stroke="#fdfaf3"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="13" cy="11" r="4" fill="#ef8a75" />
        <path
          d="M27 11 C29 9, 32 10, 34 12 C36 10, 39 9, 41 11"
          stroke="#23527c"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      width="44"
      height="34"
      viewBox="0 0 44 34"
      fill="none"
      aria-hidden="true"
    >
      <path d="M15 20 L19 10 L29 10 L33 20 Z" fill="#4b6147" />
      <line
        x1="24"
        y1="20"
        x2="24"
        y2="29"
        stroke="#8c4a24"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="24" cy="29.5" rx="7" ry="2" fill="#8c4a24" />
      <circle cx="24" cy="21" r="3" fill="#ffd984" opacity="0.85" />
    </svg>
  );
}

export function ContactSection({ isMobile }: ContactSectionProps) {
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const soundEnabled = useOptionalDeskTheme()?.soundEnabled ?? true;
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lastResetRef = useRef(desk?.resetVersion ?? 0);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stampIdx, setStampIdx] = useState(0);

  const baseRotation = isMobile ? 0 : -1.2;
  const activeStamp = POSTAGE_STAMPS[stampIdx];

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const version = desk?.resetVersion ?? 0;
    if (version > lastResetRef.current) {
      lastResetRef.current = version;
      void animate(x, 0, SPRING_RESET);
      void animate(y, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, x, y]);

  const handleCopyEmail = async () => {
    if (soundEnabled) {
      playCardFlip();
    }
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
    } catch {
      // Clipboard API fallback when restricted
      const area = document.createElement("textarea");
      area.value = EMAIL_ADDRESS;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }

    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleCycleStamp = () => {
    if (soundEnabled) {
      playStampThud();
    }
    setStampIdx((prev) => (prev + 1) % POSTAGE_STAMPS.length);
  };

  const airmailStripeStyle: React.CSSProperties = {
    backgroundImage:
      "repeating-linear-gradient(-45deg, #d65445 0 10px, transparent 10px 18px, #3b638c 18px 28px, transparent 28px 36px)",
  };

  return (
    <section
      id="contact"
      className="relative w-full max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-24 flex flex-col items-center z-10"
    >
      {/* Draggable Vintage Airmail Postcard */}
      <motion.div
        style={{ x, y }}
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
        initial={false}
        animate={{
          rotate: isDragging ? 0 : baseRotation,
          scale: isDragging ? 1.03 : 1,
        }}
        whileHover={
          canDrag && !shouldReduceMotion
            ? {
                scale: 1.015,
                rotate: baseRotation * 0.4,
                zIndex: 40,
              }
            : undefined
        }
        transition={SPRING_PAPER}
        className={`relative w-full max-w-[740px] select-none ${
          canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y"
        } ${isDragging ? "z-50" : ""}`}
      >
        {/* Corner Washi Tapes */}
        <Tape
          color="pink"
          rotation={-14}
          isDragging={isDragging}
          className="absolute -top-3 left-6 sm:left-10 w-14 sm:w-16 h-6 z-30 pointer-events-none"
        />
        <Tape
          color="blue"
          rotation={12}
          isDragging={isDragging}
          className="absolute -bottom-3 right-6 sm:right-10 w-14 sm:w-16 h-6 z-30 pointer-events-none"
        />

        <div className="desk-postcard relative overflow-hidden rounded-[6px] border border-stone-900/12 bg-[#fcf8ee] shadow-[2px_12px_28px_rgba(0,0,0,0.13)]">
          {/* Subtle top & bottom vintage airmail stripes */}
          <div
            aria-hidden="true"
            className="h-2 w-full opacity-75"
            style={airmailStripeStyle}
          />

          <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] divide-y md:divide-y-0 md:divide-x divide-dashed divide-stone-400/45 px-5 sm:px-8 py-6 sm:py-8 gap-6 md:gap-0">
            {/* Left Column: Handwritten Postcard Note + Copy Email */}
            <div className="md:pr-7 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase">
                  PAR AVION · SHENZHEN, CN
                </p>
                <h2 className="mt-1.5 font-['Kalam'] font-bold text-2xl sm:text-3xl text-stone-900 leading-tight">
                  Drop me a postcard
                </h2>
                <p className="mt-2.5 font-['Caveat'] text-xl sm:text-[1.35rem] leading-snug text-stone-700">
                  Whether it&apos;s a tactile web idea, frontend craft, a
                  Fujifilm roll, or a favorite Eason track — my inbox is always
                  open.
                </p>
              </div>

              {/* One-click Copy Email Slip */}
              <div
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-stone-400/60 bg-stone-900/[0.03] px-3 py-2"
              >
                <span className="font-mono text-[11.5px] sm:text-xs font-semibold text-stone-700 select-text truncate">
                  {EMAIL_ADDRESS}
                </span>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 border border-stone-800/75 bg-[#fffdf7] font-['Kalam'] font-bold text-xs sm:text-sm text-stone-800 hover:bg-amber-100/70 active:scale-[0.97] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shrink-0"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? "copied" : "copy"}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: "blur(2px)" }
                      }
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: "blur(2px)" }
                      }
                      transition={SWAP_ENTER_TRANSITION}
                      className="inline-flex items-center gap-1"
                    >
                      {copied ? (
                        <>
                          <Check size={13} className="text-emerald-700" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          Copy
                        </>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Postage Stamp + Postmark + Ruled Address Lines */}
            <div className="pt-5 md:pt-0 md:pl-7 flex flex-col justify-between">
              {/* Stamp & Cancellation Postmark */}
              <div className="relative flex items-start justify-end mb-4">
                {/* Circular cancellation wave postmark overlapping stamp edge */}
                <svg
                  width="96"
                  height="58"
                  viewBox="0 0 96 58"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none mr-[-18px] mt-2 text-stone-500/55 rotate-[-6deg]"
                >
                  <circle
                    cx="29"
                    cy="29"
                    r="23"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <circle
                    cx="29"
                    cy="29"
                    r="16"
                    stroke="currentColor"
                    strokeWidth="0.9"
                  />
                  <text
                    x="29"
                    y="27"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="5.4"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    SHENZHEN
                  </text>
                  <text
                    x="29"
                    y="35"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="5"
                    fontFamily="monospace"
                  >
                    518000
                  </text>
                  <path
                    d="M52 20 Q 64 16, 76 20 T 94 20 M52 29 Q 64 25, 76 29 T 94 29 M52 38 Q 64 34, 76 38 T 94 38"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Perforated Clickable Stamp */}
                <button
                  type="button"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  onClick={handleCycleStamp}
                  title="Click to switch keepsake postage stamp"
                  aria-label={`Postage stamp: ${activeStamp.label} — click to switch`}
                  className="relative z-10 p-[5px] bg-[#fdfaf3] border border-dashed border-stone-400/80 shadow-[1px_3px_8px_rgba(0,0,0,0.12)] rotate-[3deg] active:scale-[0.95] hover:rotate-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <div
                    className="w-[62px] h-[72px] border p-1.5 flex flex-col items-center justify-between"
                    style={{
                      backgroundColor: activeStamp.bg,
                      borderColor: `${activeStamp.border}55`,
                    }}
                  >
                    <div className="w-full flex items-center justify-between font-mono text-[6.5px] font-bold tracking-wider text-stone-600">
                      <span>AIR</span>
                      <span style={{ color: activeStamp.border }}>
                        {activeStamp.value}
                      </span>
                    </div>
                    {renderStampArtwork(activeStamp.id)}
                    <span
                      className="font-mono text-[6.5px] font-extrabold tracking-widest leading-none"
                      style={{ color: activeStamp.border }}
                    >
                      {activeStamp.label}
                    </span>
                  </div>
                </button>
              </div>

              {/* 3 Classic Postcard Address Lines */}
              <div className="space-y-3 font-['Kalam'] text-base sm:text-lg text-stone-800">
                <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-dashed border-stone-400/50">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-stone-400 uppercase shrink-0">
                    TO
                  </span>
                  <span className="font-['Caveat'] text-lg sm:text-xl text-stone-700 truncate">
                    Chenhao · Shenzhen, China
                  </span>
                </div>

                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  className="group/addr flex items-center justify-between gap-2 pb-1.5 border-b border-dashed border-stone-400/50 hover:text-amber-900 active:scale-[0.98] transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                >
                  <span className="inline-flex items-center gap-2 underline-offset-4 group-hover/addr:underline group-hover/addr:decoration-wavy group-hover/addr:decoration-amber-500/80">
                    <Mail size={16} className="text-[#c94f3d] shrink-0" />
                    Send an email
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="text-stone-400 group-hover/addr:text-stone-800 transition-colors duration-150 shrink-0"
                  />
                </a>

                <a
                  href="https://github.com/John516csd"
                  target="_blank"
                  rel="noreferrer"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  className="group/addr flex items-center justify-between gap-2 pb-1.5 border-b border-dashed border-stone-400/50 hover:text-amber-900 active:scale-[0.98] transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                >
                  <span className="inline-flex items-center gap-2 underline-offset-4 group-hover/addr:underline group-hover/addr:decoration-wavy group-hover/addr:decoration-amber-500/80 truncate">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="w-4 h-4 text-stone-700 shrink-0"
                    >
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                    github.com/John516csd
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="text-stone-400 group-hover/addr:text-stone-800 transition-colors duration-150 shrink-0"
                  />
                </a>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="h-2 w-full opacity-75"
            style={airmailStripeStyle}
          />
        </div>
      </motion.div>

      {/* Digital Journal Colophon Footer */}
      <div className="mt-12 sm:mt-16 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-['Caveat'] text-xl sm:text-2xl text-gray-400">
        <span className="desk-soft inline-flex items-center gap-1.5 transition-colors duration-300">
          Made with <Heart size={18} className="text-red-400 fill-red-400" />{" "}
          in my digital journal
        </span>
        <span aria-hidden="true" className="desk-soft opacity-60">
          ·
        </span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="desk-link inline-flex items-center gap-1 font-['Kalam'] text-base sm:text-lg text-gray-500 hover:text-gray-800 active:scale-[0.97] transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          Back to top
          <ArrowUp size={15} />
        </button>
      </div>
    </section>
  );
}
