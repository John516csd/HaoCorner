"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  animate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { Printer } from "lucide-react";
import { Tape } from "../figma-ui/Tape";
import { nowReceiptData } from "../../data/desk";
import { useCanDrag } from "../../hooks/use-can-drag";
import { EASE_OUT, SPRING_RESET, initialWhenVisible } from "../../lib/motion";
import { InlineCjkText } from "../../modules/home-page/InlineCjkText";
import { useOptionalDeskReset, useOptionalDeskTheme } from "./DeskContext";
import { playReceiptPrint } from "./desk-sound";

const RECEIPT_ROTATION = -1.5;

const BARCODE_WIDTHS = [
  2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2,
  1, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 1, 2, 3, 1, 2, 1, 2,
];

function buildSawtoothPath(top: boolean): string {
  const teeth = 20;
  const totalWidth = 320;
  const step = totalWidth / teeth;
  if (top) {
    const pts = ["M 0 10"];
    for (let i = 0; i < teeth; i++) {
      const mid = (i + 0.5) * step;
      const end = (i + 1) * step;
      pts.push(`L ${mid} 0 L ${end} 10`);
    }
    pts.push("Z");
    return pts.join(" ");
  }
  const pts = ["M 0 0"];
  for (let i = 0; i < teeth; i++) {
    const mid = (i + 0.5) * step;
    const end = (i + 1) * step;
    pts.push(`L ${mid} 10 L ${end} 0`);
  }
  pts.push("Z");
  return pts.join(" ");
}

const TOP_SAWTOOTH = buildSawtoothPath(true);
const BOTTOM_SAWTOOTH = buildSawtoothPath(false);

