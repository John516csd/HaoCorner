"use client";

import React from "react";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { Polaroid } from "../../../components/figma-ui/Polaroid";
import { Sticker } from "../../../components/figma-ui/Sticker";
import { PostIt } from "../../../components/figma-ui/PostIt";
import { Tape } from "../../../components/figma-ui/Tape";
import { Doodle } from "../../../components/figma-ui/Doodle";
import { NotebookPaper } from "../../../components/figma-ui/NotebookPaper";
import { timelineData } from "../../../data/home";
import { initialWhenVisible } from "../../../lib/motion";

export function getTimelineCaption(item: (typeof timelineData)[number]) {
  return item.year + (item.range ? ` ${item.range}` : "");
}

export function getTimelinePhotoAspectClassName(
  item: (typeof timelineData)[number]
) {
  return item.id === "education" || item.id === "career"
    ? "aspect-[16/10]"
    : undefined;
}

function getTimelineTapeColor(
  item: (typeof timelineData)[number]
): "blue" | "pink" | "white" {
  return item.id === "education" ? "blue" : item.id === "career" ? "pink" : "white";
}

interface JourneySectionProps {
  onSelectTimelinePhoto: (id: string) => void;
}

export function JourneySection({ onSelectTimelinePhoto }: JourneySectionProps) {
  return (
    <section
      id="about"
      className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-24 z-10"
    >
      {/* Section Doodle Decor */}
      <Doodle
        path="M 10,50 Q 50,10 90,50 T 170,50"
        className="w-full h-24 text-gray-300 absolute -top-10 left-0 opacity-40"
        viewBox="0 0 200 100"
        delay={0.2}
      />

      <div className="flex flex-col items-center mb-10 sm:mb-16 md:mb-24 relative">
        <Tape color="pink" className="top-0" rotation={-2} />

        <div className="relative">
          <h2 className="desk-section-badge text-4xl md:text-5xl font-['Kalam'] font-bold text-gray-800 mt-4 bg-[#fdfbf7]/92 px-6 py-2 rounded-lg border-2 border-dashed border-gray-300 shadow-sm relative z-10 transition-colors duration-300">
            My Journey
          </h2>
          {/* Outline highlight behind text */}
          <Doodle
            path="M 5,20 L 95,20"
            className="w-full h-full text-yellow-200 absolute -top-1 -left-2 -z-10 opacity-70 stroke-[15px]"
            fill="currentColor"
            viewBox="0 0 100 40"
            delay={0.5}
          />
        </div>

        <Sticker
          className="hidden sm:inline-flex absolute -right-4 md:right-1/4 top-8 bg-red-50 p-2"
          rotation={18}
        >
          <Heart className="text-red-500" />
        </Sticker>
      </div>

      {/* Journal-style Timeline Layout */}
      <div className="relative w-full flex flex-col">
        {/* Single continuous dashed spine line — desktop only */}
        <div
          className="desk-spine-line hidden lg:block absolute top-0 bottom-0 pointer-events-none"
          style={{
            left: "calc(10rem + 24px)",
            borderLeft: "2px dashed #c9cdd4",
            zIndex: 0,
          }}
        />

        {timelineData.map((item, index) => (
          <motion.div
            key={item.id}
            initial={initialWhenVisible({ opacity: 1, y: 40 })}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.55,
              delay: 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative py-5 sm:py-8 md:py-14"
          >
            {/* ── Mobile layout: horizontal strip (year | visual) then postit below ── */}
            <div className="flex lg:hidden flex-col gap-4">
              {/* Top row: year badge + visual side by side */}
              <div className="flex flex-row items-start gap-4">
                {/* Year badge */}
                <div className="flex-shrink-0 pt-2">
                  <span className="desk-ink font-['Kalam'] font-bold text-2xl text-gray-800 leading-tight block transition-colors duration-300">
                    {item.year}
                  </span>
                  {item.range && (
                    <span className="desk-soft font-['Caveat'] text-base text-gray-400 block transition-colors duration-300">
                      {item.range}
                    </span>
                  )}
                </div>
                <Polaroid
                  imageSrc={item.imageUrl}
                  caption={getTimelineCaption(item)}
                  imageAspectClassName={getTimelinePhotoAspectClassName(item)}
                  rotation={item.polaroidRotation}
                  tapeColor={getTimelineTapeColor(item)}
                  ariaLabel={`Open ${item.title} photo`}
                  onClick={() => onSelectTimelinePhoto(item.id)}
                  className={`flex-shrink-0 ${
                    item.id === "education" || item.id === "career"
                      ? "w-52 sm:w-60"
                      : "w-44"
                  }`}
                />
              </div>
              {/* Content below, slightly offset */}
              <div className="pl-4">
                {index % 2 === 1 ? (
                  <NotebookPaper
                    headerText={item.title}
                    rotation={item.postItRotation}
                    className="w-full max-w-xs h-auto min-h-[160px]"
                    tape={true}
                  >
                    <p className="text-lg text-gray-700">{item.description}</p>
                  </NotebookPaper>
                ) : (
                  <PostIt
                    color={item.postItColor}
                    rotation={item.postItRotation}
                    className="w-full max-w-xs p-5 shadow-md"
                    tape={true}
                  >
                    <h3 className="font-['Kalam'] font-bold text-xl mb-2 text-gray-800">
                      {item.title}
                    </h3>
                    <p className="font-['Caveat'] text-lg leading-relaxed text-gray-700">
                      {item.description}
                    </p>
                  </PostIt>
                )}
              </div>
            </div>

            {/* ── Desktop layout: [year col] [dot] [visual + postit] ── */}
            <div className="hidden lg:flex flex-row items-start gap-0">
              {/* Left: year stamp */}
              <div className="flex-shrink-0 w-40 flex flex-col items-end pr-6 pt-5 z-10">
                <span className="desk-ink font-['Kalam'] font-bold text-4xl text-gray-800 leading-tight transition-colors duration-300">
                  {item.year}
                </span>
                {item.range && (
                  <span className="desk-soft font-['Caveat'] text-lg text-gray-400 mt-1 transition-colors duration-300">
                    {item.range}
                  </span>
                )}
              </div>

              {/* Dot on the spine */}
              <div
                className="flex-shrink-0 flex items-start pt-6 z-10"
                style={{ width: "49px" }}
              >
                <div className="desk-spine-dot w-5 h-5 rounded-full bg-[#faf9f6] border-[2.5px] border-gray-400 shadow-sm mx-auto mt-0.5 transition-colors duration-300" />
              </div>

              {/* Right: visual + PostIt */}
              <div className="flex flex-row items-start gap-6 flex-1 pl-8 z-10">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className="flex-shrink-0"
                >
                  <Polaroid
                    imageSrc={item.imageUrl}
                    caption={getTimelineCaption(item)}
                    imageAspectClassName={getTimelinePhotoAspectClassName(item)}
                    rotation={item.polaroidRotation}
                    tapeColor={getTimelineTapeColor(item)}
                    ariaLabel={`Open ${item.title} photo`}
                    onClick={() => onSelectTimelinePhoto(item.id)}
                    className={
                      item.id === "education" || item.id === "career"
                        ? "w-80"
                        : "w-56"
                    }
                  />
                </motion.div>

                {index % 2 === 1 ? (
                  <NotebookPaper
                    headerText={item.title}
                    rotation={item.postItRotation}
                    className="min-w-[200px] max-w-[260px] min-h-[180px] mt-6"
                    tape={true}
                  >
                    <p className="text-[1.15rem] text-gray-700">
                      {item.description}
                    </p>
                  </NotebookPaper>
                ) : (
                  <PostIt
                    color={item.postItColor}
                    rotation={item.postItRotation}
                    className="min-w-[200px] max-w-[260px] p-6 shadow-md mt-6"
                    tape={true}
                  >
                    <h3 className="font-['Kalam'] font-bold text-2xl mb-3 text-gray-800">
                      {item.title}
                    </h3>
                    <p className="font-['Caveat'] text-[1.15rem] leading-relaxed text-gray-700">
                      {item.description}
                    </p>
                  </PostIt>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
