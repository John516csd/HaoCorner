"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { Tape } from "../../../components/figma-ui/Tape";
import { Doodle } from "../../../components/figma-ui/Doodle";
import { Sticker } from "../../../components/figma-ui/Sticker";
import { NowReceipt } from "../../../components/scrapbook/NowReceipt";
import { DeskFlatLay } from "../../../components/scrapbook/DeskFlatLay";

export function NowAndDeskSection() {
  return (
    <section
      id="desk"
      className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-18 md:py-24 z-10"
    >
      {/* Section Header */}
      <div className="flex flex-col items-center mb-8 sm:mb-14 relative">
        <Tape color="green" className="top-0 w-32" rotation={-2} />

        <div className="relative">
          <h2 className="desk-section-badge text-3xl sm:text-4xl md:text-5xl font-['Kalam'] font-bold text-gray-800 mt-4 bg-[#fdfbf7]/92 px-6 sm:px-8 py-2 rounded-lg border-2 border-dashed border-gray-300 shadow-sm relative z-10 transition-colors duration-300">
            Now &amp; My Desk
          </h2>
          <Doodle
            path="M 4,22 Q 50,14 96,22"
            className="w-full h-full text-emerald-200 absolute -top-1 -left-1 -z-10 opacity-75 stroke-[14px]"
            fill="currentColor"
            viewBox="0 0 100 40"
            delay={0.4}
          />
        </div>

        <Sticker
          className="hidden sm:inline-flex absolute right-4 md:right-[20%] top-8 bg-amber-50 p-2"
          rotation={14}
        >
          <Sparkles className="text-amber-600" size={22} />
        </Sticker>

        <p className="desk-muted mt-4 font-['Caveat'] text-xl sm:text-2xl text-gray-500 text-center max-w-lg transition-colors duration-300">
          A daily thermal log of what I&apos;m into lately, plus the everyday
          tools within arm&apos;s reach.
        </p>
      </div>

      {/* Two-Column Scrapbook Spread: Thermal Receipt (Left) + Flat Lay & Index Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(290px,336px)_1fr] gap-8 sm:gap-10 lg:gap-12 items-start">
        <NowReceipt />
        <DeskFlatLay />
      </div>
    </section>
  );
}
