"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { ArrowUpRight, Disc3, Shuffle } from "lucide-react";
import { Tape } from "../figma-ui/Tape";
import { useCanDrag } from "../../hooks/use-can-drag";
import type { VinylRoomPreviewData } from "../../lib/vinyl-preview";
import { SPRING_RESET, SWAP_ENTER_TRANSITION } from "../../lib/motion";
import { InlineCjkText } from "../../modules/home-page/InlineCjkText";
import { useOptionalDeskReset, useOptionalDeskTheme } from "./DeskContext";
import { playCardFlip } from "./desk-sound";

interface VinylRoomShowcaseProps {
  preview: VinylRoomPreviewData;
}

const SLEEVE_TILTS = [-3, 2, -1.5, 3, -2, 2.5, -2.5, 1.5, -3, 2];
const SLIP_ROTATION = 2;

export function VinylRoomShowcase({ preview }: VinylRoomShowcaseProps) {
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const soundEnabled = useOptionalDeskTheme()?.soundEnabled ?? true;
  const shouldReduceMotion = useReducedMotion();
  const [drawIndex, setDrawIndex] = useState(0);
  const [isDraggingSlip, setIsDraggingSlip] = useState(false);

  const slipX = useMotionValue(0);
  const slipY = useMotionValue(0);
  const lastResetRef = useRef(0);

  const { artists, drawDeck, totalArtists, totalAlbums } = preview;

  useEffect(() => {
    if (drawDeck.length === 0) return;
    const now = new Date();
    const seed =
      now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    setDrawIndex(seed % drawDeck.length);
  }, [drawDeck.length]);

  useEffect(() => {
    const resetVersion = desk?.resetVersion ?? 0;
    if (resetVersion > lastResetRef.current) {
      lastResetRef.current = resetVersion;
      void animate(slipX, 0, SPRING_RESET);
      void animate(slipY, 0, SPRING_RESET);
    }
  }, [desk?.resetVersion, slipX, slipY]);

  const current = drawDeck[drawIndex] ?? drawDeck[0];

  const handleDrawAnother = () => {
    if (drawDeck.length <= 1) return;

    if (soundEnabled) {
      playCardFlip();
    }

    const otherArtistIndices: number[] = [];
    for (let i = 0; i < drawDeck.length; i++) {
      if (current && drawDeck[i].artistId !== current.artistId) {
        otherArtistIndices.push(i);
      }
    }

    const pool =
      otherArtistIndices.length > 0
        ? otherArtistIndices
        : drawDeck.map((_, idx) => idx).filter((idx) => idx !== drawIndex);

    const nextIdx = pool[Math.floor(Math.random() * pool.length)];
    setDrawIndex(nextIdx);
  };

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-8 sm:gap-10 lg:gap-14 w-full max-w-5xl mx-auto mt-4 sm:mt-8">
      {/* Left: 10 Loose Miniature Sleeves directly on the grid paper + Taped Paper Ticket */}
      <div className="flex flex-col items-center lg:items-start w-full max-w-[440px]">
        <p className="desk-muted font-['Caveat'] text-xl sm:text-2xl text-gray-600 mb-4 text-center lg:text-left transition-colors duration-300">
          From my 3D shelf — {totalArtists} artists, {totalAlbums} records
        </p>

        <div className="grid grid-cols-5 gap-3 sm:gap-3.5 w-full">
          {artists.map((artist, idx) => {
            const tilt = SLEEVE_TILTS[idx % SLEEVE_TILTS.length];
            return (
              <Link
                key={artist.id}
                href={`/${artist.id}`}
                prefetch={false}
                title={`${artist.name} (${artist.albumCount} albums)`}
                className="group/sleeve flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md"
              >
                <div
                  className="relative w-full aspect-square transition-transform duration-300 group-hover/sleeve:rotate-0 group-hover/sleeve:-translate-y-1 group-hover/sleeve:scale-105"
                  style={{ transform: `rotate(${tilt}deg)` }}
                >
                  {/* Tiny black vinyl disc sliver peeking on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-full bg-[#18181b] border border-white/15 transition-transform duration-300 group-hover/sleeve:translate-x-1.5"
                  />
                  <div className="desk-polaroid relative z-10 w-full h-full bg-white p-[2.5px] rounded-[4px] shadow-[0_3px_10px_rgba(0,0,0,0.16)]">
                    <img
                      src={artist.cover}
                      alt={artist.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover rounded-[2px]"
                    />
                  </div>
                </div>
                <span className="desk-muted mt-1.5 w-full truncate font-['Kalam'] text-[11px] sm:text-xs font-bold text-gray-600 group-hover/sleeve:text-gray-900 transition-colors">
                  <InlineCjkText
                    text={artist.name}
                    className="font-story-cn"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Compact Taped Butter-Cream Paper Ticket CTA */}
        <div className="relative mt-6">
          <Tape
            color="white"
            rotation={-4}
            className="absolute -top-2.5 left-5 w-14 h-5 z-20 pointer-events-none"
          />
          <Link
            href="/music"
            prefetch={false}
            className="desk-vinyl-ticket inline-flex items-center gap-2 bg-[#fff5cc] border-2 border-dashed border-amber-800/35 px-5 py-2.5 rounded-[14px_6px_14px_6px/6px_14px_6px_14px] shadow-[2px_5px_14px_rgba(0,0,0,0.1)] font-['Kalam'] font-bold text-base sm:text-lg text-stone-800 hover:scale-[1.03] active:scale-[0.97] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            style={{ transform: "rotate(-1.5deg)" }}
          >
            <Disc3 size={18} className="text-amber-800 shrink-0" />
            <span>Explore all {totalAlbums} records in 3D</span>
            <ArrowUpRight size={17} className="shrink-0" />
          </Link>
        </div>
      </div>

      {/* Right: Compact Draggable Hand-Cut "Today's Spin" Stationery Slip */}
      {current && (
        <motion.div
          style={{ x: slipX, y: slipY }}
          initial={{ rotate: SLIP_ROTATION }}
          animate={{ rotate: SLIP_ROTATION }}
          whileHover={
            canDrag
              ? { scale: 1.03, rotate: SLIP_ROTATION + 1.2, zIndex: 40 }
              : undefined
          }
          whileDrag={{ scale: 1.06, zIndex: 55 }}
          transition={{ type: "spring", stiffness: 450, damping: 30 }}
          drag={canDrag}
          dragMomentum={false}
          dragElastic={0}
          onDragStart={() => setIsDraggingSlip(true)}
          onDragEnd={(_event, info) => {
            setIsDraggingSlip(false);
            if (Math.hypot(info.offset.x, info.offset.y) > 4) {
              desk?.reportMoved();
            }
          }}
          className={`relative w-full max-w-[390px] shrink-0 select-none ${
            canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y"
          }`}
        >
          <Tape
            color="pink"
            rotation={-2}
            isDragging={isDraggingSlip}
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 z-20 pointer-events-none"
          />

          <div className="desk-spin-slip relative overflow-hidden bg-[#fff4e6] rounded-[255px_15px_225px_15px/15px_225px_15px_255px] shadow-[2px_8px_22px_rgba(0,0,0,0.13)] px-6 pt-7 pb-6">
            {/* Faint ruled notebook lines inside the slip */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "linear-gradient(transparent 31px, #d6c8b6 32px)",
                backgroundSize: "100% 32px",
                backgroundPosition: "0 14px",
              }}
            />

            <div className="relative z-10">
              {/* Top Row */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-dashed border-amber-900/15">
                <h3 className="font-['Kalam'] font-bold text-2xl text-stone-800 leading-none">
                  Today&apos;s Spin
                </h3>
                <button
                  type="button"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  onClick={handleDrawAnother}
                  className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-stone-800/80 rounded-[255px_15px_225px_15px/15px_225px_15px_255px] font-['Kalam'] font-bold text-sm text-stone-800 hover:bg-stone-800/5 active:scale-[0.97] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Shuffle size={13} />
                  Draw
                </button>
              </div>

              {/* Record Showcase */}
              <div className="my-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${current.artistId}-${current.trackId}`}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 6, rotate: -1, filter: "blur(2px)" }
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
                        : { opacity: 0, y: -6, rotate: 1, filter: "blur(2px)" }
                    }
                    transition={SWAP_ENTER_TRANSITION}
                    className="group/vinyl flex items-center gap-4 sm:gap-5"
                  >
                    {/* Sleeve + Peeking Black Vinyl Disc */}
                    <div className="relative shrink-0 pr-6">
                      <div
                        aria-hidden="true"
                        className="absolute right-0 top-1/2 -translate-y-1/2 w-[88px] h-[88px] rounded-full bg-[#141416] border-2 border-[#2a2a2e] shadow-[0_5px_12px_rgba(0,0,0,0.28)] flex items-center justify-center transition-transform duration-300 group-hover/vinyl:translate-x-1.5"
                        style={{
                          background:
                            "radial-gradient(circle, #2a2a2d 0%, #141416 44%, #0a0a0c 100%)",
                        }}
                      >
                        <div className="sticker-vinyl-spin w-full h-full rounded-full relative flex items-center justify-center">
                          <div className="absolute inset-2 rounded-full border border-white/10" />
                          <div className="absolute inset-4 rounded-full border border-white/10" />
                          <div
                            className="w-7 h-7 rounded-full border border-black/25 flex items-center justify-center"
                            style={{ backgroundColor: current.color }}
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-[#faf9f6]" />
                          </div>
                        </div>
                      </div>

                      <div className="relative z-10 w-24 h-24 rounded-md overflow-hidden border-2 border-white shadow-[0_4px_12px_rgba(0,0,0,0.18)] bg-stone-200">
                        <img
                          src={current.cover}
                          alt={current.albumTitle}
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover select-none pointer-events-none"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/30"
                        />
                      </div>
                    </div>

                    {/* Handwritten Metadata */}
                    <div className="min-w-0 flex-1">
                      <h4 className="font-['Kalam'] font-bold text-xl text-stone-900 leading-tight line-clamp-2">
                        <InlineCjkText
                          text={current.albumTitle}
                          className="font-story-cn text-[0.94em]"
                        />
                      </h4>
                      <p className="mt-0.5 font-['Caveat'] text-lg text-stone-600 truncate">
                        <InlineCjkText
                          text={current.artistName}
                          className="font-story-cn text-[0.92em]"
                        />
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1 max-w-full font-['Caveat'] text-lg text-stone-700">
                        <span
                          aria-hidden="true"
                          className="text-amber-600 shrink-0"
                        >
                          ♪
                        </span>
                        <span className="truncate">
                          <InlineCjkText
                            text={current.trackName}
                            className="font-story-cn text-[0.92em]"
                          />
                        </span>
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Handwritten Link + Pick Stamp */}
              <div className="pt-3 border-t-2 border-dashed border-amber-900/15 flex items-center justify-between gap-3">
                <Link
                  href={`/${current.artistId}?track=${current.trackId}`}
                  prefetch={false}
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-['Kalam'] font-bold text-base sm:text-lg text-stone-800 underline decoration-wavy decoration-amber-500/80 underline-offset-4 hover:text-amber-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                >
                  Open on 3D shelf
                  <ArrowUpRight size={16} />
                </Link>
                <span className="font-['Caveat'] text-base text-stone-500">
                  {current.year} · #{drawIndex + 1}/{drawDeck.length}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
