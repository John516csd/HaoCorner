"use client";

import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Heart, Music } from "lucide-react";
import { Sticker } from "../../../components/figma-ui/Sticker";
import { PostIt } from "../../../components/figma-ui/PostIt";
import { Tape } from "../../../components/figma-ui/Tape";
import { Doodle } from "../../../components/figma-ui/Doodle";
import { VinylCard } from "../../../components/figma-ui/VinylCard";
import { VinylRoomShowcase } from "../../../components/scrapbook/VinylRoomShowcase";
import { favoriteSongs } from "../../../data/home";
import type { VinylRoomPreviewData } from "../../../lib/vinyl-preview";
import { EASE_OUT, SPRING_INDICATOR, initialWhenVisible } from "../../../lib/motion";
import { InlineCjkText } from "../InlineCjkText";

interface MusicSectionProps {
  activeSongIndex: number;
  onSelectSong: (index: number) => void;
  isMobile: boolean;
  vinylPreview: VinylRoomPreviewData;
}

export function MusicSection({
  activeSongIndex,
  onSelectSong,
  isMobile,
  vinylPreview,
}: MusicSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <section
      id="music"
      className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-10 sm:pb-12 z-10"
    >
      <div className="flex flex-col items-center mb-8 sm:mb-14 relative">
        <Tape color="blue" className="top-0 w-32" rotation={3} />

        <div className="relative">
          <h2 className="desk-section-badge text-3xl sm:text-4xl md:text-5xl font-['Kalam'] font-bold text-gray-800 mt-4 bg-[#fdfbf7]/92 px-6 sm:px-8 py-2 rounded-lg border-2 border-dashed border-gray-300 shadow-sm relative z-10 transition-colors duration-300">
            On Repeat 🎧
          </h2>
          <Doodle
            path="M 0,20 L 100,20"
            className="w-full h-full text-blue-200 absolute -top-1 -left-2 -z-10 opacity-70 stroke-[15px]"
            fill="currentColor"
            viewBox="0 0 100 40"
            delay={0.4}
          />
        </div>

        <Sticker
          tape
          className="hidden sm:inline-flex absolute left-0 md:left-1/4 top-10 bg-gray-50 p-2"
          rotation={-15}
        >
          <Music className="text-gray-800" />
        </Sticker>
      </div>

      {/* New Scrapbook Collage Layout */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-12 lg:gap-28 mt-4 sm:mt-8 mb-10 sm:mb-14 relative w-full max-w-6xl mx-auto">
        {/* Left: Featured Album */}
        <div className="relative flex-shrink-0 z-20 w-[min(72vw,17rem)] sm:w-72 lg:w-80 h-[290px] sm:h-[350px] lg:h-[380px] flex items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSongIndex}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.94,
                      rotate: -6,
                      filter: "blur(2px)",
                    }
              }
              animate={{
                opacity: 1,
                scale: 1,
                rotate: 0,
                filter: "blur(0px)",
              }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.95,
                      rotate: 6,
                      filter: "blur(2px)",
                    }
              }
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="absolute flex items-center justify-center w-full h-full"
            >
              <VinylCard
                coverSrc={favoriteSongs[activeSongIndex].coverUrl}
                title={favoriteSongs[activeSongIndex].title}
                artist={favoriteSongs[activeSongIndex].artist}
                lyrics={favoriteSongs[activeSongIndex].lyrics}
                rotation={0}
                className="w-[min(70vw,16rem)] sm:w-64 lg:w-72"
                delay={0.1}
              />
            </motion.div>
          </AnimatePresence>

          {/* Doodle arrow pointing to the feature */}
          <Doodle
            path="M 80,10 Q 50,40 20,20 L 30,15 M 20,20 L 25,30"
            className="hidden sm:block absolute -right-16 -top-8 w-24 h-24 text-pink-400 opacity-80"
            delay={0.35}
          />
        </div>

        {/* Right: Playlist */}
        <div className="relative w-full max-w-[calc(100vw-32px)] sm:max-w-md mt-2 lg:mt-0 flex-shrink-0 z-10 pt-2 lg:pt-4">
          <PostIt
            color="blue"
            rotation={isMobile ? 0 : 3}
            className="w-full max-w-[calc(100vw-32px)] p-4 sm:p-6 md:p-8 z-10 relative shadow-[2px_8px_20px_rgba(0,0,0,0.15)] mt-0 sm:mt-4"
            tape={true}
          >
            <div className="pt-2">
              <h3 className="font-handnote-title text-2xl sm:text-3xl font-bold mb-5 sm:mb-6 text-gray-800 flex items-center gap-2">
                <Heart size={24} className="text-red-400 fill-red-400" />
                Vibe Check
              </h3>
              <p className="font-['Caveat'] text-base sm:text-lg text-gray-500 -mt-4 mb-5 pl-8">
                This playlist changes over time.
              </p>

              <ul className="font-handnote text-lg sm:text-xl md:text-2xl space-y-4 text-gray-700">
                {favoriteSongs.map((song, idx) => (
                  <li
                    key={song.title}
                    onClick={() => onSelectSong(idx)}
                    className="flex items-start justify-between gap-3 border-b-2 border-dashed border-blue-200/50 pb-2 cursor-pointer group active:scale-[0.98] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
                  >
                    <span className="relative z-10 min-w-0 flex-1 leading-tight">
                      {idx + 1}.{" "}
                      <InlineCjkText
                        text={song.title}
                        className="font-story-cn text-[0.92em]"
                      />
                      <span className="block sm:inline text-gray-500/80 text-base sm:text-lg md:text-xl sm:ml-2">
                        -{" "}
                        <InlineCjkText
                          text={song.artist}
                          className="font-story-cn text-[0.92em]"
                        />
                      </span>
                      {activeSongIndex === idx && (
                        <motion.svg
                          layoutId="song-underline"
                          transition={SPRING_INDICATOR}
                          className="absolute -bottom-2 left-0 w-full h-3 text-yellow-400 -z-10 overflow-visible opacity-80"
                          viewBox="0 0 100 20"
                          preserveAspectRatio="none"
                        >
                          <motion.path
                            d="M 5,15 Q 50,25 95,15"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.2, ease: EASE_OUT }}
                          />
                        </motion.svg>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-gray-400 group-hover:text-gray-600 transition-colors text-lg sm:text-xl md:text-2xl flex-shrink-0 leading-tight pt-0.5"
                    >
                      ♪
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </PostIt>
        </div>
      </div>

      {/* 3D Vinyl Room Member Pass & Daily Record Draw */}
      <VinylRoomShowcase preview={vinylPreview} />

      {/* Decorative background swirl for the whole section */}
      <Doodle
        path="M 10,80 C 40,10 60,100 90,20"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-32 text-purple-200 opacity-30 -z-10"
        viewBox="0 0 100 100"
        delay={0.4}
      />
    </section>
  );
}