export function NowReceipt() {
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const soundEnabled = useOptionalDeskTheme()?.soundEnabled ?? true;
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lastResetRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [shenzhenTime, setShenzhenTime] = useState("SHENZHEN · CST");
  const [fortuneIndex, setFortuneIndex] = useState(0);
  const [receiptNo, setReceiptNo] = useState(42);

  useEffect(() => {
    const resetVersion = desk?.resetVersion ?? 0;
    if (resetVersion > lastResetRef.current) {
      lastResetRef.current = resetVersion;
      void animate(x, 0, SPRING_RESET);
      void animate(y, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, x, y]);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Shanghai",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now);
        setShenzhenTime(`${formatted.toUpperCase()} CST`);
      } catch {
        setShenzhenTime("SHENZHEN · CST");
      }
    };

    updateClock();
    const timer = setInterval(updateClock, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleReprint = () => {
    if (soundEnabled) {
      playReceiptPrint();
    }
    setFortuneIndex((prev) => (prev + 1) % nowReceiptData.fortunes.length);
    setReceiptNo((prev) => prev + 1);
  };

  const currentFortune = nowReceiptData.fortunes[fortuneIndex];

  return (
    <motion.div
      style={{ x, y }}
      initial={initialWhenVisible({ opacity: 1, rotate: RECEIPT_ROTATION - 2 })}
      whileInView={{
        opacity: 1,
        rotate: RECEIPT_ROTATION,
        transition: { delay: 0.15, type: "spring", stiffness: 220, damping: 20 },
      }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 450, damping: 30 }}
      whileHover={
        canDrag
          ? { scale: 1.02, rotate: RECEIPT_ROTATION + 1, zIndex: 40 }
          : undefined
      }
      whileDrag={{ scale: 1.04, zIndex: 55 }}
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
      className={`relative w-full max-w-[336px] mx-auto select-none ${
        canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y"
      }`}
    >
      {/* Top masking tape pinning the receipt */}
      <Tape
        color="yellow"
        rotation={2}
        isDragging={isDragging}
        className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-7 z-30 pointer-events-none"
      />

      <div
        className="relative"
        style={{
          filter:
            "drop-shadow(0 3px 4px rgba(0,0,0,0.08)) drop-shadow(0 12px 24px rgba(0,0,0,0.12))",
        }}
      >
        {/* Top serrated thermal paper edge */}
        <svg
          viewBox="0 0 320 10"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block w-full h-[10px]"
        >
          <path d={TOP_SAWTOOTH} fill="var(--receipt-bg, #fcfbf7)" />
        </svg>

        {/* Main thermal paper body */}
        <div
          className="desk-receipt-paper px-5 pt-4 pb-5 font-mono text-stone-800 relative overflow-hidden"
          style={{ backgroundColor: "var(--receipt-bg, #fcfbf7)" }}
        >
          {/* Subtle thermal paper vertical sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/[0.015] via-transparent to-black/[0.025]"
          />

          <div className="relative z-10">
            {/* Store header */}
            <div className="text-center border-b border-dashed border-stone-400/60 pb-3">
              <p className="text-[11px] font-bold tracking-[0.2em] text-stone-900">
                {nowReceiptData.storeName}
              </p>
              <p className="text-[10px] tracking-[0.14em] text-stone-500 mt-1">
                {nowReceiptData.branch}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-[10px] text-stone-500">
                <span>NO. #{String(receiptNo).padStart(4, "0")}</span>
                <span>{shenzhenTime}</span>
              </div>
            </div>

            {/* Line items */}
            <dl className="py-3 space-y-2.5 border-b border-dashed border-stone-400/60 text-[11px]">
              {nowReceiptData.items.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.12em] text-stone-500">
                    <dt>{item.label}</dt>
                    <dd>{item.tag}</dd>
                  </div>
                  <dd className="text-[12px] font-semibold text-stone-800 leading-snug">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Interactive Reprint Fortune Slip */}
            <div className="py-3 border-b border-dashed border-stone-400/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold tracking-[0.14em] text-stone-500">
                  DAILY FORTUNE
                </span>
                <button
                  type="button"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  onClick={handleReprint}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-stone-400/70 bg-stone-900/[0.04] hover:bg-stone-900/[0.1] active:scale-[0.97] text-[10px] font-bold tracking-wider text-stone-700 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  aria-label="Reprint a new note on the receipt"
                >
                  <Printer size={11} />
                  REPRINT
                </button>
              </div>

              <div className="overflow-hidden min-h-[54px] flex items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={fortuneIndex}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 8, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="w-full bg-stone-900/[0.03] border border-stone-300/60 rounded-sm px-2.5 py-2"
                  >
                    <p className="font-['Caveat'] text-[1.08rem] leading-snug text-stone-800">
                      “
                      <InlineCjkText
                        text={currentFortune.quote}
                        className="font-story-cn text-[0.92em]"
                      />
                      ”
                    </p>
                    <p className="mt-1 text-right text-[10px] text-stone-500">
                      —{" "}
                      <InlineCjkText
                        text={currentFortune.source}
                        className="font-story-cn"
                      />
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Barcode & Footer */}
            <div className="pt-3.5 flex flex-col items-center">
              <svg
                width="206"
                height="30"
                viewBox="0 0 206 30"
                fill="none"
                aria-hidden="true"
                className="text-stone-800 opacity-85"
              >
                {(() => {
                  let cursorX = 4;
                  return BARCODE_WIDTHS.map((w, idx) => {
                    const xPos = cursorX;
                    const isBar = idx % 2 === 0;
                    cursorX += w * 2.35;
                    if (!isBar) return null;
                    return (
                      <rect
                        key={idx}
                        x={xPos}
                        y="0"
                        width={w * 2.1}
                        height={idx % 7 === 0 ? 30 : 25}
                        fill="currentColor"
                      />
                    );
                  });
                })()}
              </svg>
              <p className="mt-1.5 text-[9.5px] tracking-[0.22em] text-stone-500">
                THANK YOU FOR VISITING ★
              </p>
            </div>
          </div>
        </div>

        {/* Bottom serrated thermal paper edge */}
        <svg
          viewBox="0 0 320 10"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block w-full h-[10px]"
        >
          <path d={BOTTOM_SAWTOOTH} fill="var(--receipt-bg, #fcfbf7)" />
        </svg>
      </div>
    </motion.div>
  );
}
