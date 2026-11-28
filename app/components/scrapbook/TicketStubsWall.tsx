"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { RotateCw } from "lucide-react";
import { Tape } from "../figma-ui/Tape";
import { ticketStubs, type TicketStub } from "../../data/tickets";
import { useCanDrag } from "../../hooks/use-can-drag";
import { EASE_OUT, SPRING_PAPER, SPRING_RESET } from "../../lib/motion";
import { InlineCjkText } from "../../modules/home-page/InlineCjkText";
import { useOptionalDeskReset, useOptionalDeskTheme } from "./DeskContext";
import { playCardFlip } from "./desk-sound";

const TICKET_NOTCH_MASK: React.CSSProperties = {
  WebkitMaskImage:
    "radial-gradient(circle 9px at 0% 50%, transparent 8.5px, #000 9.2px), radial-gradient(circle 9px at 100% 50%, transparent 8.5px, #000 9.2px)",
  WebkitMaskPosition: "left center, right center",
  WebkitMaskSize: "51% 100%, 51% 100%",
  WebkitMaskRepeat: "no-repeat, no-repeat",
  maskImage:
    "radial-gradient(circle 9px at 0% 50%, transparent 8.5px, #000 9.2px), radial-gradient(circle 9px at 100% 50%, transparent 8.5px, #000 9.2px)",
  maskPosition: "left center, right center",
  maskSize: "51% 100%, 51% 100%",
  maskRepeat: "no-repeat, no-repeat",
};

const MINI_BARCODE = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 2];

