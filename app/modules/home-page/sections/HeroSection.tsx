"use client";

import React, { useEffect, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { Polaroid } from "../../../components/figma-ui/Polaroid";
import { PostIt } from "../../../components/figma-ui/PostIt";
import { Doodle } from "../../../components/figma-ui/Doodle";
import { useOptionalDeskReset } from "../../../components/scrapbook/DeskContext";
import {
  HeroLocationTag,
  HeroStickers,
} from "../../../components/scrapbook/HeroStickers";
import { heroPhotoUrl } from "../../../data/home";
import { useCanDrag } from "../../../hooks/use-can-drag";
import { EASE_OUT, initialWhenVisible } from "../../../lib/motion";

interface HeroSectionProps {
  onOpenHeroPhoto: () => void;
}

export function HeroSection({ onOpenHeroPhoto }: HeroSectionProps) {
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const clipX = useMotionValue(0);
  const clipY = useMotionValue(0);
  const waveX = useMotionValue(0);
  const waveY = useMotionValue(0);
  const lastResetRef = useRef(0);

  useEffect(() => {
    const resetVersion = desk?.resetVersion ?? 0;
    if (resetVersion > lastResetRef.current) {
      lastResetRef.current = resetVersion;
      void animate(clipX, 0, { type: "spring", stiffness: 260, damping: 24 });
      void animate(clipY, 0, { type: "spring", stiffness: 260, damping: 24 });
      void animate(waveX, 0, { type: "spring", stiffness: 260, damping: 24 });
      void animate(waveY, 0, { type: "spring", stiffness: 260, damping: 24 });
    }
  }, [desk?.resetVersion, clipX, clipY, waveX, waveY]);

  return (
    <section
      id="hero"
      className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-10 sm:pb-16 lg:pt-28 lg:pb-20 lg:min-h-[min(100vh,860px)] flex items-center justify-center z-10"
    >
      {/* Subtle Background Doodles */}
      <Doodle
        path="M 20,20 L 30,30 M 30,15 L 30,35 M 15,30 L 35,30 M 20,40 L 30,30"
        className="w-24 h-24 text-yellow-400 top-14 left-10 md:left-28 opacity-55"
        delay={0.1}
      />
      <Doodle
        path="M 20,50 C 20,30 40,20 50,30 C 60,10 80,10 90,30 C 110,30 110,60 90,70 C 80,90 40,90 30,70 C 10,70 10,50 20,50 Z"
        className="hidden sm:block w-44 h-44 text-blue-300 top-20 right-10 lg:right-28 opacity-30"
        viewBox="0 0 120 100"
        delay={0.2}
      />
      <Doodle
        path="M 10,10 Q 30,30 50,50 L 40,50 M 50,50 L 50,40"
        className="w-16 h-16 sm:w-20 sm:h-20 text-pink-400 top-[24%] left-[8%] lg:left-[24%] opacity-45 rotate-45"
        delay={0.28}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr] gap-6 sm:gap-10 lg:gap-14 items-center w-full max-w-5xl">
        {/* Left Column - Clean Single Polaroid + Paperclip + Below-Caption PostIt */}
        <div className="relative flex justify-center items-center pt-2 pb-24 sm:pb-24 lg:py-0 lg:h-[490px]">
          <div className="relative z-10">
            <Polaroid
              imageSrc={heroPhotoUrl}
              caption="KANGDING, SICHUAN, CHINA"
              rotation={-3}
              eager
              ariaLabel="Open Kangding photo"
              onClick={onOpenHeroPhoto}
              className="w-[76vw] max-w-72 sm:w-[19rem]"
            />

            {/* Realistic Brushed-Steel Paperclip gripping the top-right corner */}
            <motion.div
              style={{ x: clipX, y: clipY }}
              whileHover={canDrag ? { scale: 1.08, rotate: 5 } : undefined}
              whileDrag={{ scale: 1.12, zIndex: 55 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              className={`absolute -top-7 -right-3 z-20 ${
                canDrag
                  ? "cursor-grab active:cursor-grabbing"
                  : "touch-pan-y"
              }`}
              drag={canDrag}
              dragMomentum={false}
              dragElastic={0}
              onDragEnd={(_event, info) => {
                if (Math.hypot(info.offset.x, info.offset.y) > 4) {
                  desk?.reportMoved();
                }
              }}
            >
              <motion.svg
                width="54"
                height="54"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none transform rotate-[24deg] drop-shadow-[1px_4px_5px_rgba(15,23,42,0.24)]"
                initial={initialWhenVisible({ opacity: 1, scale: 0.94 })}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.16,
                  duration: 0.24,
                  ease: EASE_OUT,
                }}
              >
                <defs>
                  <linearGradient
                    id="hero-paperclip-metal"
                    x1="14"
                    y1="8"
                    x2="52"
                    y2="56"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="28%" stopColor="#94a3b8" />
                    <stop offset="52%" stopColor="#e2e8f0" />
                    <stop offset="76%" stopColor="#64748b" />
                    <stop offset="100%" stopColor="#cbd5e1" />
                  </linearGradient>
                </defs>
                {/* Dark metallic core rim for realistic wire thickness */}
                <path
                  d="M44 21 L23 42 C18.6 46.4 18.6 53.5 23 57.9 C27.4 62.3 34.5 62.3 38.9 57.9 L55.5 41.3 C61.5 35.3 61.5 25.5 55.5 19.5 C49.5 13.5 39.7 13.5 33.7 19.5 L16.2 37 C13.5 39.7 13.5 44.1 16.2 46.8 C18.9 49.5 23.3 49.5 26 46.8 L41.5 31.3"
                  stroke="#475569"
                  strokeWidth="5.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Brushed steel body */}
                <path
                  d="M44 21 L23 42 C18.6 46.4 18.6 53.5 23 57.9 C27.4 62.3 34.5 62.3 38.9 57.9 L55.5 41.3 C61.5 35.3 61.5 25.5 55.5 19.5 C49.5 13.5 39.7 13.5 33.7 19.5 L16.2 37 C13.5 39.7 13.5 44.1 16.2 46.8 C18.9 49.5 23.3 49.5 26 46.8 L41.5 31.3"
                  stroke="url(#hero-paperclip-metal)"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Crisp specular reflection highlight along the steel wire */}
                <path
                  d="M43.4 20.4 L22.4 41.4 C18.3 45.5 18.2 52 22 56.4 M34.5 19.5 C40 14 49 14 54.6 19.5 M16.4 36.6 C14.1 38.9 14 42.6 16.1 45.2"
                  stroke="#ffffff"
                  strokeOpacity="0.82"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </motion.svg>
            </motion.div>

            {/* Yellow Post-It clearly below the Polaroid caption */}
            <PostIt
              color="yellow"
              rotation={4}
              className="absolute top-[calc(100%+6px)] -left-2 sm:-left-8 w-48 z-30"
            >
              <div className="text-[1.12rem] leading-snug">
                Chasing snow mountains,
                <br />
                blue seas &amp; crisp 60fps 🚀
              </div>
            </PostIt>
          </div>
        </div>

        {/* Right Column - Introduction & Skeuomorphic Stickers */}
        <div className="relative flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mb-3">
            <motion.div
              style={{ x: waveX, y: waveY }}
              whileHover={canDrag ? { rotate: 12, scale: 1.12 } : undefined}
              whileDrag={{ scale: 1.18, zIndex: 55 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              drag={canDrag}
              dragMomentum={false}
              dragElastic={0}
              onDragEnd={(_event, info) => {
                if (Math.hypot(info.offset.x, info.offset.y) > 4) {
                  desk?.reportMoved();
                }
              }}
              className={`inline-block relative select-none ${
                canDrag
                  ? "cursor-grab active:cursor-grabbing"
                  : "touch-pan-y"
              }`}
            >
              <span className="pointer-events-none text-3xl sm:text-[2.15rem] leading-none block transform origin-bottom-right animate-wave drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]">
                👋
              </span>
            </motion.div>

            <HeroLocationTag />
          </div>

          <motion.div
            initial={initialWhenVisible({ y: 12, opacity: 1 })}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.08, duration: 0.26, ease: EASE_OUT }}
            className="relative inline-block mb-6"
          >
            {/* Delicate editorial sparkle flourish clear to the right of Chenhao */}
            <motion.svg
              aria-hidden="true"
              className="hidden sm:block absolute -right-12 sm:-right-16 -top-5 w-14 h-14 sm:w-16 sm:h-16 overflow-visible pointer-events-none"
              viewBox="0 0 72 72"
              fill="none"
              initial={initialWhenVisible({
                opacity: 0,
                scale: 0.92,
                rotate: -6,
              })}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.18, duration: 0.28, ease: EASE_OUT }}
            >
              {/* Graceful dotted coral ink arc */}
              <motion.path
                d="M12 48 C18 35, 31 28, 44 30"
                stroke="#f472b6"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeDasharray="3 5"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ delay: 0.2, duration: 0.32, ease: EASE_OUT }}
              />
              {/* Main tapered 4-point amber-gold star */}
              <motion.path
                d="M44 6 C44.6 15.2 46.8 17.4 56 18 C46.8 18.6 44.6 20.8 44 30 C43.4 20.8 41.2 18.6 32 18 C41.2 17.4 43.4 15.2 44 6 Z"
                fill="#f59e0b"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.95 }}
                transition={{ delay: 0.22, duration: 0.22, ease: EASE_OUT }}
              />
              {/* Small coral-rose satellite star */}
              <motion.path
                d="M58 35 C58.3 39.2 59.5 40.4 64 40.8 C59.5 41.2 58.3 42.4 58 46.6 C57.7 42.4 56.5 41.2 52 40.8 C56.5 40.4 57.7 39.2 58 35 Z"
                fill="#fb7185"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.9 }}
                transition={{ delay: 0.26, duration: 0.22, ease: EASE_OUT }}
              />
              {/* Tiny golden twinkle dot */}
              <circle cx="26" cy="20" r="2.2" fill="#fbbf24" opacity="0.9" />
            </motion.svg>

            <h1
              className="desk-hero-title text-[clamp(2.45rem,10.5vw,3.3rem)] lg:text-[3.6rem] xl:text-[4.05rem] lg:whitespace-nowrap font-bold font-['Kalam'] tracking-tight leading-[0.98] transition-colors duration-300"
              style={{
                color: "#1f2937",
                textShadow:
                  "-3px -3px 0 #fff, 3px -3px 0 #fff, -3px 3px 0 #fff, 3px 3px 0 #fff, 0 6px 12px rgba(0,0,0,0.15)",
              }}
            >
              Hi, I&apos;m Chenhao
            </h1>
            <svg
              className="absolute -bottom-3.5 -left-2 w-[104%] h-7 -z-10 text-yellow-300 overflow-visible"
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
            >
              <motion.path
                d="M5,15 Q100,0 195,15"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.18, duration: 0.38, ease: EASE_OUT }}
              />
            </svg>
          </motion.div>

          <motion.p
            initial={initialWhenVisible({ opacity: 0.85, y: 6 })}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.24, ease: EASE_OUT }}
            className="desk-muted text-[1.32rem] sm:text-[1.45rem] font-['Caveat'] text-gray-600 mb-6 sm:mb-7 max-w-[31rem] leading-relaxed transition-colors duration-300"
          >
            I craft tactile web experiences by day, and collect snow mountains,
            Fujifilm frames, and 365 vinyl records in between.
          </motion.p>

          <HeroStickers />

          <p className="desk-soft mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1 font-['Caveat'] text-lg sm:text-xl text-gray-400 opacity-85 transition-colors duration-300">
            <span className="whitespace-nowrap">
              psst — drag stickers around,
            </span>
            <span className="whitespace-nowrap">pull the lamp ↗</span>
            <span className="whitespace-nowrap">or try the 3D stamp ↘</span>
          </p>
        </div>
      </div>
    </section>
  );
}