function TicketCard({
  ticket,
  staggerOffsetClass,
}: {
  ticket: TicketStub;
  staggerOffsetClass?: string;
}) {
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const soundEnabled = useOptionalDeskTheme()?.soundEnabled ?? true;
  const shouldReduceMotion = useReducedMotion();

  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lastResetRef = useRef(desk?.resetVersion ?? 0);
  const wasDraggedRef = useRef(false);
  const dragClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (dragClearTimerRef.current) {
        clearTimeout(dragClearTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const version = desk?.resetVersion ?? 0;
    if (version > lastResetRef.current) {
      lastResetRef.current = version;
      setIsFlipped(false);
      void animate(x, 0, SPRING_RESET);
      void animate(y, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, x, y]);

  const handleFlip = () => {
    if (wasDraggedRef.current) return;
    if (soundEnabled) {
      playCardFlip();
    }
    setIsFlipped((prev) => !prev);
  };

  return (
    <motion.div
      style={{ x, y }}
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => {
        if (dragClearTimerRef.current) {
          clearTimeout(dragClearTimerRef.current);
          dragClearTimerRef.current = null;
        }
        wasDraggedRef.current = false;
        setIsDragging(true);
      }}
      onDrag={(_event, info) => {
        if (Math.hypot(info.offset.x, info.offset.y) > 5) {
          wasDraggedRef.current = true;
        }
      }}
      onDragEnd={(_event, info) => {
        setIsDragging(false);
        if (Math.hypot(info.offset.x, info.offset.y) > 5) {
          wasDraggedRef.current = true;
          desk?.reportMoved();
          dragClearTimerRef.current = setTimeout(() => {
            wasDraggedRef.current = false;
            dragClearTimerRef.current = null;
          }, 60);
        }
      }}
      initial={false}
      animate={{
        rotate: isDragging ? 0 : ticket.rotation,
        scale: isDragging ? 1.04 : 1,
      }}
      whileHover={
        canDrag && !shouldReduceMotion
          ? {
              scale: 1.025,
              rotate: ticket.rotation * 0.45,
              zIndex: 40,
            }
          : undefined
      }
      transition={SPRING_PAPER}
      className={`relative w-full max-w-[440px] select-none ${
        canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y"
      } ${isDragging ? "z-50" : ""} ${staggerOffsetClass ?? ""}`}
    >
      <Tape
        color={ticket.tapeColor}
        rotation={ticket.rotation > 0 ? -3 : 3}
        isDragging={isDragging}
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 z-30 pointer-events-none"
      />

      <button
        type="button"
        onClick={handleFlip}
        aria-pressed={isFlipped}
        aria-label={`${ticket.title} — tap to ${
          isFlipped ? "see front" : "flip for memory"
        }`}
        style={{ perspective: 1100 }}
        className="group/ticket relative block w-full h-[196px] sm:h-[204px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md active:scale-[0.98] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.16, ease: EASE_OUT }
              : { type: "spring", stiffness: 260, damping: 24, mass: 0.9 }
          }
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full h-full"
        >
          {/* FRONT FACE */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.13))",
            }}
            className="absolute inset-0"
          >
            <div
              className="desk-ticket-stub grid grid-cols-[1fr_64px] sm:grid-cols-[1fr_68px] w-full h-full rounded-[6px] border border-stone-900/10 overflow-hidden"
              style={{
                ...TICKET_NOTCH_MASK,
                backgroundColor: ticket.paperBg,
              }}
            >
              {/* Main Ticket Body */}
              <div className="flex flex-col justify-between min-w-0">
                {/* Tinted Vintage Header Band */}
                <div
                  className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2 border-b border-dashed border-stone-900/12"
                  style={{ backgroundColor: ticket.bandBg }}
                >
                  <span
                    className="font-mono text-[10px] sm:text-[10.5px] font-bold tracking-[0.16em] uppercase truncate"
                    style={{ color: ticket.accentColor }}
                  >
                    {ticket.kindLabel}
                  </span>
                  <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-stone-600 shrink-0">
                    {ticket.date}
                  </span>
                </div>

                {/* Primary Headline & Subtitle */}
                <div className="px-4 sm:px-5 py-1.5 min-w-0">
                  <h3 className="font-['Kalam'] font-bold text-xl sm:text-[1.45rem] text-stone-900 leading-tight truncate">
                    <InlineCjkText
                      text={ticket.title}
                      className="font-story-cn text-[0.92em]"
                    />
                  </h3>
                  <p className="font-['Caveat'] text-base sm:text-lg text-stone-600 truncate leading-snug mt-0.5">
                    {ticket.subtitle}
                  </p>
                </div>

                {/* Bottom Metadata + Flip Hint */}
                <div className="px-4 sm:px-5 pb-3 pt-1.5 border-t border-dashed border-stone-900/12 flex items-end justify-between gap-2">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="min-w-0">
                      <span className="block font-mono text-[8.5px] tracking-[0.14em] text-stone-400">
                        {ticket.metaLeft.label}
                      </span>
                      <span className="block font-mono text-[10px] sm:text-[10.5px] font-bold text-stone-700 truncate">
                        {ticket.metaLeft.value}
                      </span>
                    </div>
                    <div className="min-w-0 hidden sm:block">
                      <span className="block font-mono text-[8.5px] tracking-[0.14em] text-stone-400">
                        {ticket.metaRight.label}
                      </span>
                      <span className="block font-mono text-[10.5px] font-bold text-stone-700 truncate">
                        {ticket.metaRight.value}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 font-['Caveat'] text-sm sm:text-base text-stone-400 group-hover/ticket:text-stone-700 transition-colors duration-150 shrink-0">
                    tap to flip
                    <RotateCw size={11} />
                  </span>
                </div>
              </div>

              {/* Right Perforated Tear Stub */}
              <div className="relative flex flex-col items-center justify-between px-2 py-3 border-l-2 border-dashed border-stone-800/20 bg-black/[0.025]">
                <span className="font-mono text-[8.5px] font-bold tracking-[0.12em] text-stone-400 whitespace-nowrap">
                  {ticket.serialNo}
                </span>

                <span
                  className="font-mono text-xs sm:text-[13px] font-extrabold tracking-[0.14em] uppercase [writing-mode:vertical-rl] rotate-180"
                  style={{ color: ticket.accentColor }}
                >
                  {ticket.stubCode}
                </span>

                {/* Miniature vertical barcode */}
                <svg
                  width="34"
                  height="16"
                  viewBox="0 0 34 16"
                  fill="none"
                  aria-hidden="true"
                  className="text-stone-700 opacity-75"
                >
                  {(() => {
                    let cursorX = 1;
                    return MINI_BARCODE.map((w, idx) => {
                      const xPos = cursorX;
                      cursorX += w * 1.15;
                      if (idx % 2 === 1) return null;
                      return (
                        <rect
                          key={idx}
                          x={xPos}
                          y="0"
                          width={w * 0.95}
                          height={idx % 4 === 0 ? 16 : 12}
                          fill="currentColor"
                        />
                      );
                    });
                  })()}
                </svg>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            style={{
              transform: "rotateY(180deg)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.13))",
            }}
            className="absolute inset-0"
          >
            <div
              className="desk-ticket-stub relative flex flex-col justify-between w-full h-full rounded-[6px] border border-stone-900/10 px-5 sm:px-6 py-4 overflow-hidden"
              style={{
                ...TICKET_NOTCH_MASK,
                backgroundColor: "#fdf9ee",
              }}
            >
              {/* Faint horizontal notebook ruling on ticket reverse */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(transparent 27px, rgba(148, 163, 184, 0.35) 28px)",
                  backgroundSize: "100% 28px",
                  backgroundPosition: "0 10px",
                }}
              />

              {/* Top Row: Stub Header + Vintage Circular Ink Stamp */}
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-stone-400 uppercase">
                    MEMORY · REVERSE SIDE
                  </span>
                  <p className="font-['Kalam'] font-bold text-sm text-stone-700 leading-none mt-0.5">
                    {ticket.title}
                  </p>
                </div>

                <div
                  className="shrink-0 w-12 h-12 rounded-full border-2 border-dashed flex flex-col items-center justify-center text-center leading-none rotate-[10deg] opacity-85"
                  style={{
                    borderColor: ticket.accentColor,
                    color: ticket.accentColor,
                  }}
                >
                  <span className="font-mono text-[8px] font-extrabold tracking-wider">
                    {ticket.stampTitle}
                  </span>
                  <span className="font-mono text-[7px] font-bold tracking-wider mt-0.5 opacity-80">
                    {ticket.stampSub}
                  </span>
                </div>
              </div>

              {/* Handwritten Back Memory */}
              <p className="relative z-10 font-['Caveat'] text-lg sm:text-[1.18rem] leading-[1.35] text-stone-800 pr-2 line-clamp-3">
                <InlineCjkText
                  text={ticket.backMemory}
                  className="font-story-cn text-[0.9em]"
                />
              </p>

              {/* Bottom Flip Back Cue */}
              <div className="relative z-10 flex items-center justify-between pt-1.5 border-t border-dashed border-stone-400/40">
                <span className="font-mono text-[9.5px] tracking-[0.12em] text-stone-400">
                  {ticket.serialNo}
                </span>
                <span className="inline-flex items-center gap-1 font-['Caveat'] text-sm sm:text-base text-stone-400 group-hover/ticket:text-stone-700 transition-colors duration-150">
                  tap to flip back ↺
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </button>
    </motion.div>
  );
}

export function TicketStubsWall() {
  return (
    <section
      aria-label="Ticket stubs and keepsakes"
      className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 pt-2 pb-10 sm:pb-16 z-10"
    >
      <p className="desk-muted font-['Caveat'] text-xl sm:text-2xl text-gray-600 text-center mb-7 sm:mb-10 transition-colors duration-300">
        Saved in my pockets — drag around or tap any stub to flip
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 justify-items-center items-start">
        {ticketStubs.map((ticket, idx) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            staggerOffsetClass={idx % 2 === 1 ? "md:mt-5" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
